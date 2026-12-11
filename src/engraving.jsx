import React from 'react';

const gold = '#d6b475';
const warm = '#e7ce98';
const ink = '#14282e';

function engravedWater(row, flow) {
  const y = 480 + row * 14;
  return `M${-135 + flow} ${y}q35 -9 71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0t71 0`;
}

function MillBuilding({time}) {
  const windowOpacity = 0.70 + 0.3 * Math.sin(time * 5)**2;
  return <g>
    <path d="M286 439V292L423 192 585 287V446L468 460Z" fill="#c4a776" stroke={ink} strokeWidth="7"/>
    <path d="M288 297 423 203 472 282 474 456 286 438Z" fill="#9c8361" stroke={ink} strokeWidth="5"/>
    <path d="M260 303 422 174 603 290 472 299 421 222 294 315Z" fill="#2c3636" stroke={warm} strokeWidth="4"/>
    <path d="M284 303 425 193 577 289 M313 286 434 208 558 289 M352 270 447 224 531 292 M389 255 461 245 507 292"
      fill="none" stroke={gold} strokeWidth="2" opacity=".65"/>
    <path d="M477 302h106v142l-109 15zM298 320l164-29v145l-164-17z" fill="url(#wood-hatch)" opacity=".82"/>
    <path d="M311 348l145-27m-145 52 145-20m-145 46 145-10m41-62 77-9m-77 30 77-7m-77 30 77-4"
      stroke={ink} strokeWidth="2" fill="none" opacity=".56"/>
    <path d="M363 438v-55q23-35 47-5v65z" fill="#202d30" stroke="#433e36" strokeWidth="4"/>
    <path d="M369 401l31-3m-16-29v67" stroke={gold} strokeWidth="2" opacity=".55"/>
    <path d="M516 336v-37q20-24 41-4v37z" fill="#50371e" stroke={ink} strokeWidth="5"/>
    <path d="M521 330v-29q16-19 31-5v31z" fill="#ffd47d" opacity={windowOpacity}/>
    <path d="M535 290v43m-15-16 34-5" stroke="#784927" strokeWidth="2"/>
    <g transform={`rotate(${time * 6} 583 427)`}>
      <circle cx="583" cy="427" r="68" fill="#293434" stroke={warm} strokeWidth="4"/>
      <circle cx="583" cy="427" r="55" fill="none" stroke={gold} strokeWidth="2"/>
      {Array.from({length: 8}, (_, index) => <path key={index}
        transform={`rotate(${45*index} 583 427)`} d="M583 426v-53m-10-12h20"
        fill="none" stroke={gold} strokeWidth="4"/>)}
      <circle cx="583" cy="427" r="11" fill={gold}/>
    </g>
  </g>;
}

function Reeds({x, y, flip = 1}) {
  return <g transform={`translate(${x} ${y}) scale(${flip} 1)`} stroke="#111d21" fill="none">
    <path d="M-70 71Q-38 33-69-31M-32 71Q-52 31-24-41M-9 71Q12 34 0-26M12 71Q24 19 47-13M26 71Q53 55 78 12M58 71Q63 41 105 27"
      strokeWidth="5" strokeLinecap="round"/>
    <path d="M-62-16l-26-16m63 20 16-22M7-11l22-13m11 19 23-11m5 44 27-10"
      strokeWidth="6" strokeLinecap="round"/>
  </g>;
}

