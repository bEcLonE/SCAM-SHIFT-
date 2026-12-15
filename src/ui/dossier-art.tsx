import { Icon, caseSymbols } from './presentation'

export function DossierArt({index}:{index:number}) {
  const artwork = [
    <g key="tuition" transform="rotate(-8 100 63)">
      <rect x="46" y="19" width="68" height="85" rx="3" fill="#a59269" stroke="currentColor"/>
      <path d="M57 33h45M57 43h30m-30 8h45m-45 8h38m-38 31h43" className="dossier-line"/>
      <rect x="92" y="56" width="72" height="47" rx="4" fill="#263d4b" stroke="currentColor"/>
      <path d="M94 60l34 24 34-24m-68 40 22-21m46 21-23-21" className="dossier-line"/>
    </g>,
    <g key="job">
      <rect x="48" y="20" width="134" height="73" rx="5" fill="#2d483f" stroke="currentColor"/>
      <path d="M55 28h119v58H55zM38 93h153l11 12H26z" fill="#192e2f" stroke="currentColor"/>
      <g transform="rotate(-14 70 69)"><rect x="34" y="36" width="66" height="72" rx="3" fill="#b4ae85" stroke="currentColor"/>
        <path d="M46 51h39M46 61h39m-39 9h29m-29 10h38" className="dossier-line"/><path d="M70 96l17-10" stroke="#233934" strokeWidth="2"/></g>
    </g>,
    <g key="identity" transform="rotate(-7 106 62)">
      <rect x="44" y="27" width="129" height="70" rx="7" fill="#284759" stroke="currentColor"/>
      <rect x="52" y="36" width="42" height="51" rx="4" fill="#193342"/>
      <circle cx="73" cy="54" r="9" fill="currentColor" opacity=".65"/>
      <path d="M59 79v-5c0-13 28-13 28 0v5z" fill="currentColor" opacity=".65"/>
      <path d="M106 44h53m-53 11h35m-35 10h48m-48 12h30" className="dossier-line"/>
      <path d="M145 87h16" stroke="currentColor" strokeDasharray="2 2"/>
    </g>,
    <g key="stranger">
      <g transform="rotate(-13 100 64)"><rect x="70" y="13" width="59" height="100" rx="8" fill="#30344d" stroke="currentColor"/>
        <rect x="76" y="25" width="47" height="71" rx="4" fill="#23283d"/><path d="M92 19h15" className="dossier-line"/>
        <circle cx="99" cy="52" r="11" fill="#8b8fb2"/><path d="M83 77v-4c0-16 33-16 33 0v4z" fill="#8b8fb2"/></g>
      <path d="M133 31h42q6 0 6 6v18q0 6-6 6h-28l-11 8v-8h-3q-6 0-6-6V37q0-6 6-6z" fill="#535775" stroke="currentColor"/>
      <path d="M138 44h31m-31 7h22" className="dossier-line"/>
    </g>,
    <g key="viral" transform="rotate(-6 112 62)">
      <rect x="42" y="21" width="132" height="85" rx="6" fill="#4b3445" stroke="currentColor"/>
      <circle cx="55" cy="32" r="3" fill="currentColor"/><path d="M65 32h53" className="dossier-line"/>
      <rect x="52" y="43" width="70" height="48" rx="3" fill="#263749"/>
      <path d="M53 81l22-23 14 13 15-19 17 18v20H53z" fill="#637783"/>
      <path d="M132 50h32m-32 12h27m-27 12h32m-32 12h19" className="dossier-line"/>
    </g>
  ]
  return <div className="dossier-art">
    <svg viewBox="0 0 220 120" aria-hidden="true">
      <path d="M13 24V13h12m170 0h12v11M195 107h12V96" className="dossier-line"/>
      {artwork[index]}
    </svg>
    <Icon name={caseSymbols[index]} className="dossier-symbol"/>
  </div>
}
