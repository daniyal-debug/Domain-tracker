'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Shield
} from 'lucide-react'

interface Domain {
  id: string
  domain_name: string
  ssl_expiry: string | null
  domain_expiry: string | null
  last_checked: string
  created_at: string
}

interface DomainAnalyticsProps {
  domains: Domain[]
}

export default function DomainAnalytics({ domains }: DomainAnalyticsProps) {
  const now = new Date()
  
  const analytics = {
    total: domains.length,
    sslExpiring: domains.filter(d => {
      if (!d.ssl_expiry) return false
      const days = Math.ceil((new Date(d.ssl_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      return days <= 30 && days > 0
    }).length,
    domainExpiring: domains.filter(d => {
      if (!d.domain_expiry) return false
      const days = Math.ceil((new Date(d.domain_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      return days <= 30 && days > 0
    }).length,
    expired: domains.filter(d => {
      const sslExpired = d.ssl_expiry && new Date(d.ssl_expiry) < now
      const domainExpired = d.domain_expiry && new Date(d.domain_expiry) < now
      return sslExpired || domainExpired
    }).length,
    healthy: domains.filter(d => {
      const sslDays = d.ssl_expiry ? Math.ceil((new Date(d.ssl_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null
      const domainDays = d.domain_expiry ? Math.ceil((new Date(d.domain_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null
      return (sslDays === null || sslDays > 30) && (domainDays === null || domainDays > 30)
    }).length
  }

  const healthScore = analytics.total > 0 ? Math.round((analytics.healthy / analytics.total) * 100) : 100

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getHealthBadgeColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800'
    if (score >= 60) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Health Score */}
      <Card className="col-span-1 md:col-span-2 lg:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Health Score</CardTitle>
          <Shield className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-2">
            <div className={`text-2xl font-bold ${getHealthColor(healthScore)}`}>
              {healthScore}%
            </div>
            <Badge className={getHealthBadgeColor(healthScore)}>
              {healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : 'Needs Attention'}
            </Badge>
          </div>
          <Progress value={healthScore} className="h-2" />
          <p className="text-xs text-muted-foreground mt-2">
            {analytics.healthy} of {analytics.total} domains healthy
          </p>
        </CardContent>
      </Card>

      {/* SSL Expiring */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">SSL Expiring</CardTitle>
          <AlertTriangle className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-600">{analytics.sslExpiring}</div>
          <p className="text-xs text-muted-foreground">Within 30 days</p>
          {analytics.sslExpiring > 0 && (
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-orange-500 mr-1" />
              <span className="text-xs text-orange-600">Requires attention</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Domain Expiring */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Domain Expiring</CardTitle>
          <Clock className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">{analytics.domainExpiring}</div>
          <p className="text-xs text-muted-foreground">Within 30 days</p>
          {analytics.domainExpiring > 0 && (
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-yellow-500 mr-1" />
              <span className="text-xs text-yellow-600">Plan renewals</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expired */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Expired</CardTitle>
          <TrendingDown className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{analytics.expired}</div>
          <p className="text-xs text-muted-foreground">Immediate action needed</p>
          {analytics.expired === 0 && (
            <div className="flex items-center mt-2">
              <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
              <span className="text-xs text-green-600">All good!</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}