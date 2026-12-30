import type { ReactNode } from 'react'
import { type KidVisual, type Pic, word } from './games'
import { ART } from './pictures'

export function Picture({ pic, shadow, size = 1, lit }: { pic: Pic; shadow?: boolean; size?: number; lit?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={`${shadow ? 'shadow-pic' : ''}${lit ? ' lit' : ''}`} style={{ width: `${size * 100}%` }} role="img" aria-label={shadow ? 'a shadow' : word(pic)}>
      {ART[pic]}
    </svg>
  )
}

const Box = () => (
  <svg viewBox="0 0 100 100" role="img" aria-label="a box">
    <path d="M12 34h76v56H12z" fill="#d99a55" />
    <path d="M6 22h88v16H6z" fill="#b97a33" />
    <text x="50" y="80" textAnchor="middle" fontSize="42" fontWeight="800" fill="#fff">?</text>
  </svg>
)

/** `open` shows what the box hides, or fills the gap with `answer`. `lit` are the pictures to point out. */
export function KidVisualView({ visual, open, answer, lit }: { visual: KidVisual; open?: boolean; answer?: ReactNode; lit?: number[] }) {
  switch (visual.kind) {
    case 'pic':
      return <Picture pic={visual.pic} size={visual.size} shadow={visual.shadow && !open} lit={lit?.includes(0)} />
    case 'number':
      return (
        <span className="kid-number">
          {visual.n}
          {/* Dots help children who do not know the numeral yet. */}
          <span className="kid-dots" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${Math.min(5, visual.n)}, 9px)` }}>{Array.from({ length: visual.n }, (_, i) => <i key={i} />)}</span>
        </span>
      )
    case 'group':
      return (
        <div className={`kid-group${visual.count > 5 ? ' small' : ''}${lit ? ' helping' : ''}`} role="img" aria-label={`${visual.count} times ${word(visual.pic)}`}>
          {Array.from({ length: visual.count }, (_, i) => <Picture key={i} pic={visual.pic} lit={lit?.includes(i)} />)}
        </div>
      )
    case 'row':
      return (
        <div className="kid-row">
          {visual.pics.map((pic, i) => <div key={i}><Picture pic={pic} lit={lit?.includes(i)} /></div>)}
          <div className="kid-gap">{open ? answer : '?'}</div>
        </div>
      )
    case 'hide':
      return (
        <div className="kid-row">
          {visual.pics.map((pic, i) => (
            <div key={i} className="kid-friend">{i === visual.hidden && !open ? <Box /> : <Picture pic={pic} />}</div>
          ))}
        </div>
      )
  }
}
