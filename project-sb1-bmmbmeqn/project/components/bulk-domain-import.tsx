'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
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
import { Progress } from '@/components/ui/progress'
import { AlertCircle, Upload, CheckCircle, XCircle } from 'lucide-react'

interface BulkImportModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (domains: string[]) => Promise<void>
  maxDomains?: number
  currentDomainCount: number
}

interface ImportResult {
  domain: string
  status: 'success' | 'error' | 'skipped'
  message?: string
}

export default function BulkDomainImport({
  open,
  onOpenChange,
  onImport,
  maxDomains,
  currentDomainCount
}: BulkImportModalProps) {
  const [domainsText, setDomainsText] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<ImportResult[]>([])
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const parseDomains = (text: string): string[] => {
    return text
      .split(/[\n,;]/)
      .map(domain => domain.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
      .filter(domain => domain.length > 0)
      .filter((domain, index, arr) => arr.indexOf(domain) === index) // Remove duplicates
  }

  const validateDomain = (domain: string): boolean => {
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/
    return domainRegex.test(domain)
  }

  const handleImport = async () => {
    const domains = parseDomains(domainsText)
    
    if (domains.length === 0) {
      setError('Please enter at least one domain')
      return
    }

    // Check domain limits
    if (maxDomains && currentDomainCount + domains.length > maxDomains) {
      setError(`Cannot import ${domains.length} domains. You can only add ${maxDomains - currentDomainCount} more domains with your current plan.`)
      return
    }

    setLoading(true)
    setError(null)
    setResults([])
    setProgress(0)

    const importResults: ImportResult[] = []

    for (let i = 0; i < domains.length; i++) {
      const domain = domains[i]
      
      try {
        if (!validateDomain(domain)) {
          importResults.push({
            domain,
            status: 'error',
            message: 'Invalid domain format'
          })
        } else {
          await onImport([domain])
          importResults.push({
            domain,
            status: 'success'
          })
        }
      } catch (error) {
        importResults.push({
          domain,
          status: 'error',
          message: error instanceof Error ? error.message : 'Failed to import'
        })
      }

      setProgress(((i + 1) / domains.length) * 100)
      setResults([...importResults])
    }

    setLoading(false)
    
    // Auto-close if all successful
    const successCount = importResults.filter(r => r.status === 'success').length
    if (successCount === domains.length) {
      setTimeout(() => {
        onOpenChange(false)
        setDomainsText('')
        setResults([])
        setProgress(0)
      }, 2000)
    }
  }

  const domains = parseDomains(domainsText)
  const validDomains = domains.filter(validateDomain)
  const invalidDomains = domains.filter(d => !validateDomain(d))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Bulk Import Domains
          </DialogTitle>
          <DialogDescription>
            Import multiple domains at once. Enter one domain per line, or separate with commas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="domains">Domain List</Label>
            <Textarea
              id="domains"
              placeholder="example.com&#10;another-domain.org&#10;third-site.net"
              value={domainsText}
              onChange={(e) => setDomainsText(e.target.value)}
              className="min-h-[120px]"
              disabled={loading}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>
                {domains.length} domains found
                {validDomains.length !== domains.length && (
                  <span className="text-red-600 ml-1">
                    ({invalidDomains.length} invalid)
                  </span>
                )}
              </span>
              {maxDomains && (
                <span>
                  Limit: {currentDomainCount + validDomains.length}/{maxDomains}
                </span>
              )}
            </div>
          </div>

          {invalidDomains.length > 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Invalid domains found:</strong> {invalidDomains.join(', ')}
              </AlertDescription>
            </Alert>
          )}

          {loading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Importing domains...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              <Label>Import Results</Label>
              <div className="space-y-1">
                {results.map((result, index) => (
                  <div key={index} className="flex items-center justify-between text-sm p-2 rounded border">
                    <span className="font-mono">{result.domain}</span>
                    <div className="flex items-center gap-2">
                      {result.status === 'success' && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                      {result.status === 'error' && (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      {result.message && (
                        <span className={result.status === 'error' ? 'text-red-600' : 'text-green-600'}>
                          {result.message}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-sm text-blue-800">
              <strong>Supported formats:</strong>
            </p>
            <ul className="text-sm text-blue-700 mt-1 space-y-1">
              <li>• One domain per line: example.com</li>
              <li>• Comma separated: example.com, site.org</li>
              <li>• With or without https://</li>
            </ul>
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
            type="button"
            onClick={handleImport}
            disabled={loading || validDomains.length === 0 || (maxDomains && currentDomainCount + validDomains.length > maxDomains)}
          >
            {loading ? 'Importing...' : `Import ${validDomains.length} Domains`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}