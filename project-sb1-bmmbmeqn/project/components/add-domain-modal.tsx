'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, Plus } from 'lucide-react'

interface AddDomainModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (domain: string) => Promise<void>
  loading: boolean
  error: string | null
}

export default function AddDomainModal({
  open,
  onOpenChange,
  onAdd,
  loading,
  error
}: AddDomainModalProps) {
  const [domain, setDomain] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!domain.trim()) return

    try {
      await onAdd(domain.trim())
      setDomain('')
      onOpenChange(false)
    } catch (err) {
      // Error is handled by parent component
    }
  }

  const validateDomain = (value: string) => {
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/
    return domainRegex.test(value.replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Domain
          </DialogTitle>
          <DialogDescription>
            Enter a domain name to start monitoring its SSL certificate and expiry date.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="domain">Domain Name</Label>
              <Input
                id="domain"
                type="text"
                placeholder="example.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className={
                  domain && !validateDomain(domain) 
                    ? 'border-red-300 focus:border-red-500' 
                    : ''
                }
              />
              {domain && !validateDomain(domain) && (
                <p className="text-sm text-red-600">
                  Please enter a valid domain name (e.g., example.com)
                </p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <p className="text-sm text-blue-800">
                <strong>Tip:</strong> You can enter domains with or without "https://" - 
                we'll automatically check both SSL certificates and domain expiry dates.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !domain.trim() || !validateDomain(domain)}
            >
              {loading ? 'Adding...' : 'Add Domain'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}