import Link from 'next/link'
import { PictureHero } from '@/components/picture-hero'

export default function NotFound() {
  return (
    <main>
      <PictureHero picture="alone" size={[1920, 1080]} title="Nobody here but the moon." text="Error 404. The address is wrong, or the page has moved.">
        <Link href="/" className="btn btn-ink">Go to the homepage</Link>
        <Link href="/#jobs" className="btn btn-line">See the two jobs</Link>
      </PictureHero>
    </main>
  )
}
