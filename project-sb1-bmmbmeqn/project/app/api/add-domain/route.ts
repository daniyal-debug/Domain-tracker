import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { checkDomainInfo } from '@/lib/domain-checker'

export async function POST(request: Request) {
  try {
    const { domain } = await request.json()

    if (!domain) {
      return NextResponse.json({ error: 'Domain is required' }, { status: 400 })
    }

    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if domain already exists for this user
    const { data: existingDomain } = await supabase
      .from('domains')
      .select('id')
      .eq('user_id', user.id)
      .eq('domain_name', domain)
      .single()

    if (existingDomain) {
      return NextResponse.json({ error: 'Domain already exists' }, { status: 400 })
    }

    // Check user's subscription and domain count
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('plan_type')
      .eq('user_id', user.id)
      .single()

    if (subscription?.plan_type === 'free') {
      const { data: domainCount } = await supabase
        .from('domains')
        .select('id')
        .eq('user_id', user.id)

      if (domainCount && domainCount.length >= 2) {
        return NextResponse.json(
          { error: 'Free plan limited to 2 domains. Upgrade to Pro for unlimited domains.' },
          { status: 403 }
        )
      }
    }

    // Check domain information
    const domainInfo = await checkDomainInfo(domain)

    // Insert domain into database
    const { data, error } = await supabase
      .from('domains')
      .insert({
        user_id: user.id,
        domain_name: domain,
        ssl_expiry: domainInfo.sslExpiry?.toISOString() || null,
        domain_expiry: domainInfo.domainExpiry?.toISOString() || null,
        last_checked: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to save domain' },
        { status: 500 }
      )
    }

    return NextResponse.json({ domain: data, domainInfo })

  } catch (error) {
    console.error('Add domain error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}