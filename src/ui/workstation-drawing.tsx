const skyline = [
  [13,292,60,117],[77,260,45,149],[129,306,64,103],[199,216,77,193],
  [283,160,75,249],[370,267,49,142],[428,225,74,184],[512,296,49,113],
  [565,183,65,226],[636,233,51,176],[696,272,41,137],[746,146,69,263],
  [823,237,58,172],[888,198,36,211]
]
const network = [[24,35],[89,26],[141,53],[60,87],[120,105],[158,91],[36,126]]
const ridge = 'M39 107c-29-42 36-85 72-50 17 17 16 49 1 69M48 111c-29-37 27-78 56-48 17 17 13 45 0 58M57 113c-22-30 19-67 41-43 12 13 11 33-3 48M66 112c-17-22 13-52 28-36 9 10 7 25-5 37M75 108c-10-15 7-35 16-26 7 7 1 18-5 24'
const trace = 'M6 88l23-16 14 8 20-35 17 9 22-19 21 17 29-34 18 8 24-12'
const bitexco = 'M-5 346C-6 305 3 234 10 171C15 119 19 66 26 21Q29 8 36 4L48 12C57 41 66 84 74 128L89 128C94 144 93 166 90 194C84 247 81 295 81 346Z'
const rainLayers = [
  {count:12,length:13,angle:7,opacity:.21,speed:'2.1s'},
  {count:7,length:22,angle:10,opacity:.29,speed:'1.5s'}
]
const rainTileHeight = 460
const rainStreaks = rainLayers.map(({count,length},layer)=>
  Array.from({length:count},(_,i)=>({
    x:105+((i*137+i*i*17+layer*61)%1015),
    y:(i*93+i*i*13+layer*49)%rainTileHeight,
    length:length+(i*7)%19,
    opacity:.38+(i%5)*.14
  }))
)

