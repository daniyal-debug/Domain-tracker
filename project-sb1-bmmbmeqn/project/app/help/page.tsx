import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  HelpCircle, 
  Shield, 
  Globe, 
  Mail, 
  Clock, 
  CreditCard,
  AlertTriangle,
  CheckCircle,
  ExternalLink
} from 'lucide-react'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import Link from 'next/link'

export default function HelpPage() {
  const faqs = [
    {
      category: 'Getting Started',
      icon: HelpCircle,
      questions: [
        {
          q: 'How do I add my first domain?',
          a: 'After signing up and logging in, go to your dashboard and click "Add Domain". Enter your domain name (like example.com) and we\'ll automatically check both SSL certificate and domain expiry dates.'
        },
        {
          q: 'What domain formats are supported?',
          a: 'You can enter domains with or without "https://" - we support formats like "example.com", "https://example.com", or "www.example.com". We\'ll automatically clean and validate the domain name.'
        },
        {
          q: 'How often are my domains checked?',
          a: 'All domains are automatically checked once every 24 hours. You can also manually refresh any domain by clicking the refresh button in your dashboard.'
        }
      ]
    },
    {
      category: 'SSL Certificates',
      icon: Shield,
      questions: [
        {
          q: 'What SSL information do you track?',
          a: 'We monitor SSL certificate expiry dates, issuer information, and validity status. You\'ll get notifications before your certificates expire to prevent security warnings.'
        },
        {
          q: 'Why is my SSL status showing as "Unknown"?',
          a: 'This can happen if your domain doesn\'t have an SSL certificate, the certificate is invalid, or your domain is not accessible. Check that your website loads with HTTPS.'
        },
        {
          q: 'Do you support wildcard certificates?',
          a: 'Yes! We can monitor wildcard SSL certificates (*.example.com). Just add the main domain and we\'ll detect and track the wildcard certificate automatically.'
        }
      ]
    },
    {
      category: 'Domain Expiry',
      icon: Globe,
      questions: [
        {
          q: 'How do you check domain expiry dates?',
          a: 'We use WHOIS data to determine when your domain registration expires. This works for most top-level domains (.com, .org, .net, etc.).'
        },
        {
          q: 'Why can\'t you find my domain expiry date?',
          a: 'Some domains have private WHOIS data or use registrars that don\'t provide expiry information publicly. We\'ll show "Unknown" in these cases, but SSL monitoring will still work.'
        },
        {
          q: 'What happens when my domain expires?',
          a: 'When domains expire, your website becomes inaccessible and email stops working. We send notifications 7, 3, and 1 day before expiry to help you avoid this.'
        }
      ]
    },
    {
      category: 'Notifications',
      icon: Mail,
      questions: [
        {
          q: 'When will I receive notifications?',
          a: 'By default, you\'ll receive email notifications 7 days, 3 days, and 1 day before any SSL certificate or domain expires. You can customize these settings in your dashboard.'
        },
        {
          q: 'Can I customize notification timing?',
          a: 'Yes! Go to your dashboard settings to enable/disable notifications at different intervals. You can also set up webhook notifications for integration with your own systems.'
        },
        {
          q: 'I\'m not receiving email notifications. What should I check?',
          a: 'First, check your spam folder. Make sure your email address is correct in your account settings. If you\'re still having issues, contact our support team.'
        }
      ]
    },
    {
      category: 'Billing & Plans',
      icon: CreditCard,
      questions: [
        {
          q: 'What\'s included in the free plan?',
          a: 'The free plan includes monitoring for up to 2 domains, email notifications, daily checks, and access to the dashboard. Perfect for personal websites or small projects.'
        },
        {
          q: 'What are the benefits of upgrading to Pro?',
          a: 'Pro plan ($5/month) includes unlimited domains, priority support, advanced dashboard features, team collaboration, and API access for integrations.'
        },
        {
          q: 'Can I cancel my subscription anytime?',
          a: 'Yes! You can cancel your Pro subscription at any time. You\'ll continue to have Pro features until the end of your billing period, then automatically switch to the free plan.'
        },
        {
          q: 'Do you offer refunds?',
          a: 'We offer a 30-day money-back guarantee. If you\'re not satisfied with our service, contact us within 30 days for a full refund.'
        }
      ]
    },
    {
      category: 'Troubleshooting',
      icon: AlertTriangle,
      questions: [
        {
          q: 'My domain shows as expired but it\'s not. Why?',
          a: 'This can happen due to cached WHOIS data or recent renewals that haven\'t propagated yet. Try refreshing the domain manually, or wait 24 hours for the next automatic check.'
        },
        {
          q: 'Can I monitor subdomains?',
          a: 'Yes! You can add subdomains like "blog.example.com" or "shop.example.com" as separate entries. Each subdomain can have its own SSL certificate with different expiry dates.'
        },
        {
          q: 'What if I have multiple SSL certificates on one domain?',
          a: 'We monitor the primary SSL certificate that\'s presented when connecting to your domain. If you have multiple certificates (like for different subdomains), add each subdomain separately.'
        }
      ]
    }
  ]

  const statusColors = {
    'Safe': 'bg-green-100 text-green-800',
    'Warning': 'bg-orange-100 text-orange-800', 
    'Critical': 'bg-red-100 text-red-800',
    'Unknown': 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Help Center
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to know about monitoring your domains and SSL certificates
          </p>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center">
            <CardHeader>
              <Shield className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <CardTitle className="text-lg">SSL Monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Learn how we monitor SSL certificates and prevent security warnings
              </p>
              <Link href="#ssl-certificates">
                <Button variant="outline" size="sm">
                  Learn More
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Globe className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Domain Expiry</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Understand how we track domain registration expiry dates
              </p>
              <Link href="#domain-expiry">
                <Button variant="outline" size="sm">
                  Learn More
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Mail className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Configure when and how you receive expiry alerts
              </p>
              <Link href="#notifications">
                <Button variant="outline" size="sm">
                  Learn More
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Status Guide */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Understanding Status Indicators
            </CardTitle>
            <CardDescription>
              Learn what each status badge means for your domains
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-green-100 text-green-800">Safe</Badge>
                    <span className="text-sm">More than 30 days until expiry</span>
                  </div>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-orange-100 text-orange-800">Warning</Badge>
                    <span className="text-sm">7-30 days until expiry</span>
                  </div>
                  <Clock className="h-4 w-4 text-orange-500" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-red-100 text-red-800">Critical</Badge>
                    <span className="text-sm">Less than 7 days until expiry</span>
                  </div>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>
                    <span className="text-sm">Unable to determine expiry date</span>
                  </div>
                  <HelpCircle className="h-4 w-4 text-gray-500" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ Sections */}
        <div className="space-y-8">
          {faqs.map((section, sectionIndex) => {
            const IconComponent = section.icon
            return (
              <Card key={sectionIndex} id={section.category.toLowerCase().replace(' ', '-')}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconComponent className="h-5 w-5" />
                    {section.category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {section.questions.map((faq, faqIndex) => (
                      <div key={faqIndex} className="border-b border-gray-100 last:border-b-0 pb-6 last:pb-0">
                        <h3 className="font-medium text-gray-900 mb-2">
                          {faq.q}
                        </h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {faq.a}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Contact Support */}
        <Card className="mt-12 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Still need help?</CardTitle>
            <CardDescription className="text-blue-700">
              Can't find what you're looking for? Our support team is here to help.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/contact" className="flex-1">
                <Button className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Contact Support
                </Button>
              </Link>
              <Link href="/dashboard" className="flex-1">
                <Button variant="outline" className="w-full">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  )
}