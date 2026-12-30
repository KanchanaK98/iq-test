import { BOX } from '../game/blocks'
import { describeShape } from '../game/shapes'
import type { Cell, Shape, Visual } from '../game/types'

const SPOTS: Record<Shape['count'], [x: number, y: number, r: number][]> = {
  1: [[50, 50, 32]],
  2: [[27, 50, 18], [73, 50, 18]],
  3: [[50, 28, 19], [27, 71, 19], [73, 71, 19]],
}

/** Corner points on a circle of radius 1, clockwise from the top. */
const ring = (n: number, turn = 0, radius = (_: number) => 1) =>
  Array.from({ length: n }, (_, i) => {
    const angle = ((i + turn) / n) * 2 * Math.PI
    return [Math.sin(angle) * radius(i), -Math.cos(angle) * radius(i)]
  })

const CORNERS: Record<Exclude<Shape['form'], 'circle'>, number[][]> = {
  square: ring(4, 0.5, () => 1.2),
  triangle: ring(3, 0, () => 1.15),
  diamond: [[0, -1.15], [0.75, 0], [0, 1.15], [-0.75, 0]],
  star: ring(10, 0, (i) => (i % 2 ? 0.5 : 1.15)),
  hexagon: ring(6, 0, () => 1.05),
}

const FILLS: Record<Shape['fill'], string> = { solid: 'var(--shape)', empty: 'none', striped: 'url(#stripes)' }

export function ShapeTile({ shape }: { shape: Shape }) {
  const { form, fill, count } = shape
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={describeShape(shape)}>
      <g fill={FILLS[fill]} stroke="var(--shape)" strokeWidth="4" strokeLinejoin="round">
        {SPOTS[count].map(([x, y, r], i) =>
          form === 'circle' ? (
            <circle key={i} cx={x} cy={y} r={r} />
          ) : (
            <polygon key={i} points={CORNERS[form].map(([px, py]) => `${x + px * r},${y + py * r}`).join(' ')} />
          ),
        )}
      </g>
    </svg>
  )
}

/** "row 1: 2 and 3; row 2: 1" */
function describeCells(cells: Cell[]): string {
  const rows = [...new Set(cells.map(([, y]) => y))].sort()
  return rows.map((y) => `row ${y + 1}: ${cells.filter((c) => c[1] === y).map(([x]) => x + 1).join(' and ')}`).join('; ')
}

function Blocks({ cells }: { cells: Cell[] }) {
  // Centred, and always drawn at the same scale so that figures can be compared.
  const pad = (axis: 0 | 1) => (BOX - 1 - Math.max(...cells.map((c) => c[axis]))) / 2
  return (
    <svg viewBox={`-0.1 -0.1 ${BOX + 0.2} ${BOX + 0.2}`} role="img" aria-label={`Blocks in ${describeCells(cells)}`}>
      {cells.map(([x, y]) => (
        <rect key={`${x},${y}`} x={x + pad(0) + 0.04} y={y + pad(1) + 0.04} width="0.92" height="0.92" rx="0.14" fill="var(--shape)" />
      ))}
    </svg>
  )
}

function Lights({ size, on }: { size: number; on: number[] }) {
  const cells = on.map((c): Cell => [c % size, Math.floor(c / size)])
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Lights in ${describeCells(cells)}`}>
      {Array.from({ length: size * size }, (_, i) => (
        <rect key={i} x={(i % size) + 0.06} y={Math.floor(i / size) + 0.06} width="0.88" height="0.88" rx="0.16" className={on.includes(i) ? 'lit' : 'unlit'} />
      ))}
    </svg>
  )
}

/** `reveal` fills the gap with the right answer once the question is over. */
export function VisualView({ visual, reveal }: { visual: Visual; reveal?: Visual }) {
  const gap = (
    <div className={`tile gap${reveal ? ' filled' : ''}`}>
      {reveal ? <VisualView visual={reveal} /> : <span role="img" aria-label="missing">?</span>}
    </div>
  )
  switch (visual.kind) {
    case 'text':
      return <span className="number">{visual.text}</span>
    case 'shape':
      return <ShapeTile shape={visual.shape} />
    case 'matrix':
      return (
        <div className="matrix" role="group" aria-label="Grid of 3 rows and 3 columns, read row by row">
          {visual.cells.map((cell, i) => (
            <div key={i}>{cell ? <div className="tile"><ShapeTile shape={cell} /></div> : gap}</div>
          ))}
        </div>
      )
    case 'blocks':
      return <Blocks cells={visual.cells} />
    case 'lights':
      return <Lights size={visual.size} on={visual.on} />
    case 'lines':
      return (
        <div className="lines">
          {visual.lines.map((line) => <p key={line}>{line}</p>)}
        </div>
      )
    case 'memory':
      // Playing it is the job of MemoryWatch. Afterwards the frames return next to the explanation.
      return (
        <div className={`replay${reveal ? '' : ' hidden'}`}>
          {visual.frames.map((frame, i) => (
            <div key={i} className="tile">{reveal ? <VisualView visual={frame} /> : <span className="number" aria-hidden="true">?</span>}</div>
          ))}
        </div>
      )
    case 'sequence':
      return (
        <div className="sequence" role="group" aria-label="Number sequence">
          {visual.terms.map((n, i) => (
            <div key={i} className="tile"><span className="number">{n}</span></div>
          ))}
          {gap}
        </div>
      )
  }
}
