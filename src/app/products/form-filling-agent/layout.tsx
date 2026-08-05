import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Form Filling Agent — Desktop App",
  description: "A Windows desktop app that fills Indian government forms (like Karnataka RERA complaints) from your own documents — processed 100% locally. Your documents never leave your PC.",
  alternates: { canonical: "https://graycommit.com/products/form-filling-agent" },
  openGraph: {
    title:       "Form Filling Agent — Graycommit",
    description: "Fill government forms from your own documents, processed 100% locally on your PC. No uploads. No cloud. You review everything.",
    url:         "https://graycommit.com/products/form-filling-agent",
  },
}

export default function FormFillingAgentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
