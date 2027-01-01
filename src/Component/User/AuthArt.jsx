import React from 'react'
import './authArt.css'

const STARS = [[60, 60], [150, 130], [235, 48], [300, 150], [372, 72], [455, 40], [540, 128], [90, 230], [505, 250], [210, 215]]
const LETTERS = [['T', '#A3281C'], ['O', '#3D6890'], ['Y', '#D9A73E']]

// The picture beside the sign-in forms: a bedtime playroom that moves. It shows no stock, so it never goes out of date.
export default function AuthArt() {
  return (
    <aside className="tn-recovery__visual tn-playtime">
      <svg viewBox="0 0 600 700" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A wooden toy train, a rocking horse and a hot-air balloon under the moon">
        <defs>
          <linearGradient id="tn-dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF8E8" /><stop offset=".65" stopColor="#FDF3E0" /><stop offset=".9" stopColor="#F8E6C2" />
          </linearGradient>
        </defs>
        <rect width="600" height="700" fill="url(#tn-dusk)" />
        {STARS.map(([x, y], i) => <path key={i} className="pt-star" style={{ animationDelay: `${-i * 0.45}s` }} d={`M${x} ${y - 9}l2.4 6.6 6.6 2.4-6.6 2.4-2.4 6.6-2.4-6.6-6.6-2.4 6.6-2.4z`} fill="#D9A73E" />)}
        <path className="pt-moon" d="M116 78a46 46 0 1 0 44 66 38 38 0 0 1-44-66z" fill="#E8BE62" />

        <g className="pt-cloud" fill="#FFFFFF" stroke="#E3C58E" strokeWidth="2">
          <path d="M40 330c0-20 24-28 38-16 6-30 56-32 64 0 22-8 38 6 36 16z" />
        </g>
        <g className="pt-cloud pt-cloud2" fill="#FFFFFF" stroke="#E3C58E" strokeWidth="2">
          <path d="M390 190c0-16 20-22 31-12 5-24 45-26 52 0 18-6 30 4 29 12z" />
        </g>

        <g className="pt-balloon-place">
        <g className="pt-balloon">
          <path d="M390 210c0-56 36-92 78-92s78 36 78 92c0 46-42 76-62 96h-32c-20-20-62-50-62-96z" fill="#A3281C" />
          <path d="M468 118c-26 14-40 52-40 92 0 40 16 74 24 96h32c8-22 24-56 24-96 0-40-14-78-40-92z" fill="#FFF1D2" />
          <path d="M468 118c-9 20-13 54-13 92 0 40 5 74 7 96h12c2-22 7-56 7-96 0-38-4-72-13-92z" fill="#D9A73E" />
          <path d="M452 306l6 30M484 306l-6 30" stroke="#4A2312" strokeWidth="2.5" />
          <rect x="450" y="334" width="36" height="28" rx="6" fill="#B5813F" />
        </g>
        </g>

        <path d="M0 470c90-70 190-60 280-8 100-62 220-66 320-12v250H0z" fill="#E6EFD3" />
        <path d="M0 530c130-46 250-20 340 10 90-32 180-36 260-8v168H0z" fill="#DCE8C2" />

        <g transform="translate(88 458)">
          <g className="pt-rock">
            <path d="M4 82q66 34 132 0" fill="none" stroke="#8A4B24" strokeWidth="9" strokeLinecap="round" />
            <path d="M36 90l10-34M104 90l-10-34" stroke="#C98A4B" strokeWidth="10" strokeLinecap="round" />
            <path d="M30 46q0-14 18-14h48q8 0 10 10v16q-2 8-12 8H44q-14 0-14-20z" fill="#E0A763" />
            <path d="M88 42l10-34q4-12 18-8l20 12q8 6 2 14-6 6-16 0l-8-4-6 28z" fill="#E0A763" />
            <path d="M98 6Q82 14 80 42l12 2z" fill="#4A2312" />
            <path d="M32 40Q10 40 8 66q14-14 26-14z" fill="#4A2312" />
            <circle cx="118" cy="12" r="3" fill="#4A2312" />
            <rect x="52" y="30" width="34" height="14" rx="6" fill="#A3281C" />
          </g>
        </g>

        <rect y="606" width="600" height="94" fill="#DCE8C2" />
        <path d="M0 606h600" stroke="#B5813F" strokeWidth="5" strokeDasharray="14 8" />
        <g className="pt-train">
          {LETTERS.map(([letter, colour], i) => (
            <g key={letter} transform={`translate(${i * 66} 0)`}>
              <rect x="0" y="546" width="50" height="46" rx="8" fill={colour} stroke="#FFF1D2" strokeWidth="3" />
              <text x="25" y="580" textAnchor="middle" fill="#FFF8E8" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="30">{letter}</text>
              <path d="M50 578h16" stroke="#4A2312" strokeWidth="5" />
              <circle cx="12" cy="596" r="9" fill="#E0A763" stroke="#4A2312" strokeWidth="4" />
              <circle cx="38" cy="596" r="9" fill="#E0A763" stroke="#4A2312" strokeWidth="4" />
            </g>
          ))}
          <g transform="translate(198 0)">
            <rect x="0" y="526" width="42" height="66" rx="7" fill="#A3281C" />
            <rect x="9" y="536" width="24" height="20" rx="4" fill="#CFE2F0" />
            <rect x="38" y="556" width="66" height="36" rx="12" fill="#3D6890" />
            <rect x="76" y="532" width="17" height="28" fill="#4A2312" />
            <rect x="71" y="524" width="27" height="10" rx="3" fill="#D9A73E" />
            <circle cx="104" cy="574" r="9" fill="#D9A73E" />
            <circle cx="22" cy="594" r="12" fill="#E0A763" stroke="#4A2312" strokeWidth="4" />
            <circle cx="62" cy="596" r="9" fill="#E0A763" stroke="#4A2312" strokeWidth="4" />
            <circle cx="90" cy="596" r="9" fill="#E0A763" stroke="#4A2312" strokeWidth="4" />
            {[0, 1, 2].map(i => <circle key={i} className="pt-puff" style={{ animationDelay: `${-i * 0.9}s` }} cx="84" cy="508" r="11" fill="#FFF8E8" />)}
          </g>
        </g>
      </svg>
      <p>Soft friends with stories to tell.</p>
    </aside>
  )
}
