'use client'

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  FolderLock,
  ScanSearch,
  MonitorCheck,
  ShieldCheck,
  EyeOff,
  MousePointerClick,
  KeyRound,
  ArrowRight,
  CheckCircle,
  Laptop,
  WifiOff,
  ClipboardCheck,
  Fingerprint,
  Download,
} from 'lucide-react'

// GitHub Releases "latest" redirect — always resolves to the newest build without
// needing this page to know the current version number. The binary itself lives in a
// separate public releases-only repo so the app's private source repo stays private.
const WINDOWS_DOWNLOAD_URL = 'https://github.com/sudheer007/formfiller-agent-releases/releases/latest/download/FormFillerAgent.exe'

export default function FormFillingAgentPage() {
  const privacyPillars = [
    {
      icon: FolderLock,
      title: "Documents Stay On Your PC",
      description: "You point the app at a folder on your own machine. Your PAN, Aadhaar, and address proofs are read in place — never copied to a server, never uploaded anywhere.",
    },
    {
      icon: WifiOff,
      title: "Fully Offline Processing",
      description: "Text extraction and OCR run entirely on your computer using Windows' built-in recognition. Document processing works with the network cable unplugged.",
    },
    {
      icon: EyeOff,
      title: "No Cloud. No Copies.",
      description: "Extracted details live in a single data file inside your own documents folder. The only network call the app ever makes is license activation — no document content is ever transmitted.",
    },
    {
      icon: MousePointerClick,
      title: "You Always Press Submit",
      description: "The app types values into the form for you — that's it. There is no code path that clicks submit. You review everything and submit the form yourself.",
    },
  ]

  const steps = [
    {
      icon: FolderLock,
      step: "Step 1",
      title: "Point It at Your Documents",
      description: "Choose the folder holding your ID and income documents. The app scans them locally — digital PDFs and scanned images both work — and extracts details like PAN, Aadhaar, mobile, and address.",
    },
    {
      icon: MonitorCheck,
      step: "Step 2",
      title: "Open the Form & Log In Yourself",
      description: "The government portal opens in a built-in browser with the address always visible. You handle your own login, OTP, and CAPTCHA — the app never sees or touches your credentials.",
    },
    {
      icon: ScanSearch,
      step: "Step 3",
      title: "Scan, Review, Fill",
      description: "One click reads the form's actual fields and matches them against your documents. You approve every value in a review grid before anything is typed in. Then you submit the form yourself.",
    },
  ]

  const features = [
    {
      icon: FileText,
      title: "Reads Real Documents",
      description: "Digital PDFs and scanned images alike — offline OCR pulls out names, numbers, and addresses even from photographed documents.",
    },
    {
      icon: Fingerprint,
      title: "Role-Aware Matching",
      description: "Complainant and respondent fields on the same form never get mixed up — matching understands whose detail goes where.",
    },
    {
      icon: ClipboardCheck,
      title: "Review Before Fill",
      description: "Every matched value is shown in a review grid for your approval. Nothing is typed into the form without your say-so.",
    },
    {
      icon: ShieldCheck,
      title: "Never Submits, Never Logs In",
      description: "Login, OTP, CAPTCHA, and the final submit button are always yours. The app fills fields — you stay in control of everything else.",
    },
    {
      icon: Laptop,
      title: "Learns Your Corrections",
      description: "Fix a mismatched field once and the app remembers the mapping for next time — stored locally with everything else.",
    },
    {
      icon: KeyRound,
      title: "Simple Device License",
      description: "One 30-day license per PC, activated from inside the app after a secure Razorpay checkout on graycommit.com.",
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f81fb]/10 via-purple-500/5 to-transparent" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-2 h-2 bg-[#0f81fb] rounded-full animate-pulse" />
          <div className="absolute top-40 right-32 w-1 h-1 bg-purple-400 rounded-full animate-pulse delay-1000" />
          <div className="absolute bottom-32 left-32 w-1.5 h-1.5 bg-[#0f81fb] rounded-full animate-pulse delay-2000" />
        </div>
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px),
              linear-gradient(180deg, hsl(var(--border)) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }} />
        </div>

        <div className="container max-w-6xl mx-auto px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <FileText className="h-6 w-6 text-[#0f81fb]" />
              <Badge className="bg-[#0f81fb]/10 text-[#0f81fb] border-[#0f81fb]/20">
                Form Filling Agent — Windows Desktop App
              </Badge>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
              Fill Government Forms From Your Own Documents.
              <span className="bg-gradient-to-r from-[#0f81fb] to-purple-400 bg-clip-text text-transparent"> They Never Leave Your PC.</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8 max-w-3xl mx-auto">
              A Windows desktop app that reads your PAN, Aadhaar, and address proofs from a local folder
              and fills lengthy government forms — starting with Karnataka RERA complaints. Documents are
              processed 100% on your machine. No uploads. No cloud. You review every value.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={WINDOWS_DOWNLOAD_URL}>
                <Button className="group bg-[#0f81fb] text-white hover:bg-[#0f81fb]/90 transition-all duration-300">
                  <span className="relative z-10 flex items-center">
                    <Download className="mr-2 w-5 h-5" />
                    Download for Windows
                  </span>
                </Button>
              </Link>
              <Link href="/products/form-filling-agent/pay">
                <Button variant="outline" className="border-[#0f81fb] text-[#0f81fb] hover:bg-[#0f81fb] hover:text-white">
                  Buy a 30-Day License
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Windows 10/11, 64-bit &middot; Mac support coming soon
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                100% local document processing
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                Zero document uploads
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                You review and submit everything
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Pillars */}
      <section className="py-20 border-t border-border relative">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/50 to-background" />
        <div className="container max-w-6xl mx-auto px-8 relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">
              Your Documents Are
              <span className="bg-gradient-to-r from-[#0f81fb] to-purple-400 bg-clip-text text-transparent"> Yours Alone</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Identity documents are the most sensitive files you own. This app is built around one rule:
              they are referenced in place from your own folder, and nothing about them ever leaves your machine.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {privacyPillars.map((pillar, index) => (
              <div key={index} className="bg-card rounded-2xl p-8 border border-border hover:border-[#0f81fb]/30 transition-all hover:shadow-xl hover:shadow-[#0f81fb]/10">
                <div className="bg-gradient-to-br from-[#0f81fb]/10 to-[#0f81fb]/5 rounded-lg p-3 w-fit mb-4">
                  <pillar.icon className="h-6 w-6 text-[#0f81fb]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{pillar.title}</h3>
                <p className="text-muted-foreground">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 relative border-t border-border">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0f81fb]/5 to-transparent" />
        <div className="container max-w-6xl mx-auto px-8 relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Three steps from a folder of documents to a filled form — with you in control at every one of them.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="bg-card rounded-2xl p-8 border border-border hover:shadow-lg hover:shadow-[#0f81fb]/5 transition-all hover:border-[#0f81fb]/20">
                <div className="flex items-center justify-between mb-6">
                  <div className="bg-gradient-to-br from-[#0f81fb]/10 to-[#0f81fb]/5 rounded-lg p-3 w-fit">
                    <step.icon className="h-6 w-6 text-[#0f81fb]" />
                  </div>
                  <span className="text-sm font-medium text-[#0f81fb]">{step.step}</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 relative border-t border-border">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/30 via-background to-accent/30" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,_rgba(15,129,251,0.1),_transparent_50%)]" />
        <div className="container max-w-6xl mx-auto px-8 relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">Built for Long, Unforgiving Forms</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Government portals time out, mix up parties, and punish typos. The agent handles the tedious
              part — accurately — so you only have to check and submit.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-card rounded-2xl p-6 border border-border hover:border-[#0f81fb]/30 transition-all group hover:shadow-xl hover:shadow-[#0f81fb]/10">
                <div className="bg-gradient-to-br from-[#0f81fb]/10 to-[#0f81fb]/5 rounded-lg p-3 w-fit mb-4 group-hover:from-[#0f81fb]/20 group-hover:to-[#0f81fb]/10 transition-colors">
                  <feature.icon className="h-6 w-6 text-[#0f81fb]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Licensing */}
      <section className="py-20 relative border-t border-border">
        <div className="container max-w-4xl mx-auto px-8 relative">
          <div className="bg-gradient-to-br from-card via-card to-accent/20 rounded-3xl p-12 border border-border shadow-2xl text-center">
            <KeyRound className="h-16 w-16 text-[#0f81fb] mx-auto mb-6" />
            <h2 className="text-4xl font-bold mb-6">Simple 30-Day Licensing</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              One license activates one PC for 30 days. Pay securely through Razorpay right here on
              graycommit.com — the app shows your Device ID, and activation happens automatically
              within seconds of payment.
            </p>
            <ul className="text-left max-w-md mx-auto space-y-3 mb-10">
              {[
                "Secure checkout by Razorpay (UPI, cards, netbanking)",
                "License is bound to your PC's Device ID",
                "Activates automatically — no codes to type",
                "Renew any time from inside the app",
              ].map((item, index) => (
                <li key={index} className="flex items-center gap-3 text-muted-foreground">
                  <CheckCircle className="h-5 w-5 text-[#0f81fb] flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products/form-filling-agent/pay">
                <Button className="group bg-[#0f81fb] text-white hover:bg-[#0f81fb]/90 transition-all duration-300">
                  <span className="relative z-10 flex items-center">
                    Buy a License
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Button>
              </Link>
              <Link href="https://tidycal.com/sudheer.sandu/problemoverview" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-[#0f81fb] text-[#0f81fb] hover:bg-[#0f81fb] hover:text-white">
                  Questions? Talk to Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
