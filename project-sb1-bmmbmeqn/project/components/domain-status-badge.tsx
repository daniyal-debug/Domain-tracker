import { Badge } from '@/components/ui/badge'
import { getExpiryStatus } from '@/lib/domain-checker'

interface DomainStatusBadgeProps {
  expiryDate: string | null
  type: 'ssl' | 'domain'
}

export default function DomainStatusBadge({ expiryDate, type }: DomainStatusBadgeProps) {
  if (!expiryDate) {
    return (
      <Badge variant="secondary" className="bg-gray-100 text-gray-600">
        Unknown
      </Badge>
    )
  }

  const status = getExpiryStatus(new Date(expiryDate))
  const date = new Date(expiryDate)
  const daysUntilExpiry = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  const badgeProps = {
    safe: { variant: 'default' as const, className: 'bg-green-100 text-green-800 hover:bg-green-200' },
    warning: { variant: 'default' as const, className: 'bg-orange-100 text-orange-800 hover:bg-orange-200' },
    critical: { variant: 'destructive' as const, className: 'bg-red-100 text-red-800 hover:bg-red-200' },
    unknown: { variant: 'secondary' as const, className: 'bg-gray-100 text-gray-600' }
  }

  const { variant, className } = badgeProps[status]

  return (
    <Badge variant={variant} className={className}>
      {daysUntilExpiry > 0 ? `${daysUntilExpiry}d` : 'Expired'}
    </Badge>
  )
}