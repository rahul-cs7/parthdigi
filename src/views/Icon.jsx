import React from 'react'
const paths = {
  pulse:'M2 12h5l3-8 4 16 3-8h5', workspace:'M3 4h18v16H3z M3 9h18 M9 9v11', book:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14',
  upload:'M12 16V3m-5 5 5-5 5 5 M4 15v5h16v-5', download:'M12 3v13m-5-5 5 5 5-5 M4 17v4h16v-4', scan:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5 M8 12h8',
  split:'M3 4h18v16H3z M12 4v16', overlay:'M3 7h14v13H3z M7 7V3h14v13h-4', sliders:'M3 6h7m4 0h7 M3 12h12m4 0h2 M3 18h3m4 0h11 M10 3v6m5 0v6M6 15v6',
  chart:'M3 3v17h18 M6 15l4-5 3 3 6-7', photo:'M3 4h18v16H3z M4 17l5-6 4 4 3-3 5 6', spark:'m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z', cap:'m2 9 10-5 10 5-10 5z M6 12v4q6 5 12 0v-4', layers:'m3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5'
}
export function Icon({name,size=18}) {return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>}
