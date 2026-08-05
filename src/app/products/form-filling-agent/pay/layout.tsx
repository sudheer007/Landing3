import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Buy License — Form Filling Agent",
  description: "Secure Razorpay checkout for a 30-day Form Filling Agent device license.",
  robots: { index: false, follow: false },
}

export default function PayLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
