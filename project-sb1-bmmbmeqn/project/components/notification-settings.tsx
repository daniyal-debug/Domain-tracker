'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  Bell, 
  Mail, 
  MessageSquare, 
  Settings, 
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react'
import { createClient } from '@/lib/supabase'

interface NotificationSettings {
  email_enabled: boolean
  email_7_days: boolean
  email_3_days: boolean
  email_1_day: boolean
  webhook_url?: string
  webhook_enabled: boolean
  slack_webhook?: string
  slack_enabled: boolean
}

export default function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings>({
    email_enabled: true,
    email_7_days: true,
    email_3_days: true,
    email_1_day: true,
    webhook_enabled: false,
    slack_enabled: false
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [testingWebhook, setTestingWebhook] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // In a real app, you'd load from a notification_settings table
      // For now, we'll use localStorage as a demo
      const saved = localStorage.getItem(`notification_settings_${user.id}`)
      if (saved) {
        setSettings(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Error loading settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async () => {
    setSaving(true)
    setMessage(null)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // In a real app, you'd save to a notification_settings table
      localStorage.setItem(`notification_settings_${user.id}`, JSON.stringify(settings))
      
      setMessage({ type: 'success', text: 'Notification settings saved successfully!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const testWebhook = async () => {
    if (!settings.webhook_url) return
    
    setTestingWebhook(true)
    try {
      const response = await fetch('/api/test-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          webhook_url: settings.webhook_url,
          test_data: {
            domain: 'example.com',
            type: 'ssl',
            expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            days_until_expiry: 7
          }
        })
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Webhook test successful!' })
      } else {
        setMessage({ type: 'error', text: 'Webhook test failed. Please check your URL.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to test webhook.' })
    } finally {
      setTestingWebhook(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Notification Settings
        </CardTitle>
        <CardDescription>
          Configure how and when you receive expiry notifications
        </CardDescription>
      </CardHeader>
      <CardContent>
        {message && (
          <Alert className={`mb-6 ${message.type === 'error' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
            {message.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-600" />
            ) : (
              <CheckCircle className="h-4 w-4 text-green-600" />
            )}
            <AlertDescription className={message.type === 'error' ? 'text-red-800' : 'text-green-800'}>
              {message.text}
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="email" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email
            </TabsTrigger>
            <TabsTrigger value="webhook" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Webhook
            </TabsTrigger>
            <TabsTrigger value="integrations" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Integrations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive email alerts when domains or SSL certificates are expiring
                  </p>
                </div>
                <Switch
                  checked={settings.email_enabled}
                  onCheckedChange={(checked) => 
                    setSettings(prev => ({ ...prev, email_enabled: checked }))
                  }
                />
              </div>

              {settings.email_enabled && (
                <div className="ml-6 space-y-4 border-l-2 border-gray-100 pl-6">
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Notification Timing</Label>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">7 days before expiry</span>
                        <Badge variant="secondary">Early Warning</Badge>
                      </div>
                      <Switch
                        checked={settings.email_7_days}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({ ...prev, email_7_days: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-orange-500" />
                        <span className="text-sm">3 days before expiry</span>
                        <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                          Warning
                        </Badge>
                      </div>
                      <Switch
                        checked={settings.email_3_days}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({ ...prev, email_3_days: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-red-500" />
                        <span className="text-sm">1 day before expiry</span>
                        <Badge variant="destructive">Critical</Badge>
                      </div>
                      <Switch
                        checked={settings.email_1_day}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({ ...prev, email_1_day: checked }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="webhook" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Webhook Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Send HTTP POST requests to your endpoint when domains expire
                  </p>
                </div>
                <Switch
                  checked={settings.webhook_enabled}
                  onCheckedChange={(checked) => 
                    setSettings(prev => ({ ...prev, webhook_enabled: checked }))
                  }
                />
              </div>

              {settings.webhook_enabled && (
                <div className="ml-6 space-y-4 border-l-2 border-gray-100 pl-6">
                  <div className="space-y-2">
                    <Label htmlFor="webhook-url">Webhook URL</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="webhook-url"
                        type="url"
                        placeholder="https://your-app.com/webhook/domain-expiry"
                        value={settings.webhook_url || ''}
                        onChange={(e) => 
                          setSettings(prev => ({ ...prev, webhook_url: e.target.value }))
                        }
                      />
                      <Button
                        variant="outline"
                        onClick={testWebhook}
                        disabled={!settings.webhook_url || testingWebhook}
                      >
                        {testingWebhook ? 'Testing...' : 'Test'}
                      </Button>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <Label className="text-sm font-medium">Webhook Payload Example</Label>
                    <pre className="text-xs mt-2 bg-gray-800 text-gray-100 p-3 rounded overflow-x-auto">
{`{
  "domain": "example.com",
  "type": "ssl", // or "domain"
  "expiry_date": "2024-12-31T23:59:59Z",
  "days_until_expiry": 7,
  "user_id": "user-uuid",
  "timestamp": "2024-01-01T00:00:00Z"
}`}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="integrations" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Slack Integration</Label>
                  <p className="text-sm text-muted-foreground">
                    Send notifications to your Slack channel
                  </p>
                </div>
                <Switch
                  checked={settings.slack_enabled}
                  onCheckedChange={(checked) => 
                    setSettings(prev => ({ ...prev, slack_enabled: checked }))
                  }
                />
              </div>

              {settings.slack_enabled && (
                <div className="ml-6 space-y-4 border-l-2 border-gray-100 pl-6">
                  <div className="space-y-2">
                    <Label htmlFor="slack-webhook">Slack Webhook URL</Label>
                    <Input
                      id="slack-webhook"
                      type="url"
                      placeholder="https://hooks.slack.com/services/..."
                      value={settings.slack_webhook || ''}
                      onChange={(e) => 
                        setSettings(prev => ({ ...prev, slack_webhook: e.target.value }))
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      Create a webhook in your Slack workspace settings
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Coming Soon</h4>
                <div className="space-y-2 text-sm text-blue-800">
                  <div className="flex items-center space-x-2 opacity-60">
                    <input type="checkbox" disabled />
                    <span>Microsoft Teams</span>
                  </div>
                  <div className="flex items-center space-x-2 opacity-60">
                    <input type="checkbox" disabled />
                    <span>Discord</span>
                  </div>
                  <div className="flex items-center space-x-2 opacity-60">
                    <input type="checkbox" disabled />
                    <span>PagerDuty</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end pt-6 border-t">
          <Button onClick={saveSettings} disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}