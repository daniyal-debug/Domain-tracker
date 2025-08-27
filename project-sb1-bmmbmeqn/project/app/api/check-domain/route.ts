import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { checkDomainInfo } from '@/lib/domain-checker'

export async function POST(request: Request) {
  try {
    const { domainId, domain } = await request.json()

    if (!domainId || !domain) {
      return NextResponse.json({ error: 'Domain ID and domain are required' }, { status: 400 })
    }

    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify domain belongs to user
    const { data: existingDomain, error: domainError } = await supabase
      .from('domains')
      .select('id')
      .eq('id', domainId)
      .eq('user_id', user.id)
      .single()

    if (domainError || !existingDomain) {
      return NextResponse.json({ error: 'Domain not found' }, { status: 404 })
    }

    // Check domain information
    const domainInfo = await checkDomainInfo(domain)

    // Update domain in database
    const { error: updateError } = await supabase
      .from('domains')
      .update({
        ssl_expiry: domainInfo.sslExpiry?.toISOString() || null,
        domain_expiry: domainInfo.domainExpiry?.toISOString() || null,
        last_checked: new Date().toISOString()
      })
      .eq('id', domainId)
      .eq('user_id', user.id)

    if (updateError) {
      console.error('Update error:', updateError)
      return NextResponse.json(
        { error: 'Failed to update domain' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, domainInfo })

  } catch (error) {
    console.error('Check domain error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}