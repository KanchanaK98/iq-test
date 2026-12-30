import type { ReactNode } from 'react'

const INK = '#2b2230'
const Eye = ({ x, y, r = 4 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={INK} />
    <circle cx={x + r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
  </>
)
const line = { fill: 'none', stroke: INK, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const wheel = (x: number) => (
  <>
    <circle cx={x} cy="76" r="11" fill={INK} />
    <circle cx={x} cy="76" r="4.500" fill="#dfe6ee" />
  </>
)

/** Original drawings on a 100 by 100 square. */
export const ART = {
  cat: (
    <>
      <path d="M17 48 20 12 47 27zM83 48 80 12 53 27z" fill="#f08a2c" />
      <path d="M25 34 26 21 37 28zM75 34 74 21 63 28z" fill="#ffc7b8" />
      <circle cx="50" cy="56" r="35" fill="#f79b3d" />
      <path d="M50 21v13M39 24l3 11M61 24l-3 11" stroke="#d9721a" strokeWidth="4" strokeLinecap="round" />
      <Eye x={36} y={52} r={5} />
      <Eye x={64} y={52} r={5} />
      <path d="M45 62h10l-5 6z" fill="#d9486a" />
      <path d="M50 68q-6 8-13 3M50 68q6 8 13 3M27 62 10 58M27 68 11 72M73 62l17-4M73 68l16 4" {...line} strokeWidth={2.5} />
    </>
  ),
  bunny: (
    <>
      <ellipse cx="35" cy="27" rx="11" ry="25" fill="#a98bd6" transform="rotate(-8 35 27)" />
      <ellipse cx="65" cy="27" rx="11" ry="25" fill="#a98bd6" transform="rotate(8 65 27)" />
      <ellipse cx="35" cy="29" rx="5" ry="17" fill="#ffc7d6" transform="rotate(-8 35 27)" />
      <ellipse cx="65" cy="29" rx="5" ry="17" fill="#ffc7d6" transform="rotate(8 65 27)" />
      <circle cx="50" cy="66" r="30" fill="#b79be0" />
      <Eye x={39} y={61} r={4.5} />
      <Eye x={61} y={61} r={4.5} />
      <ellipse cx="50" cy="71" rx="4" ry="3" fill="#d9486a" />
      <path d="M45 80h5v8h-5zM50 80h5v8h-5z" fill="#fff" stroke={INK} strokeWidth="1.500" />
      <path d="M50 74v3q-6 6-12 1M50 77q6 6 12 1" {...line} strokeWidth={2.5} />
    </>
  ),
  duck: (
    <>
      <path d="M12 56q8 4 16 0 14-10 34-6 22 0 26-14 6 44-32 48-38 2-44-28z" fill="#ffd02e" />
      <circle cx="66" cy="32" r="20" fill="#ffd02e" />
      <path d="M83 28q14 2 13 8-8 5-15 3z" fill="#f5812a" />
      <path d="M34 60q14-8 26 2-4 14-26 8z" fill="#eeb312" />
      <Eye x={70} y={27} r={4} />
    </>
  ),
  fish: (
    <>
      <path d="M70 50 95 28v44z" fill="#1c63c9" />
      <path d="M40 24q16-10 24 6l-18 6zM42 78q12 8 20-4l-14-6z" fill="#1c63c9" />
      <ellipse cx="44" cy="51" rx="36" ry="26" fill="#3a8bf0" />
      <path d="M46 34q10 16 0 34M60 36q8 14 0 30" {...line} stroke="#bcdcff" strokeWidth={4} />
      <Eye x={24} y={45} r={5} />
      <path d="M11 58q7 4 12-1" {...line} />
    </>
  ),
  frog: (
    <>
      <circle cx="28" cy="30" r="16" fill="#3fa64a" />
      <circle cx="72" cy="30" r="16" fill="#3fa64a" />
      <ellipse cx="50" cy="60" rx="43" ry="31" fill="#4fbd5a" />
      <circle cx="28" cy="29" r="10" fill="#fff" />
      <circle cx="72" cy="29" r="10" fill="#fff" />
      <Eye x={29} y={30} r={5} />
      <Eye x={71} y={30} r={5} />
      <path d="M22 62q28 26 56 0" {...line} strokeWidth={4} />
      <circle cx="19" cy="57" r="5" fill="#f59ab0" />
      <circle cx="81" cy="57" r="5" fill="#f59ab0" />
    </>
  ),
  bee: (
    <>
      <ellipse cx="42" cy="28" rx="13" ry="21" fill="#bfe3ff" stroke="#7db8e8" strokeWidth="2" transform="rotate(-22 42 28)" />
      <ellipse cx="62" cy="27" rx="13" ry="21" fill="#bfe3ff" stroke="#7db8e8" strokeWidth="2" transform="rotate(16 62 27)" />
      <path d="M84 54 98 60 84 66z" fill={INK} />
      <ellipse cx="51" cy="60" rx="37" ry="25" fill="#ffc91f" />
      <path d="M46 40v40M61 41v38M75 48v24" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <Eye x={28} y={55} r={4.5} />
      <path d="M21 66q6 6 12 1M24 38q-2-12-12-12M32 36q0-12-8-16" {...line} />
    </>
  ),
  snail: (
    <>
      <path d="M6 84q-2-8 8-9 12-4 10-26 0-10 9-10t9 12q0 18 14 20h28q12 2 12 13z" fill="#f0b27a" />
      <path d="M28 42 22 22M38 42l4-20" {...line} stroke="#f0b27a" strokeWidth={5} />
      <circle cx="21" cy="20" r="6" fill={INK} />
      <circle cx="43" cy="20" r="6" fill={INK} />
      <circle cx="66" cy="50" r="27" fill="#d9486a" />
      <path d="M66 50q0-8 8-6 9 5 4 15-9 12-22 3-11-13 0-26 14-12 28 1" {...line} stroke="#ffd1dc" strokeWidth={5} />
      <path d="M25 60q5 4 9 0" {...line} />
    </>
  ),
  apple: (
    <>
      <path d="M50 30q-10-12-26-5Q8 34 13 60q6 28 24 32 7 1 13-3 6 4 13 3 18-4 24-32 5-26-11-35-16-7-26 5z" fill="#e23b3b" />
      <path d="M50 31q-2-14 6-23" {...line} stroke="#7a4a24" strokeWidth={5} />
      <path d="M56 20q8-16 26-12-4 16-26 12z" fill="#4fbd5a" />
      <path d="M24 42q3-8 11-9" {...line} stroke="#ffb3ad" strokeWidth={5} />
    </>
  ),
  banana: (
    <>
      <path d="M22 12q6 44 32 56 18 8 36 0 4 8-6 14-26 14-50-4Q8 56 12 16z" fill="#ffd433" />
      <path d="M17 24q6 46 40 56 14 3 26-2" {...line} stroke="#e0a800" strokeWidth={3} />
      <path d="M11 17 13 7l8-1 2 8zM88 67l6 3-3 9-6-2z" fill="#7a4a24" />
    </>
  ),
  carrot: (
    <>
      <path d="M50 34Q36 14 40 4q10 6 11 22Q54 10 66 6q2 14-10 28zM48 34Q26 28 24 14q16 2 26 18zM52 34q22-2 26-16-16 0-26 14z" fill="#3fa64a" />
      <path d="M28 40q22-14 44 0 2 12-14 48-4 10-8 10t-8-10Q26 52 28 40z" fill="#f5812a" />
      <path d="M31 50h14M56 58h13M37 68h12" {...line} stroke="#c75d10" strokeWidth={3.5} />
    </>
  ),
  iceCream: (
    <>
      <path d="M27 48h46L50 97z" fill="#e0a45c" />
      <path d="M36 50l20 32M50 50l12 20M64 50 44 82M50 50 38 70" stroke="#b97a33" strokeWidth="2.500" />
      <circle cx="35" cy="38" r="17" fill="#ff9ec0" />
      <circle cx="65" cy="38" r="17" fill="#8fd6b4" />
      <circle cx="50" cy="24" r="18" fill="#fff0c2" stroke="#f0d68a" strokeWidth="2" />
      <circle cx="50" cy="7" r="6" fill="#e23b3b" />
    </>
  ),
  strawberry: (
    <>
      <path d="M50 26Q30 14 17 30q-8 14 8 40 14 24 25 25 11-1 25-25 16-26 8-40-13-16-33-4z" fill="#ee3355" />
      <path d="M50 30 28 32q4-12 14-13L50 6l8 13q10 1 14 13z" fill="#3fa64a" />
      <path d="M32 46v5M50 44v5M68 46v5M40 60v5M59 60v5M50 76v5" stroke="#ffe08a" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  car: (
    <>
      <path d="M22 48 32 27q2-4 7-4h24q5 0 8 4l13 21z" fill="#c62f45" />
      <path d="M31 46 38 31h11v15zM54 46V31h9l10 15z" fill="#cdeafe" />
      <rect x="5" y="45" width="90" height="31" rx="11" fill="#e8475d" />
      <circle cx="89" cy="56" r="4.500" fill="#ffe08a" />
      {wheel(27)}
      {wheel(73)}
    </>
  ),
  bus: (
    <>
      <rect x="6" y="17" width="88" height="59" rx="9" fill="#2f9e8f" />
      <path d="M14 27h16v18H14zM35 27h16v18H35zM56 27h13v18H56zM74 27h20v18H74z" fill="#d6f3ff" />
      <path d="M6 54h88" stroke="#ffd433" strokeWidth="6" />
      {wheel(27)}
      {wheel(73)}
    </>
  ),
  boat: (
    <>
      <path d="M49 8v58" stroke="#7a4a24" strokeWidth="5" strokeLinecap="round" />
      <path d="M54 10q28 20 32 46H54z" fill="#ffc91f" />
      <path d="M44 20Q26 36 20 56h24z" fill="#e8475d" />
      <path d="M8 64h84q-4 24-20 26H28Q12 88 8 64z" fill="#3a6fd0" />
      <path d="M12 73h76" stroke="#fff" strokeWidth="4" />
    </>
  ),
  rocket: (
    <>
      <path d="M38 76q12 34 24 0z" fill="#ffb81c" />
      <path d="M32 50 14 74l20 2zM68 50l18 24-20 2z" fill="#e23b3b" />
      <path d="M50 3q22 22 20 50 0 14-6 25H36q-6-11-6-25Q28 25 50 3z" fill="#7f8ff0" />
      <path d="M50 3q11 11 16 24H34Q39 14 50 3z" fill="#e23b3b" />
      <circle cx="50" cy="45" r="10" fill="#d6f3ff" stroke="#fff" strokeWidth="4" />
    </>
  ),
  ball: (
    <>
      <circle cx="50" cy="50" r="42" fill="#fff" />
      <path d="M50 8a42 42 0 0 1 36 21L50 50zM92 50a42 42 0 0 1-21 36L50 50zM29 86A42 42 0 0 1 8 50h42z" fill="#e23b3b" />
      <path d="M50 8a42 42 0 0 0-36 21l36 21z" fill="#3a8bf0" />
      <path d="M71 86a42 42 0 0 1-42 0l21-36z" fill="#ffc91f" />
      <circle cx="50" cy="50" r="42" {...line} />
      <circle cx="50" cy="50" r="6" fill={INK} />
    </>
  ),
  sun: (
    <>
      <path d="M50 2l7 16H43zM50 98l7-16H43zM2 50l16-7v14zM98 50l-16-7v14zM16 16l17 6-11 11zM84 16l-17 6 11 11zM16 84l6-17 11 11zM84 84l-6-17-11 11z" fill="#f5812a" />
      <circle cx="50" cy="50" r="29" fill="#ffc91f" />
      <Eye x={40} y={46} />
      <Eye x={60} y={46} />
      <path d="M38 57q12 12 24 0" {...line} />
    </>
  ),
  flower: (
    <>
      <path d="M50 52v44" stroke="#3fa64a" strokeWidth="6" strokeLinecap="round" />
      <path d="M50 86q4-18 24-18-2 18-24 18z" fill="#4fbd5a" />
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <ellipse key={turn} cx="50" cy="17" rx="11" ry="15" fill="#c65bd1" transform={`rotate(${turn} 50 36)`} />
      ))}
      <circle cx="50" cy="36" r="11" fill="#ffc91f" />
    </>
  ),
  tree: (
    <>
      <path d="M42 58h16l4 38H38z" fill="#8a5a2f" />
      <circle cx="30" cy="48" r="21" fill="#3fa64a" />
      <circle cx="70" cy="48" r="21" fill="#3fa64a" />
      <circle cx="50" cy="29" r="26" fill="#4fbd5a" />
      <circle cx="40" cy="30" r="4.500" fill="#e23b3b" />
      <circle cx="62" cy="38" r="4.500" fill="#e23b3b" />
      <circle cx="28" cy="50" r="4.500" fill="#e23b3b" />
      <circle cx="74" cy="54" r="4.500" fill="#e23b3b" />
    </>
  ),
} satisfies Record<string, ReactNode>