export function WorkstationDrawing() {
  return <svg className="workstation-drawing" viewBox="0 0 940 820" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="room-sky" x2="0" y2="1"><stop stopColor="#102a43"/><stop offset="1" stopColor="#203e50"/></linearGradient>
      <linearGradient id="room-desk" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#152b39"/><stop offset=".56" stopColor="#293137"/><stop offset="1" stopColor="#6c4c32"/></linearGradient>
      <linearGradient id="room-screen" x2="0" y2="1"><stop stopColor="#112f41"/><stop offset="1" stopColor="#081d2b"/></linearGradient>
      <linearGradient id="room-lamp" x2="0" y2="1"><stop stopColor="#8f6c40"/><stop offset=".6" stopColor="#513e30"/><stop offset="1" stopColor="#b48950"/></linearGradient>
      <linearGradient id="room-scan-glow" x2="0" y2="1"><stop stopColor="#65dffa" stopOpacity="0"/><stop offset=".43" stopColor="#65dffa" stopOpacity=".18"/><stop offset=".5" stopColor="#c0ffff" stopOpacity=".76"/><stop offset=".57" stopColor="#65dffa" stopOpacity=".18"/><stop offset="1" stopColor="#65dffa" stopOpacity="0"/></linearGradient>
      <linearGradient id="bitexco-glass"><stop stopColor="#183745"/><stop offset=".58" stopColor="#396778"/><stop offset="1" stopColor="#254250"/></linearGradient>
      <clipPath id="bitexco-outline"><path d={bitexco}/></clipPath>
      <radialGradient id="room-amber"><stop stopColor="#ffc57b" stopOpacity=".42"/><stop offset="1" stopColor="#ffc57b" stopOpacity="0"/></radialGradient>
      <linearGradient id="room-lamp-beam" gradientUnits="userSpaceOnUse" x1="842" y1="287" x2="550" y2="711"><stop stopColor="#ffd8a0" stopOpacity=".49"/><stop offset=".48" stopColor="#ffc781" stopOpacity=".19"/><stop offset="1" stopColor="#ffc781" stopOpacity="0"/></linearGradient>
      <filter id="room-beam-soft" x="-.15" y="-.15" width="1.3" height="1.3"><feGaussianBlur stdDeviation="11"/></filter>
      <radialGradient id="room-blue"><stop stopColor="#43bedc" stopOpacity=".22"/><stop offset="1" stopColor="#43bedc" stopOpacity="0"/></radialGradient>
      <pattern id="room-grid" patternUnits="userSpaceOnUse" width="18" height="18"><path d="M18 0H0v18" fill="none" stroke="#539db0" strokeOpacity=".2"/></pattern>
      <pattern id="room-keyboard" patternUnits="userSpaceOnUse" width="18" height="12"><rect width="13" height="8" rx="2" x="2" y="2" fill="#54636a"/></pattern>
      <clipPath id="room-window"><path d="M115 16h825v431H115z"/></clipPath>
      <linearGradient id="room-rain-streak" x1="0%" x2="0%" y1="0%" y2="100%">
        <stop stopColor="#b7ddec" stopOpacity="0"/>
        <stop offset=".67" stopColor="#b7ddec" stopOpacity=".45"/>
        <stop offset="1" stopColor="#d4ecf5"/>
      </linearGradient>
    </defs>
    <rect width="940" height="820" fill="#111b25"/>
    <g clipPath="url(#room-window)">
      <rect x="115" y="16" width="825" height="431" fill="url(#room-sky)"/>
      <path d="M115 392q188-31 378-13t447 5v63H115" fill="#162c37"/>
      {skyline.map(([x,y,w,h],i)=><g key={x} transform={'translate('+x+' '+y+')'}>
        <path d={'M0 0h'+w+'v'+h+'H0z'} fill={i%2 ? '#192c3b':'#142637'} stroke="#344d5d"/>
        {Array.from({length:Math.floor(h/14)},(_,row)=>Array.from({length:Math.floor(w/13)},(_,col)=>
          (row*3+col*7+i)%5!==0 && <rect key={row+'/'+col} x={6+col*13} y={9+row*14} width="4" height="2.4"
            fill={(row+col+i)%4===0?'#eac98d':'#82bccb'} opacity={.24+((row*7+col+i)%5)*.105}/>
        ))}
      </g>)}
      <g transform="translate(457 63)">
        <path d={bitexco} fill="url(#bitexco-glass)" stroke="#6e9aa9"/>
        <g clipPath="url(#bitexco-outline)" fill="none" stroke="#86bcc7" strokeOpacity=".5">
          <path d="M29 0h12l8 76 11 92-9 138-33 31z" fill="#72a5ad" fillOpacity=".22" stroke="none"/>
          <path d="M46 0l58 125v231H75L63 159z" fill="#0d283b" fillOpacity=".48" stroke="none"/>
          {Array.from({length:34},(_,i)=><path key={i} transform={'translate(0 '+(16+i*10)+')'} d="M-6 2q56 6 109-4"/>)}
          <path d="M11 347C22 184 23 81 37 4M31 347C35 203 41 102 43 9M54 347C59 238 56 103 46 11M73 347C64 268 71 189 71 114" strokeOpacity=".35"/>
        </g>
        <path d="M54 126c18-4 52-3 78-3q12 0 20 4-10 13-40 14l-52-3z" fill="#263d4b" stroke="#7999a1"/>
        <path d="M56 127q62-6 95 0-13 5-39 6H59z" fill="#8ba9a8"/>
        <path d="M65 129h69" stroke="#e9bf80" strokeOpacity=".75"/>
      </g>
      {rainLayers.map(({angle,opacity,speed},layer)=><g key={layer} opacity={opacity} transform={`skewX(${-angle})`}>
        <g className="room-rain-sheet" style={{animationDuration:speed}}>
          {[-rainTileHeight,0].map(offset=><g key={offset} transform={`translate(0 ${offset})`}>
            {rainStreaks[layer].map((drop,i)=><rect key={i} x={drop.x} y={drop.y} width={.55+layer*.28} height={drop.length}
              rx=".35" fill="url(#room-rain-streak)" opacity={drop.opacity}/>)}
          </g>)}
        </g>
      </g>)}
      <g fill="#aacfdf">
        {Array.from({length:12},(_,i)=><ellipse key={i} cx={129+(i*157+i*i*11)%794} cy={29+(i*67+i*i*9)%402}
          rx={.6+(i%3)*.3} ry={.9+(i%3)*.35} opacity={.12+(i%4)*.035}/>)}
        {Array.from({length:4},(_,i)=><g key={i} transform={`translate(${147+(i*151+i*i*8)%776} ${33+(i*113)%350})`}>
          <g className="room-glass-drop" style={{animationDelay:`${-i*.87}s`,animationDuration:`${4.1+(i%5)*.63}s`}}>
            <path d="M1-27Q-1-16 0 0" fill="none" stroke="#aacfdf" strokeWidth=".7" opacity=".45"/>
            <ellipse rx="1.15" ry="2.3"/>
          </g>
        </g>)}
      </g>
      <path d="M114 406h826" stroke="#839b9e" strokeOpacity=".58"/>
      {Array.from({length:31},(_,i)=><g key={i}><circle cx={118+i*28} cy={397+i%3*3} r={i%3===0?2.2:1.4} fill="#edb779" opacity=".8"/><path d={'M'+(118+i*28)+' 412l-6 '+(8+i%4*4)} stroke="#edb779" opacity=".25"/></g>)}
    </g>
    <path d="M112 0v454m205-454v443M555 0v445M789 0v449M938 0v451M105 448h835" stroke="#0a1620" strokeWidth="13"/>
    <path d="M120 0v444m204-444v436M562 0v437M797 0v442M113 443h827" stroke="#466472" strokeOpacity=".44" strokeWidth="2"/>
    <path d="M89 584l566-37 285 92v181H25l-25-88z" fill="url(#room-desk)" stroke="#51616a" strokeWidth="2"/>
    <path d="M0 733l940 13v74H25z" fill="#101923" opacity=".67"/>
    <g fill="none" stroke="#b0a486" opacity=".12"><path d="M90 651l743-33M17 719l887-26M114 678l807-22M329 742l609 13M45 765l836 22"/></g>
    <ellipse cx="491" cy="591" rx="421" ry="119" fill="url(#room-blue)"/>
    <ellipse cx="685" cy="687" rx="286" ry="118" transform="rotate(-21 685 687)" fill="url(#room-amber)" className="room-lamp-light"/>
    <path d="M824 278l42 16-136 454-293-68z" fill="url(#room-lamp-beam)" filter="url(#room-beam-soft)" className="room-lamp-light"/>
    <g transform="translate(162 370) skewY(2)">
      <path d="M89 154h35v54H89z M64 207h82l18 8H49z" fill="#10202b" stroke="#415562"/>
      <rect width="216" height="159" rx="9" fill="#263b48" stroke="#607785"/>
      <rect x="8" y="8" width="200" height="141" rx="4" fill="url(#room-screen)"/>
      <rect x="8" y="8" width="200" height="141" fill="url(#room-grid)"/>
      <text x="19" y="31" className="room-screen-label">SYSTEM LOG_</text>
      <path d={trace} transform="translate(10 34)" fill="none" stroke="#77dbed" strokeWidth="2.5" className="room-wave" pathLength="1"/>
      <path d="M22 134h170" stroke="#427281" strokeDasharray="8 4"/>
      <rect x="10" y="11" width="195" height="15" fill="url(#room-scan-glow)" className="room-scan"/>
    </g>
    <g transform="translate(389 351)">
      <path d="M94 177h39v51H94z M70 227h89l18 10H53z" fill="#10202b" stroke="#415562"/>
      <rect width="229" height="181" rx="9" fill="#293d49" stroke="#63818d"/>
      <rect x="8" y="8" width="213" height="163" rx="5" fill="url(#room-screen)"/>
      <rect x="8" y="8" width="213" height="163" fill="url(#room-grid)"/>
      <text x="20" y="31" className="room-screen-label">IDENTITY SCAN</text>
      <path d={ridge} transform="translate(24 -12) scale(1.25)" fill="none" stroke="#62cbdf" strokeWidth="1.9"/>
      <path d="M51 60V48h13m112 0h13v12M51 130v12h13m125-12v12h-13" stroke="#89e1eb" strokeWidth="2" fill="none"/>
      <rect x="11" y="12" width="207" height="15" fill="url(#room-scan-glow)" className="room-scan room-scan-mid"/>
    </g>
    <g transform="translate(633 369) skewY(-3)">
      <path d="M91 150h37v63H91z M66 212h86l20 8H48z" fill="#10202b" stroke="#415562"/>
      <rect width="226" height="158" rx="9" fill="#2c414a" stroke="#68818a"/>
      <rect x="8" y="8" width="210" height="140" rx="4" fill="url(#room-screen)"/>
      <rect x="8" y="8" width="210" height="140" fill="url(#room-grid)"/>
      <text x="20" y="29" className="room-screen-label">CASE DATABASE</text>
      <g transform="translate(17 20)" stroke="#63cbe5" fill="none" strokeOpacity=".74">
        <path d="M24 35l36 52 29-61 52 27-21 52-60-18-24 39m84-21 38-14-17-38"/>
        {network.map(([x,y],i)=><circle key={x} cx={x} cy={y} r={i===3?10:5} fill="#288395" className="room-node" style={{animationDelay:-i*.39+'s'}}/>)}
      </g>
      <rect x="11" y="12" width="205" height="15" fill="url(#room-scan-glow)" className="room-scan room-scan-side"/>
    </g>
    <g transform="translate(318 594) skewX(-21) rotate(3)"><rect width="250" height="62" rx="7" fill="#14242e" stroke="#66747c"/><rect x="9" y="5" width="229" height="48" rx="4" fill="url(#room-keyboard)"/><rect x="78" y="44" width="88" height="8" rx="2" fill="#697c85"/></g>
    <g transform="translate(586 633) rotate(18)"><rect width="33" height="48" rx="15" fill="#243642" stroke="#687271"/><path d="M17 5v15" stroke="#9cb2b4"/></g>
    <g transform="translate(148 575) rotate(-9)"><path d="M11 4h53l16 64H0z" fill="#142430" stroke="#546974"/><rect x="17" y="16" width="38" height="11" rx="2" fill="#65817f"/><path d="M16 36h43m-46 8h49m-51 8h54" stroke="#667981" strokeDasharray="5 4"/><path d="M4 1Q-7 3-6 18l-2 27q0 8 9 7l7-11L11 8z" fill="#263d49" stroke="#6a818e"/></g>
    <g transform="translate(692 618) rotate(9)"><path d="M8 0h98l8 11h89v41H4z" fill="#7d6548" stroke="#bea677"/><path d="M3 8h98l8 11h89v41H0z" fill="#c5a974" stroke="#e5ca91"/><path d="M10 17h93l9 10h78v38H7z" fill="#ddc193" stroke="#eee0b4"/><path d="M25 37h81m-81 7h117m-117 7h61" stroke="#8d765b" strokeOpacity=".68"/><rect x="154" y="35" width="21" height="12" fill="#a78861"/></g>
    <g transform="translate(578 714) rotate(-10)"><rect width="138" height="55" rx="5" fill="#3f3325" stroke="#9c8159"/><path d="M7 0v55m9-6h116" stroke="#ae9870"/><path d="M30 16h70" stroke="#d6b574" strokeWidth="3"/></g>
    <g transform="translate(671 596)"><ellipse cx="26" cy="40" rx="33" ry="9" fill="#1d2326" opacity=".7"/><path d="M39 13q23-5 17 10-4 7-17 6m-28-22 6 29q10 8 22 0l5-29" fill="#463b34" stroke="#ae8c64" strokeWidth="2"/><ellipse cx="27" cy="7" rx="17" ry="6" fill="#2c2625" stroke="#a38561"/></g>
    <g transform="translate(481 728) rotate(10)">
      <path d="M0 0h123v60H0z" fill="#927a60" stroke="#a58e70"/>
      <path d="M6 -5h108l14 12v45H6z" fill="#e7dbb8" stroke="#b4a17f"/>
      <path d="M114-5V8h14M17 10h60m-60 8h94m-94 8h80m-80 8h92m-92 8h52" fill="none" stroke="#93815e"/>
      <path d="M17-7h28v9H17z" fill="#505759" stroke="#bbb5a1"/>
    </g>
    <g transform="translate(768 713) rotate(-10)">
      <path d="M3 13h115v55H3z" fill="#665645"/>
      <path d="M0 7h115v55H0zM8 0h116v55H8z" fill="#c4ac80" stroke="#d8c29a"/>
      <path d="M21 12h55m-55 9h85m-85 8h74m-74 8h62" stroke="#8a7354"/>
      <rect x="98" y="33" width="11" height="11" rx="1" fill="#a38660"/>
    </g>
    <g transform="translate(270 688) rotate(-13)">
      <path d="M2 12h93l12 9h61v47H0z" fill="#4d5553" stroke="#75847a"/>
      <path d="M5 8h75l13 8h77v45H3z" fill="#88765c" stroke="#b7a37b"/>
      <path d="M8 0h61l14 10h84v45H6z" fill="#b39c73" stroke="#d6bd89"/>
      <path d="M17 18h143v33H17z" fill="#c9b892"/>
      <path d="M28 27h97m-97 7h71m-71 7h90" stroke="#927d60"/>
      <rect x="18" y="14" width="31" height="10" rx="1" fill="#726e55"/>
    </g>
    <g transform="translate(408 670) rotate(8)">
      <path d="M4 8h83v44H4z" fill="#89775c"/>
      <path d="M0 5h83v42H0z" fill="#a49270" stroke="#c8b694"/>
      <path d="M6 0h79v40H6z" fill="#ded1ab" stroke="#ada082"/>
      <path d="M15 10h53m-53 6h60m-60 6h41m-41 6h51" stroke="#887b5f"/>
      <rect x="64" y="-2" width="12" height="7" rx="2" fill="#535e5b"/>
    </g>
    <g transform="translate(818 225)">
      <ellipse cx="65" cy="432" rx="51" ry="12" fill="#151c22" opacity=".55"/>
      <path d="M23 420h86v9q-40 17-86 0z" fill="#40362c" stroke="#8e7350"/>
      <ellipse cx="66" cy="419" rx="43" ry="10" fill="#786043" stroke="#b69665"/>
      <path d="M65 417L91 119 33 13M72 419L98 119 37 10" fill="none" stroke="#231f1b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M65 417L91 119 33 13M72 419L98 119 37 10" fill="none" stroke="#b29262" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="94" cy="119" r="8" fill="#4c4237" stroke="#b29262" strokeWidth="2"/>
      <circle cx="69" cy="415" r="7" fill="#4c4237" stroke="#b29262" strokeWidth="2"/>
      <path d="M27 3l13 1 2 14-17 2z" fill="#554736" stroke="#a88b63"/>
      <path d="M-34 62q10-49 47-55 30-5 48 29l7 24z" fill="url(#room-lamp)" stroke="#a88b63" strokeWidth="2"/>
      <ellipse cx="17" cy="60" rx="51" ry="12" fill="#e8b976"/>
      <ellipse cx="17" cy="58" rx="29" ry="6" fill="#ffe0a3" className="room-lamp-light"/>
    </g>
    <path d="M40 820c-21-38-17-87 28-108 57-26 120-11 152 43l29 65z" fill="#0e1720" stroke="#3b4247" strokeWidth="3"/>
  </svg>
}
