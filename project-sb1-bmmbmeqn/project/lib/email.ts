import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) {
  throw new Error('RESEND_API_KEY is required')
}

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendExpiryNotification(
  email: string,
  domain: string,
  expiryDate: Date,
  type: 'ssl' | 'domain'
) {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date)
  }

  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  const typeLabel = type === 'ssl' ? 'SSL Certificate' : 'Domain Registration'

  try {
    await resend.emails.send({
      from: 'Domain Tracker <noreply@yourapp.com>',
      to: email,
      subject: `⚠️ ${typeLabel} Expiry Alert for ${domain}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e11d48;">🚨 ${typeLabel} Expiry Warning</h2>
          <p>Hello,</p>
          <p>Your <strong>${typeLabel.toLowerCase()}</strong> for <strong>${domain}</strong> will expire in <strong>${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}</strong>.</p>
          
          <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Domain:</strong> ${domain}</p>
            <p style="margin: 8px 0 0 0;"><strong>Expiry Date:</strong> ${formatDate(expiryDate)}</p>
          </div>

          <p>Please renew your ${typeLabel.toLowerCase()} as soon as possible to avoid service disruption.</p>
          
          <div style="margin: 30px 0;">
            <a href="https://yourapp.com/dashboard" style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              View Dashboard
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 14px;">
            This is an automated notification from Domain & SSL Tracker. 
            <a href="https://yourapp.com/dashboard" style="color: #3b82f6;">Manage your domains</a>
          </p>
        </div>
      `
    })

    return { success: true }
  } catch (error) {
    console.error('Failed to send email:', error)
    return { success: false, error }
  }
}