import { memo, useEffect, useRef } from 'react'
import './composerArt.css'

const fur: Record<string, string> = {
  k: '#14151c', c: '#353842', d: '#505563', g: '#818897', s: '#b4bbc4',
  w: '#fff8e8', p: '#cf9688', r: '#d9363d', b: '#912433', h: '#ff7362',
}

// Merge adjacent pixels of the same colour into a single SVG path.
function sprite(rows: string[]) {
  const paths: Record<string, string> = {}
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([a-z])\1*/g)) {
      const key = run[1]
      paths[key] = (paths[key] ?? '') + `M${run.index} ${y}h${run[0].length}v1H${run.index}Z`
    }
  })
  return Object.entries(paths).map(([key, d]) => <path key={key} d={d} fill={fur[key]} />)
}

const ears = sprite([
  '..cc..............cc',
  '..cgc............cgc',
  '..csgc..........cgsc',
  '..cspgc........cgpsc',
  '..cdppgc......cgppdc',
  '..cdppsgc.cc.cgsppdc',
  '..cdpsggggdgggggspdc',
  '..cdggggggggggggggdc',
])
const face = sprite([
  '....gggddggggdgddgc',
  '...cgggddgggggggggdc',
  '...cgswsgggggswwsgdc',
  '..cgswwwsgggswwwwsgdc',
  '..cgswwwssgswwwwwssgc',
  '.cggswwwswsswwwwwsssgc',
  '..cwwwwwwwwwwwwwwwwgc',
  '.gwwwwkkkwwwwwwwwwwsgc',
  '...swwkkkwwwwwwwwwsc',
  '....swwkwwkwwwwwwsc',
  '.....swwkkwwwwwssc',
  '.......swwwwsssc',
])
const eyes = sprite([
  '....kk......kkk',
  '....wk......wkk',
  '....kk......kkk',
])
const body = sprite([
  '........cddddddgc',
  '.......cgsssgggggdc',
  '......cgwwwwwssgggdc',
  '.....cgwwwwwwwwsgggdc',
  '.....cgswwwwwwsggggdc',
  '.....cgswwwwwsggggggdc',
  '.....cdsswwwsggggddgdc',
  '.....cdgswwwsgggdddgdc',
  '.....cdgswssggdgssggdc',
  '.....csggscgggdsgggddc',
  '.....csggdcsggdggggddc',
  '.....csggdcsggddggddc',
  '....cswwwscswwsddssgc',
  '....cwwswwcwwswwcwwsc',
])
const scarf = sprite([
  '....bb............bb',
  '....rhhrrrrrrrrrrrhb',
  '....brrrhhrrrrrrrbb',
  '.....bbrrrrrrrrbbb',
  '.....rrrbbbbbbb',
  '....rhrr',
  '....rrrb',
  '...hrrrb',
  '...wwww',
  '...rrrb',
  '...r.r',
])
const tail = sprite([
  '............cc',
  '..........ccgc',
  '.........cgwsc',
  '........cswwsc',
  '........swwwsgc',
  '........swwssgc',
  '.........sswsgc',
  '........csgsgdc',
  '.......cgggggdc',
  '....ccggggggdc',
  '..ccgggggggddc',
  '.cgggggggdddc',
  'cgggggddddcc',
  'cddddddccc',
])

const palettes = [
  ['#bc303c', '#f35249', '#f6c05c', '#ffdf89'],
  ['#106449', '#279369', '#ffe9b5', '#fff5d8'],
  ['#ebcb91', '#fff1cb', '#c9383a', '#ff6553'],
  ['#c98b36', '#f5c76b', '#b62c3c', '#ed5147'],
]
function Gift({ styleIndex }: { styleIndex: number }) {
  const [wrap, lid, ribbon, shine] = palettes[styleIndex]
  return (
    <svg className="gift" viewBox="0 0 16 18" shapeRendering="crispEdges">
      <path fill={wrap} d="M1 7h14v11H1z"/>
      <path fill={lid} d="M0 5h16v3H0zM2 10h1v1H2zM3 11h1v1H3zM12 15h1v1h-1zM11 14h1v1h-1z"/>
      <path fill="#000" opacity=".22" d="M1 8h14v1H1zM13 9h2v9h-2zM1 17h12v1H1z"/>
      <path fill={ribbon} d="M6 4h4v14H6zM3 1h3v1H4v2h3v1H3V4H2V2h1zM10 1h3v1h1v2h-1v1H9V4h3V2h-2z"/>
      <path fill={shine} d="M6 2h1v1h1v1H6zM9 2h1v2H8V3h1zM7 5h1v12H7zM3 1h2v1H3zM11 1h2v1h-2z"/>
    </svg>
  )
}

export default memo(function ComposerArt() {
  const wolf = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const node = wolf.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function follow(event: PointerEvent) {
      if (motion.matches || event.pointerType !== 'mouse') return
      const rect = node.getBoundingClientRect()
      const dx = Math.tanh((event.clientX - rect.left - 26) / 280)
      const dy = Math.tanh((event.clientY - rect.top - 20) / 240)
      node.style.setProperty('--look', `translate(${dx}px,${dy}px) rotate(${dx * 4}deg)`)
    }
    window.addEventListener('pointermove', follow)
    return () => window.removeEventListener('pointermove', follow)
  }, [])

  return (
    <div className="composer-art" aria-hidden="true">
      <div className="presents"><Gift styleIndex={1}/><Gift styleIndex={0}/><Gift styleIndex={2}/></div>
      <div className="ravwolf">
        <Gift styleIndex={3}/>
        <svg ref={wolf} className="wolf" viewBox="0 0 34 34" shapeRendering="crispEdges">
          <g transform="translate(18 20)"><g className="tail">{tail}</g></g>
          <g transform="translate(0 20)">{body}</g>
          <g transform="translate(0 18)">{scarf}</g>
          <g className="wolf-head">
            <g className="ears">{ears}</g>
            <g transform="translate(0 7)">{face}</g>
            <g transform="translate(0 11)"><g className="eyes">{eyes}</g></g>
          </g>
        </svg>
      </div>
    </div>
  )
})
