'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { User } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Shield, Calendar, Globe, Trash2, RefreshCw, Upload } from 'lucide-react'
import Navbar from '@/components/navbar'
import AddDomainModal from '@/components/add-domain-modal'
import BulkDomainImport from '@/components/bulk-domain-import'
import DomainStatusBadge from '@/components/domain-status-badge'
import DomainAnalytics from '@/components/domain-analytics'
import NotificationSettings from '@/components/notification-settings'
import DomainExport from '@/components/domain-export'
import Link from 'next/link'

interface Domain {
  id: string
  domain_name: string
  ssl_expiry: string | null
  domain_expiry: string | null
  last_checked: string
  created_at: string
}

interface UserSubscription {
  plan_type: 'free' | 'paid'
  status: 'active' | 'inactive' | 'cancelled'
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [domains, setDomains] = useState<Domain[]>([])
  const [subscription, setSubscription] = useState<UserSubscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [bulkImportOpen, setBulkImportOpen] = useState(false)
  const [addLoading, setAddLoading] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'export'>('overview')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }

      setUser(user)
      await Promise.all([
        loadDomains(user.id),
        loadSubscription(user.id)
      ])
      setLoading(false)
    }

    getUser()
  }, [supabase.auth, router])

  const loadDomains = async (userId: string) => {
    const { data, error } = await supabase
      .from('domains')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading domains:', error)
    } else {
      setDomains(data || [])
    }
  }

  const loadSubscription = async (userId: string) => {
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('plan_type, status')
      .eq('user_id', userId)
      .single()

    if (error) {
      console.error('Error loading subscription:', error)
    } else {
      setSubscription(data)
    }
  }

  const handleAddDomain = async (domainName: string) => {
    if (!user) return

    setAddLoading(true)
    setAddError(null)

    try {
      // Check domain limit for free users
      if (subscription?.plan_type === 'free' && domains.length >= 2) {
        throw new Error('Free plan limited to 2 domains. Upgrade to Pro for unlimited domains.')
      }

      const response = await fetch('/api/add-domain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ domain: domainName }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to add domain')
      }

      // Reload domains
      await loadDomains(user.id)
    } catch (error) {
      setAddError(error instanceof Error ? error.message : 'Failed to add domain')
      throw error
    } finally {
      setAddLoading(false)
    }
  }

  const handleBulkImport = async (domainList: string[]) => {
    if (!user) return

    for (const domainName of domainList) {
      try {
        const response = await fetch('/api/add-domain', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ domain: domainName }),
        })

        if (!response.ok) {
          const result = await response.json()
          throw new Error(result.error || 'Failed to add domain')
        }
      } catch (error) {
        console.error(`Failed to import ${domainName}:`, error)
        throw error
      }
    }

    // Reload domains after bulk import
    await loadDomains(user.id)
  }

  const handleDeleteDomain = async (domainId: string) => {
    if (!user) return

    if (!confirm('Are you sure you want to delete this domain?')) {
      return
    }

    const { error } = await supabase
      .from('domains')
      .delete()
      .eq('id', domainId)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting domain:', error)
    } else {
      await loadDomains(user.id)
    }
  }

  const handleRefreshDomain = async (domainId: string, domainName: string) => {
    try {
      const response = await fetch('/api/check-domain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ domainId, domain: domainName }),
      })

      if (response.ok) {
        await loadDomains(user!.id)
      }
    } catch (error) {
      console.error('Error refreshing domain:', error)
    }
  }

  const canAddMoreDomains = () => {
    if (!subscription) return false
    if (subscription.plan_type === 'paid') return true
    return domains.length < 2
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  const stats = {
    total: domains.length,
    expiringSoon: domains.filter(d => {
      const sslDays = d.ssl_expiry ? Math.ceil((new Date(d.ssl_expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null
      const domainDays = d.domain_expiry ? Math.ceil((new Date(d.domain_expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null
      return (sslDays !== null && sslDays <= 30) || (domainDays !== null && domainDays <= 30)
    }).length,
    critical: domains.filter(d => {
      const sslDays = d.ssl_expiry ? Math.ceil((new Date(d.ssl_expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null
      const domainDays = d.domain_expiry ? Math.ceil((new Date(d.domain_expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null
      return (sslDays !== null && sslDays <= 7) || (domainDays !== null && domainDays <= 7)
    }).length
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('export')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'export'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Export Data
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Notification Settings
            </button>
          </nav>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Domain Dashboard</h1>
                <p className="text-gray-600 mt-1">
                  Monitor your domains and SSL certificates
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-0">
                {!canAddMoreDomains() && subscription?.plan_type === 'free' && (
                  <Link href="/pricing">
                    <Button variant="outline" size="sm">
                      Upgrade to Pro
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  onClick={() => setBulkImportOpen(true)}
                  disabled={!canAddMoreDomains()}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Bulk Import
                </Button>
                <Button
                  onClick={() => setAddModalOpen(true)}
                  disabled={!canAddMoreDomains()}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Domain
                </Button>
              </div>
            </div>

            {/* Plan Status */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-blue-900">
                    {subscription?.plan_type === 'paid' ? 'Pro Plan' : 'Free Plan'}
                  </h3>
                  <p className="text-sm text-blue-700">
                    {subscription?.plan_type === 'paid' 
                      ? 'Monitor unlimited domains' 
                      : `${domains.length}/2 domains used`
                    }
                  </p>
                </div>
                {subscription?.plan_type === 'free' && (
                  <Link href="/pricing">
                    <Button size="sm" variant="outline">
                      Upgrade
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Analytics */}
            <DomainAnalytics domains={domains} />

            {/* Domains Table */}
            <Card>
              <CardHeader>
                <CardTitle>Your Domains</CardTitle>
                <CardDescription>
                  SSL certificates and domain expiry monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                {domains.length === 0 ? (
                  <div className="text-center py-12">
                    <Globe className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No domains yet
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Add your first domain to start monitoring SSL and expiry dates.
                    </p>
                    <div className="flex justify-center gap-3">
                      <Button onClick={() => setAddModalOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Domain
                      </Button>
                      <Button variant="outline" onClick={() => setBulkImportOpen(true)}>
                        <Upload className="h-4 w-4 mr-2" />
                        Bulk Import
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Domain</TableHead>
                          <TableHead>SSL Status</TableHead>
                          <TableHead>Domain Status</TableHead>
                          <TableHead>Last Checked</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {domains.map((domain) => (
                          <TableRow key={domain.id}>
                            <TableCell className="font-medium">
                              {domain.domain_name}
                            </TableCell>
                            <TableCell>
                              <DomainStatusBadge 
                                expiryDate={domain.ssl_expiry} 
                                type="ssl" 
                              />
                            </TableCell>
                            <TableCell>
                              <DomainStatusBadge 
                                expiryDate={domain.domain_expiry} 
                                type="domain" 
                              />
                            </TableCell>
                            <TableCell className="text-sm text-gray-500">
                              {new Date(domain.last_checked).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRefreshDomain(domain.id, domain.domain_name)}
                                >
                                  <RefreshCw className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteDomain(domain.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Notification Settings</h1>
              <p className="text-gray-600 mt-1">
                Configure how you receive domain and SSL expiry alerts
              </p>
            </div>
            <NotificationSettings />
          </div>
        )}

        {activeTab === 'export' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Export Data</h1>
              <p className="text-gray-600 mt-1">
                Download your domain monitoring data for backup or analysis
              </p>
            </div>
            <DomainExport domains={domains} />
          </div>
        )}
      </div>

      <AddDomainModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        onAdd={handleAddDomain}
        loading={addLoading}
        error={addError}
      />

      <BulkDomainImport
        open={bulkImportOpen}
        onOpenChange={setBulkImportOpen}
        onImport={handleBulkImport}
        maxDomains={subscription?.plan_type === 'free' ? 2 : undefined}
        currentDomainCount={domains.length}
      />
    </div>
  )
}