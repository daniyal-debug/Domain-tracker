import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { webhook_url, test_data } = await request.json()

    if (!webhook_url) {
      return NextResponse.json({ error: 'Webhook URL is required' }, { status: 400 })
    }

    // Send test webhook
    const response = await fetch(webhook_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Domain-Tracker-Webhook/1.0'
      },
      body: JSON.stringify({
        event: 'test',
        ...test_data,
        timestamp: new Date().toISOString()
      })
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `Webhook returned ${response.status}: ${response.statusText}` },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true, status: response.status })

  } catch (error) {
    console.error('Webhook test error:', error)
    return NextResponse.json(
      { error: 'Failed to send webhook test' },
      { status: 500 }
    )
  }
}