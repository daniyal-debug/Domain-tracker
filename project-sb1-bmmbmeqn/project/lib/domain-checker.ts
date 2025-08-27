import sslChecker from 'ssl-checker'
import whois from 'whois-json'

export interface DomainInfo {
  sslExpiry: Date | null
  domainExpiry: Date | null
  error?: string
}

export async function checkDomainInfo(domain: string): Promise<DomainInfo> {
  const result: DomainInfo = {
    sslExpiry: null,
    domainExpiry: null
  }

  try {
    // Clean domain name
    const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '')

    // Check SSL Certificate
    try {
      const sslInfo = await sslChecker(cleanDomain)
      if (sslInfo.validTo) {
        result.sslExpiry = new Date(sslInfo.validTo)
      }
    } catch (sslError) {
      console.warn(`SSL check failed for ${cleanDomain}:`, sslError)
    }

    // Check Domain WHOIS
    try {
      const whoisInfo = await whois(cleanDomain)
      if (whoisInfo.expirationDate) {
        result.domainExpiry = new Date(whoisInfo.expirationDate)
      } else if (whoisInfo.registryExpiryDate) {
        result.domainExpiry = new Date(whoisInfo.registryExpiryDate)
      }
    } catch (whoisError) {
      console.warn(`WHOIS check failed for ${cleanDomain}:`, whoisError)
    }

    return result
  } catch (error) {
    console.error(`Domain check failed for ${domain}:`, error)
    return {
      ...result,
      error: `Failed to check domain: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
  }
}

export function getExpiryStatus(expiryDate: Date | null): 'safe' | 'warning' | 'critical' | 'unknown' {
  if (!expiryDate) return 'unknown'

  const now = new Date()
  const diffTime = expiryDate.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays <= 7) return 'critical'
  if (diffDays <= 30) return 'warning'
  return 'safe'
}

export function shouldSendNotification(expiryDate: Date | null, lastChecked: Date): boolean {
  if (!expiryDate) return false

  const now = new Date()
  const diffTime = expiryDate.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  // Send notifications at 7, 3, and 1 day before expiry
  const notificationDays = [7, 3, 1]
  
  for (const days of notificationDays) {
    if (diffDays <= days) {
      // Check if we haven't sent a notification for this threshold in the last day
      const lastNotificationThreshold = now.getTime() - (24 * 60 * 60 * 1000) // 24 hours ago
      return lastChecked.getTime() < lastNotificationThreshold
    }
  }

  return false
}