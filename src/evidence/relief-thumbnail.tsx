const labels = ['Đường đèo bị sạt lở','Nhà dân ngập nước','Người dân vận chuyển hàng cứu trợ','Khung hình phỏng vấn']

export function ReliefThumbnail({scene}:{scene:number}) {
  return <svg viewBox="0 0 240 135" role="img" aria-label={labels[scene]}>
    <path fill="#c6d7db" d="M0 0h240v135H0z"/>
    {scene===0 && <>
      <path fill="#7a9695" d="M0 52 45 24 75 42 119 26 154 46 196 16 240 32V135H0Z"/>
      <path fill="#42664e" d="M0 50Q38 19 81 47T156 47Q203 42 240 70v65H0Z"/>
      <path fill="#63724b" d="M240 81Q188 49 140 81L87 135h153Z"/>
      <path fill="#8b8a7e" d="M0 46Q54 33 92 57q26 18 55 78H0Z"/>
      <path fill="none" stroke="#ead69b" strokeWidth="3" d="M12 43q69-10 93 29l30 63"/>
      <path fill="#513b2c" d="m0 86 37-15 4-13 16 5 10 13 13-8 14 20-11 9 18 13-17 25H61l10-25-18-20-15 7L0 112Z"/>
      <path fill="#b49b75" d="m0 98 37-17 10-16 9 7-12 10-13 18L0 108Zm70 12 10-13 10 12-14 26H66Z"/>
      <path fill="none" stroke="#dce5df" strokeWidth="4" d="M97 56q35 22 71 79"/>
      <path stroke="#adb9ad" strokeWidth="2" d="m112 65-2 12m22 8-2 13m22 11-3 16"/>
    </>}
    {scene===1 && <>
      <path fill="#506647" d="M0 55q17-38 41-19 16-24 37 2 26-33 54-3 25-21 48 4 29-20 60 7v49H0Z"/>
      <path fill="#ae894c" d="M0 73h240v62H0Z"/>
      <path fill="#b6ae97" d="M0 43 35 27l35 22v45H0Zm147 4 45-18 34 19v62h-79Z"/>
      <path fill="#6b7069" d="M0 45 35 22l40 27-6 4-34-23L0 54Zm142 2 50-23 43 24-8 6-35-17-45 16Z"/>
      <path fill="#85775f" d="M76 64h67v42H76Z"/>
      <path fill="#bbb8aa" d="m65 69 17-17 56 2 17 21Z"/>
      <path stroke="#676f60" strokeWidth="2" d="m85 54-15 16m25-16-12 17m23-17-8 18m19-17-4 18m15-18 3 18m6-18 10 18"/>
      <path fill="#405148" d="M12 54h10v16H12Zm35 0h10v16H47Zm52 24h14v24H99Zm83-23h13v20h-13Z"/>
      <path fill="none" stroke="#637848" strokeWidth="4" d="M39 130 28 88m10 20Q17 85 8 94m27 15q1-24 22-32m157 55 4-33m-3 13q-15-20-29-18m31 17q12-25 23-20"/>
    </>}
    {scene===2 && <>
      <path fill="#8e8b7c" d="M0 13h240v80H0Z"/>
      <path fill="#464e49" d="M3 29h52v60H3Zm130-15h83v75h-83Z"/>
      <path stroke="#777b6f" strokeWidth="2" d="M136 27h76m-76 9h76m-76 9h76m-76 9h76m-76 9h76m-76 9h76"/>
      <path fill="#a28a63" d="M0 87h240v48H0Z"/>
      {[33,95,122,207].map((x,i)=><g key={x} transform={`translate(${x} ${i===2?41:52})`}>
        <circle cy="4" r="6" fill="#b78262"/><path fill={i===1||i===2?'#db7839':'#dfd9c7'} d="M-13 41q0-30 13-30t13 30Z"/>
        <path stroke="#b78262" strokeWidth="5" strokeLinecap="round" d="M-8 22-15 39m23-17 15 16"/>
        {(i===1||i===2) && <><path fill="#e5c895" d="M-13 1 0-12 13 1Z"/><path stroke="#46392c" strokeWidth="2" d="M-10 31h20m-18 6h16"/></>}
      </g>)}
      <path fill="#416479" d="M59 109h150v9q-4 5-12 5H70q-10 0-11-5Z"/>
      <path fill="#ba8e5f" d="m50 99 165 1-5 15-153-5Z"/>
      {[66,89,110,134,158,179].map((x,i)=><rect key={x} x={x} y={80+i%3*4} width="23" height={19-i%3*4} fill={['#69a4ab','#ba5140','#e3b76b'][i%3]} stroke="#6c5945"/>)}
    </>}
    {scene===3 && <>
      <path fill="#83975d" d="M0 68q68-13 132-3t108 0v70H0Z"/>
      <path fill="#c9bc9e" d="m130 70 110 10v55h-64Z"/>
      <path fill="#985164" d="M40 135q3-40 43-49l44 1q35 13 43 48Z"/>
      <path fill="#b39162" stroke="#775b41" strokeWidth="2" d="M44 58q-5-27 41-37 48-9 77 18 25 27-15 43-39 16-77 3-20-6-26-27Z"/>
      <path fill="#d0af78" d="m53 48 42-37 59 28q-47-14-101 9Z"/>
      <path fill="#c99473" d="M83 49q7-19 31-14 18 4 17 24-2 24-20 31L99 95 92 83q-12-12-9-34Z"/>
      <path fill="none" stroke="#73513e" strokeLinecap="round" d="M91 57l8-1m13 0 8 1m-20 17q7 3 13 0"/>
      <path stroke="#e4cfab" d="m66 60 24 18m56-21-20 22"/>
      <path fill="#465969" d="m84 135 8-24 13 4-5 20Z"/>
      <circle cx="120" cy="67" r="19" fill="#14222ede"/>
      <path fill="#fff" d="m115 57 14 10-14 10Z"/>
    </>}
    {scene>0 && scene<3 && <path fill="none" stroke="#ecdaa9" strokeOpacity=".65" strokeWidth="1.5" d="M5 116q15 4 30 0m44 11q17-3 36 0m24-8q14 4 32 0m37 9 27-2"/>}
  </svg>
}