export function Engraving({id, x, y, width, height, time, flood = 0, close = false}) {
  const glow = 0.65 + 0.35 * Math.sin(time * 4.6) ** 2;
  const flow = (time * 24) % 71;
  const pan = close ? 0.14 : 0.025;
  const scale = 1 + pan * (1 - Math.exp(-time * 0.35));
  return <svg x={x} y={y} width={width} height={height} viewBox="0 0 860 580" preserveAspectRatio="xMidYMid slice" overflow="hidden">
    <defs>
      <radialGradient id={`${id}-sky`} cx=".66" cy=".38" r=".79">
        <stop stopColor="#57706b"/><stop offset="1" stopColor="#1a3037"/>
      </radialGradient>
      <radialGradient id={`${id}-lamp`}>
        <stop stopColor="#ffdc82" stopOpacity=".7"/><stop offset=".32" stopColor="#f2b754" stopOpacity=".28"/><stop offset="1" stopColor="#f2b754" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={`${id}-river`} x2=".2" y2="1">
        <stop stopColor="#516660"/><stop offset="1" stopColor="#172c37"/>
      </linearGradient>
      <linearGradient id={`${id}-shade`} x2="0" y2="1">
        <stop offset=".52" stopColor="#101d25" stopOpacity="0"/><stop offset="1" stopColor="#101d25" stopOpacity=".78"/>
      </linearGradient>
      <pattern id="wood-hatch" width="8" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M1 0v9m4-9v9" stroke={ink} strokeOpacity=".44" strokeWidth=".9"/>
      </pattern>
    </defs>
    <rect width="860" height="580" fill={`url(#${id}-sky)`}/>
    <g transform={`translate(${430*(1-scale)} ${310*(1-scale)}) scale(${scale})`}>
      {Array.from({length: 20}, (_, row) => <path key={row}
        d={`M-30 ${30+row*12}Q270 ${-30+row*14} 511 ${34+row*11}T910 ${26+row*11}`}
        fill="none" stroke={warm} strokeWidth="1.65" opacity={row % 3 ? .14 : .28}/>)}
      <circle cx="666" cy="137" r="63" fill="#d4ba85" opacity=".74"/>
      {[0,1,2,3,4,5].map(i => <path key={i} d={`M${605+i*i*1.9} ${164+i*6}h${122-i*i*3.7}`}
        stroke="#42605e" strokeWidth="3" opacity=".57"/>)}
      <path d="M-35 362Q76 247 146 278T277 260Q322 255 365 286L507 352Q660 235 732 261T895 235V470H-35Z" fill="#57716b" stroke="#24393c" strokeWidth="5"/>
      <path d="M-40 392q120-61 217-41t204 24q119 13 203-40t315-65v225H-40Z" fill="#324d4a" stroke="#203538" strokeWidth="4"/>
      {[0,1,2,3,4,5,6,7,8].map(i => <path key={i}
        d={`M-35 ${395+i*7}q133 -63 251 -28t247 11q110 -8 231 -64t201 -41`}
        fill="none" stroke={warm} strokeWidth="1.2" opacity=".28"/>)}
      <path d="M-30 454Q121 453 257 439L419 462Q486 462 569 441T890 453V600H-30Z"
        fill={`url(#${id}-river)`}/>
      <path d="M-20 494Q134 472 245 441L372 425 397 441Q286 480 203 505L109 562z"
        fill="#857454" stroke="#b39763" strokeWidth="3"/>
      <path d="M4 507q159-26 267-68m-249 80q138-33 194-47" fill="none" stroke="#242f2e" strokeWidth="3" opacity=".85"/>
      <MillBuilding time={time}/>
      <g opacity={glow}>
        <circle cx="539" cy="311" r="104" fill={`url(#${id}-lamp)`}/>
      </g>
      <path d={`M-30 ${492 - flood*66}q157-16 257-22t221 1q103 6 198-19t242 3v166H-30Z`}
        fill={`url(#${id}-river)`} opacity={.51 + flood*.37}/>
      {Array.from({length: 8}, (_, row) => <path key={row}
        d={engravedWater(row, flow)} transform={`translate(0 ${flood*(-49+row*3)})`}
        fill="none" stroke={row%3 ? '#c8b47f' : '#b5c0ad'} strokeWidth={row%3 ? '1.8' : '3.3'} opacity={row%2 ? .32 : .5}/>)}
      <path d="M493 460q36-12 71-7m-104 26q70-12 127-5m-99 20q30-6 66-4m-44 22 33-3"
        fill="none" stroke="#e5ba67" strokeWidth="3" opacity={glow*.5}/>
      <Reeds x={100} y={521}/><Reeds x={800} y={510} flip={-1}/>
    </g>
    <rect width="860" height="580" fill={`url(#${id}-shade)`}/>
  </svg>;
}
