import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { absolute: "Graycommit Go: stock screener for NSE and US stocks" },
  alternates: { canonical: "https://graycommit.com/product" },
  openGraph: {
    title:       "Graycommit Go: stock screener for NSE and US stocks",
    description: "Know what changed on your stocks today. Portfolio Watch lists results, dividends, holding changes, insider filings and 5% price moves, with sources. Plus a stock screener. No tips.",
    url:         "https://graycommit.com/product",
  },
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
