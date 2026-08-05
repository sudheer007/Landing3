'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Script from 'next/script'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ShieldCheck, KeyRound, CheckCircle2, AlertTriangle, Loader2, ArrowLeft } from 'lucide-react'

// The Form Filler Agent licensing backend (Render). It fixes the price server-side,
// creates the Razorpay order, and later hands the app its license — this page never
// handles any secret: the key ID it receives is Razorpay's publishable half.
const BACKEND_BASE_URL = 'https://formfiller-licensing-backend.onrender.com'

// Matches the app's Device ID format: 16 characters from a reduced, unambiguous
// alphabet (no 0/O or 1/I), grouped in fours.
const DEVICE_ID_PATTERN = /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/

interface RazorpaySuccessResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

interface RazorpayOptions {
  key: string
  order_id: string
  amount: number
  currency: string
  name: string
  description: string
  notes: Record<string, string>
  theme: { color: string }
  handler: (response: RazorpaySuccessResponse) => void
  modal: { ondismiss: () => void }
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void }
  }
}

type Phase = 'idle' | 'creating' | 'checkout' | 'success' | 'error'

function PayPageInner() {
  const searchParams = useSearchParams()

  const [deviceId, setDeviceId] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [paymentId, setPaymentId] = useState('')
  const [amountPaise, setAmountPaise] = useState<number | null>(null)

  useEffect(() => {
    const fromQuery = searchParams.get('device')
    if (fromQuery) setDeviceId(fromQuery.trim().toUpperCase())
  }, [searchParams])

  const deviceIdValid = DEVICE_ID_PATTERN.test(deviceId)

  const startPayment = useCallback(async () => {
    if (!deviceIdValid || phase === 'creating' || phase === 'checkout') return

    setPhase('creating')
    setErrorMessage('')
    try {
      const response = await fetch(`${BACKEND_BASE_URL}/CreateOrder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId }),
      })
      if (!response.ok) {
        throw new Error(`The payment server declined the request (${response.status}). Please try again in a minute.`)
      }
      const order: { orderId: string; keyId: string; amountPaise: number; currency: string } = await response.json()
      setAmountPaise(order.amountPaise)

      if (!window.Razorpay) {
        throw new Error('The Razorpay checkout script could not load. Check your connection and refresh this page.')
      }

      setPhase('checkout')
      const razorpay = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amountPaise,
        currency: order.currency,
        name: 'Graycommit',
        description: 'Form Filling Agent — 30-day device license',
        // Notes set here attach to the payment itself, which is how the licensing
        // backend's webhook links this payment to the buyer's device.
        notes: { device_id: deviceId },
        theme: { color: '#0f81fb' },
        handler: (response: RazorpaySuccessResponse) => {
          setPaymentId(response.razorpay_payment_id)
          setPhase('success')
        },
        modal: { ondismiss: () => setPhase('idle') },
      })
      razorpay.open()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
      setPhase('error')
    }
  }, [deviceId, deviceIdValid, phase])

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <section className="relative flex-grow py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f81fb]/10 via-purple-500/5 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(15,129,251,0.08),_transparent_70%)]" />

        <div className="container max-w-xl mx-auto px-8 relative">
          <Link href="/products/form-filling-agent" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-[#0f81fb] transition-colors mb-8">
            <ArrowLeft className="h-4 w-4" />
            Form Filling Agent
          </Link>

          <div className="bg-card rounded-3xl p-10 border border-border shadow-2xl">
            {phase === 'success' ? (
              <div className="text-center">
                <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-6" />
                <h1 className="text-3xl font-bold mb-4">Payment Received</h1>
                <p className="text-muted-foreground mb-6">
                  Return to the Form Filler Agent app on your PC — your license activates
                  automatically within a few seconds.
                </p>
                <div className="bg-muted rounded-lg p-4 mb-6">
                  <div className="text-sm text-muted-foreground mb-1">Payment reference</div>
                  <div className="font-mono text-lg text-foreground break-all">{paymentId}</div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Keep this reference — if activation does not happen on its own, paste it
                  into the app&apos;s activation box.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-6">
                  <KeyRound className="h-6 w-6 text-[#0f81fb]" />
                  <Badge className="bg-[#0f81fb]/10 text-[#0f81fb] border-[#0f81fb]/20">
                    30-Day Device License
                  </Badge>
                </div>
                <h1 className="text-3xl font-bold mb-3">Activate Form Filling Agent</h1>
                <p className="text-muted-foreground mb-8">
                  Pay securely with Razorpay. Your license is bound to the Device ID shown in
                  the app and activates automatically after payment.
                </p>

                <label htmlFor="deviceId" className="block text-sm font-medium text-foreground mb-2">
                  Your Device ID
                </label>
                <input
                  id="deviceId"
                  type="text"
                  value={deviceId}
                  onChange={(event) => setDeviceId(event.target.value.toUpperCase().trim())}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  spellCheck={false}
                  autoComplete="off"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 font-mono text-lg tracking-wider text-foreground placeholder:text-muted-foreground/50 focus:border-[#0f81fb] focus:outline-none focus:ring-2 focus:ring-[#0f81fb]/30 mb-2"
                />
                <p className="text-sm text-muted-foreground mb-8">
                  {deviceIdValid
                    ? 'This license will activate the PC with this Device ID.'
                    : 'Shown on the activation screen of the Form Filler Agent app (Copy button next to it).'}
                </p>

                {(phase === 'error' && errorMessage) && (
                  <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 mb-6">
                    <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-300">{errorMessage}</p>
                  </div>
                )}

                <Button
                  onClick={startPayment}
                  disabled={!deviceIdValid || phase === 'creating' || phase === 'checkout'}
                  className="w-full h-12 bg-[#0f81fb] text-white hover:bg-[#0f81fb]/90 transition-all duration-300 disabled:opacity-50"
                >
                  {phase === 'creating' ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Setting up secure checkout — can take up to a minute...
                    </span>
                  ) : phase === 'checkout' ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Complete the payment in the Razorpay window
                    </span>
                  ) : (
                    <span>
                      Pay with Razorpay
                      {amountPaise !== null ? ` — ₹${(amountPaise / 100).toFixed(0)}` : ''}
                    </span>
                  )}
                </Button>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                    Secured by Razorpay
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                    UPI, cards & netbanking
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                    1 license = 1 PC, 30 days
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default function PayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <PayPageInner />
    </Suspense>
  )
}
