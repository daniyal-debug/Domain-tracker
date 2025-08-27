import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { checkDomainInfo, shouldSendNotification } from '@/lib/domain-checker'
import { sendExpiryNotification } from '@/lib/email'

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    // Get all domains that need checking
    const { data: domains, error: domainsError } = await supabase
      .from('domains')
      .select(`
        *,
        user_subscriptions!inner(user_id)
      `)

    if (domainsError) {
      console.error('Error fetching domains:', domainsError)
      return NextResponse.json({ error: 'Failed to fetch domains' }, { status: 500 })
    }

    const results = []

    for (const domain of domains) {
      try {
        console.log(`Checking domain: ${domain.domain_name}`)

        // Check domain information
        const domainInfo = await checkDomainInfo(domain.domain_name)

        // Update domain in database
        const { error: updateError } = await supabase
          .from('domains')
          .update({
            ssl_expiry: domainInfo.sslExpiry?.toISOString() || null,
            domain_expiry: domainInfo.domainExpiry?.toISOString() || null,
            last_checked: new Date().toISOString()
          })
          .eq('id', domain.id)

        if (updateError) {
          console.error(`Update error for ${domain.domain_name}:`, updateError)
          results.push({
            domain: domain.domain_name,
            status: 'update_failed',
            error: updateError.message
          })
          continue
        }

        // Get user email for notifications
        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(domain.user_id)
        
        if (userError || !userData?.user?.email) {
          console.error(`User error for domain ${domain.domain_name}:`, userError)
          results.push({
            domain: domain.domain_name,
            status: 'user_not_found'
          })
          continue
        }

        const userEmail = userData.user.email
        let notificationsSent = 0

        // Check SSL expiry notifications
        if (domainInfo.sslExpiry && shouldSendNotification(domainInfo.sslExpiry, new Date(domain.last_checked))) {
          try {
            await sendExpiryNotification(userEmail, domain.domain_name, domainInfo.sslExpiry, 'ssl')
            notificationsSent++
            console.log(`SSL expiry notification sent for ${domain.domain_name}`)
          } catch (emailError) {
            console.error(`Failed to send SSL notification for ${domain.domain_name}:`, emailError)
          }
        }

        // Check domain expiry notifications
        if (domainInfo.domainExpiry && shouldSendNotification(domainInfo.domainExpiry, new Date(domain.last_checked))) {
          try {
            await sendExpiryNotification(userEmail, domain.domain_name, domainInfo.domainExpiry, 'domain')
            notificationsSent++
            console.log(`Domain expiry notification sent for ${domain.domain_name}`)
          } catch (emailError) {
            console.error(`Failed to send domain notification for ${domain.domain_name}:`, emailError)
          }
        }

        results.push({
          domain: domain.domain_name,
          status: 'success',
          ssl_expiry: domainInfo.sslExpiry,
          domain_expiry: domainInfo.domainExpiry,
          notifications_sent: notificationsSent,
          error: domainInfo.error
        })

      } catch (error) {
        console.error(`Error processing domain ${domain.domain_name}:`, error)
        results.push({
          domain: domain.domain_name,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    console.log('Expiry check completed:', {
      total_domains: domains.length,
      processed: results.length,
      notifications_sent: results.reduce((sum, r) => sum + (r.notifications_sent || 0), 0)
    })

    return NextResponse.json({
      success: true,
      processed: results.length,
      results
    })

  } catch (error) {
    console.error('Check expiry error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}