import { Fragment } from 'react'
import { order } from '@/components/order'

/** A title whose words arrive one after another as it's scrolled into view (`.headline` in globals.css). */
export function Headline({ as: Tag = 'h2', className, children }: { as?: 'h2' | 'h3'; className?: string; children: string }) {
  return (
    <Tag className={className}>
      <span className="headline">{children.split(' ').map((word, i) => <Fragment key={i}><span style={order(i)}>{word}</span>{' '}</Fragment>)}</span>
    </Tag>
  )
}
