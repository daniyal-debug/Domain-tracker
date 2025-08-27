'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Check, X, Shield } from 'lucide-react'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false)

  const plans = [
    {
      name: 'Free',
      price: { monthly: 0, yearly: 0 },
      description: 'Perfect for getting started',
      features: [
        { name: 'Up to 2 domains', included: true },
        { name: 'SSL certificate monitoring', included: true },
        { name: 'Domain expiry monitoring', included: true },
        { name: 'Email notifications', included: true },
        { name: 'Daily monitoring checks', included: true },
        { name: 'Basic dashboard', included: true },
        { name: 'Unlimited domains', included: false },
        { name: 'Team collaboration', included: false },
        { name: 'API access', included: false },
        { name: 'Priority support', included: false }
      ],
      cta: 'Get Started Free',
      href: '/signup',
      popular: false
    },
    {
      name: 'Pro',
      price: { monthly: 5, yearly: 50 },
      description: 'For professionals and businesses',
      features: [
        { name: 'Up to 2 domains', included: true },
        { name: 'SSL certificate monitoring', included: true },
        { name: 'Domain expiry monitoring', included: true },
        { name: 'Email notifications', included: true },
        { name: 'Daily monitoring checks', included: true },
        { name: 'Basic dashboard', included: true },
        { name: 'Unlimited domains', included: true },
        { name: 'Team collaboration', included: true },
        { name: 'API access', included: true },
        { name: 'Priority support', included: true }
      ],
      cta: 'Start Pro Trial',
      href: '/signup?plan=pro',
      popular: true
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose the plan that's right for you. Start free and upgrade when you need more domains.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <div className="bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setIsYearly(false)}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                !isYearly ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                isYearly ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              Yearly
              <span className="ml-1 text-xs text-green-600 font-semibold">Save 17%</span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative ${
                plan.popular ? 'border-2 border-blue-500 shadow-lg' : 'border-2'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-5xl font-bold text-gray-900">
                    ${isYearly ? plan.price.yearly : plan.price.monthly}
                  </span>
                  {plan.price.monthly > 0 && (
                    <span className="text-lg text-gray-600 ml-1">
                      /{isYearly ? 'year' : 'month'}
                    </span>
                  )}
                </div>
                <CardDescription className="text-base mt-2">
                  {plan.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-0">
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      {feature.included ? (
                        <Check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      ) : (
                        <X className="h-5 w-5 text-gray-300 mr-3 flex-shrink-0" />
                      )}
                      <span
                        className={
                          feature.included ? 'text-gray-900' : 'text-gray-400'
                        }
                      >
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link href={plan.href} className="w-full">
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? 'bg-blue-600 hover:bg-blue-700'
                        : 'bg-gray-900 hover:bg-gray-800'
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-24">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Frequently Asked Questions
          </h2>
          
          <div className="max-w-4xl mx-auto space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                What happens when my domain or SSL certificate expires?
              </h3>
              <p className="text-gray-600">
                When domains expire, your website becomes inaccessible and email stops working. 
                When SSL certificates expire, browsers show security warnings. Our service helps 
                prevent this by sending you timely reminders.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                How often are my domains checked?
              </h3>
              <p className="text-gray-600">
                We check all your domains daily for SSL and domain expiry dates. You'll receive 
                email notifications 7 days, 3 days, and 1 day before expiry.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Can I upgrade or downgrade my plan anytime?
              </h3>
              <p className="text-gray-600">
                Yes! You can upgrade to Pro anytime to monitor unlimited domains. If you downgrade 
                from Pro to Free, you'll need to remove domains to stay within the 2-domain limit.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Do you offer refunds?
              </h3>
              <p className="text-gray-600">
                We offer a 30-day money-back guarantee. If you're not satisfied with our service, 
                contact us within 30 days for a full refund.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}