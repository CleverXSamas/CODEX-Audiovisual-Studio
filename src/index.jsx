import React from 'react';
import {AbsoluteFill, Composition, interpolate, registerRoot, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import episode from '../data/ep01.json';
import rules from '../data/playtest-031.json';
import {Die} from './dice';
import {durationSeconds, rangeLabel, signed, summarizeRoll} from './rules.mjs';

const ink = '#302319';
const red = '#7b2c23';
const gold = '#987643';
const paper = '#f0dec0';
const serif = 'Bitstream Charter, Georgia, serif';
const sans = 'DejaVu Sans, sans-serif';
const {example} = rules;
const result = summarizeRoll(example, rules.intensities);
const fps = 24;

const progress = (t, start, end) => interpolate(t, [start,end], [0,1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
});

function Type({x, y, size, children, center = false, label = false, color = ink, ...props}) {
  return <text x={x} y={y} fontFamily={label ? sans : serif} fontSize={size}
    fill={color} textAnchor={center ? 'middle' : 'start'} {...props}>{children}</text>;
}

function Corner({x,y,rotation}) {
  return <g transform={`translate(${x} ${y}) rotate(${rotation})`} fill="none" stroke={gold}>
    <path d="M0 96V20Q0 0 20 0H96 M9 66V23Q9 9 23 9H66" strokeWidth="2"/>
    <path d="M14 48C42 46 45 24 27 23C16 21 15 35 24 34 M48 14C46 42 24 45 23 27" strokeWidth="2"/>
  </g>;
}

function Page() {
  return <>
    <defs>
      <pattern id="paper-grain" width="17" height="13" patternUnits="userSpaceOnUse">
        <path d="M2 4h1m8 6h1m2-9h1" stroke="#6d4a2a" strokeOpacity=".16"/>
      </pattern>
      <radialGradient id="paper-light">
        <stop stopColor="#faebcf"/><stop offset="1" stopColor="#e0c59b"/>
      </radialGradient>
      <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
        <line y2="7" stroke={ink} strokeOpacity=".40" strokeWidth="2"/>
      </pattern>
    </defs>
    <rect width="1920" height="1080" fill="url(#paper-light)"/>
    <rect width="1920" height="1080" fill="url(#paper-grain)"/>
    <rect x="43" y="43" width="1834" height="994" rx="3" fill="none" stroke={gold} strokeWidth="2"/>
    <Corner x={55} y={55} rotation={0}/>
    <Corner x={1865} y={55} rotation={90}/>
    <Corner x={1865} y={1025} rotation={180}/>
    <Corner x={55} y={1025} rotation={270}/>
    <Type x={114} y={117} size={32} color={red} letterSpacing="4">C.O.D.E.X.</Type>
    <Type x={1803} y={117} size={27} textAnchor="end" label>{`Edição de playtest ${rules.version}`}</Type>
    <path d="M115 146H1805M115 891H1805" stroke={gold} strokeOpacity=".66" strokeWidth="2"/>
  </>;
}

function Diamond({x,y,size,fill = red}) {
  return <path d={`M${x} ${y-size}l${size} ${size}l-${size} ${size}l-${size} -${size}Z`} fill={fill}/>;
}

function Frontispiece({t, closing = false}) {
  const radius = 87 + progress(t, 0, 3)*12;
  return <>
    <circle cx="960" cy="384" r={radius+14} fill="none" stroke={gold}/>
    <circle cx="960" cy="384" r={radius} fill="none" stroke={red} strokeWidth="2"/>
    <Diamond x={960} y={384} size={56}/>
    <Diamond x={960} y={384} size={41} fill={paper}/>
    <Type x={960} y={407} size={60} center color={red}>{closing ? 'II' : 'I'}</Type>
    <path d="M375 384H820m280 0h445" stroke={gold} strokeWidth="2"/>
    <Diamond x={375} y={384} size={8}/><Diamond x={1545} y={384} size={8}/>
    <Type x={960} y={570} size={36} color={red} center letterSpacing="7">{closing ? 'PRÓXIMO EPISÓDIO' : episode.series.toUpperCase()}</Type>
    <Type x={960} y={711} size={closing ? 100 : 146} center>{closing ? 'Os dois rostos dos dados' : episode.title}</Type>
    {closing && <Type x={960} y={794} size={43} center color={red}>{episode.credits}</Type>}
  </>;
}

function Mill({t, flooded = 0}) {
  const width = 650;
  return <g transform="translate(1050 265)">
    <rect width={width} height="493" fill="#efdbb8" stroke={gold} strokeWidth="3"/>
    <path d="M25 466V248Q325 -104 625 248V466Z" fill="url(#hatch)" stroke={ink} strokeWidth="3"/>
    <path d="M48 449V258Q325 -67 602 258V449Z" fill={paper} stroke={ink} strokeWidth="2"/>
    <circle cx="449" cy="214" r="59" stroke={gold} fill="none"/>
    <path d="M178 406V294L310 207L441 294V406Z M158 304L310 189L464 304
      M180 327H438 M180 350H438 M180 374H438" fill="url(#hatch)" stroke={ink} strokeWidth="4"/>
    <path d="M287 405V347Q311 313 335 347V405Z" fill={ink}/>
    <rect x="354" y="297" width="45" height="40" fill={ink}/>
    <rect x="360" y="303" width="33" height="28" fill="#edb962" opacity={0.6+0.33*Math.sin(t*2)*Math.sin(t*2)}/>
    <circle cx="499" cy="367" r="51" fill="none" stroke={ink} strokeWidth="7"/>
    <path d="M449 367H549M499 317V417M463 331L535 403M535 331L463 403" stroke={ink} strokeWidth="4"
      transform={`rotate(${t*3} 499 367)`}/>
    {[0,1,2,3].map((line) => <path key={line}
      d={`M72 ${413+line*13-flooded*(40-line*10)}q40 -15 80 0t80 0t80 0t80 0t80 0t80 0`}
      fill="none" stroke={red} strokeOpacity=".56" strokeWidth="3"/>)}
  </g>;
}

function Stakes({t}) {
  return <>
    <Type x={138} y={360} size={88}>O sinal do moinho</Type>
    <Type x={142} y={458} size={47} color={red}>Quando a ação pede dados?</Type>
    <g opacity={progress(t,3.4,4.2)}>
      <Diamond x={160} y={560} size={10}/><Type x={196} y={575} size={51}>Desfecho incerto</Type>
    </g>
    <g opacity={progress(t,6.5,7.3)}>
      <Diamond x={160} y={646} size={10}/><Type x={196} y={661} size={51}>Uma consequência que importa</Type>
    </g>
    <Mill t={t}/>
  </>;
}

function Attributes({t}) {
  return <>
    <Type x={960} y={308} size={95} center>Dois atributos, dois dados</Type>
    <Type x={960} y={386} size={48} center color={red}>A abordagem orienta a escolha</Type>
    <path d="M960 469V814" stroke={gold} strokeWidth="2"/>
    {example.dice.map((die,i) => {
      const x = 550+i*820;
      return <g key={die.attribute} opacity={progress(t, 4+i*.6, 5+i*.6)}>
        <Type x={x} y={545} size={72} center>{die.attribute}</Type>
        <Type x={x} y={704} size={124} center color={red}>{`d${die.sides}`}</Type>
      </g>;
    })}
    <Type x={960} y={842} size={33} center label>{rules.attributes.join('  ·  ')}</Type>
  </>;
}

function Roll({t}) {
  return <>
    <Type x={960} y={289} size={82} center>O Limiar vem antes dos dados</Type>
    <Type x={425} y={465} size={52} center color={red}>Limiar da Provação</Type>
    <g opacity={progress(t,7,8.1)}>
      <Type x={425} y={667} size={177} center>{example.threshold}</Type>
    </g>
    <g opacity={progress(t,4.4,5.1)}>
      <Type x={425} y={744} size={32} center label>LP de referência</Type>
      <Type x={425} y={798} size={44} center color={red}>{rules.referenceThresholds.join('  ·  ')}</Type>
    </g>
    <path d="M725 409V797" stroke={gold} strokeWidth="2"/>
    {example.dice.map((die, i) => {
      const x = 1013+i*440;
      return <g key={die.attribute} opacity={progress(t,9.2+i*.12,9.65+i*.12)}>
        <Die {...die} x={x} y={528} radius={145} time={t-9.55} delay={i*.18} color={i ? 'gold' : 'red'}/>
        <Type opacity={progress(t,11.3+i*.18,11.75+i*.18)} x={x} y={716} size={44} center>{`d${die.sides} · ${die.value}`}</Type>
      </g>;
    })}
    <g opacity={progress(t,13.45,14.15)}>
      <Type x={1233} y={816} size={61} center color={red}>{`Total  ${example.dice.map((d) => d.value).join(' + ')} = ${result.total}`}</Type>
    </g>
  </>;
}

function Margin({t}) {
  return <>
    <Type x={960} y={338} size={104} center>Do total à margem</Type>
    <Type x={960} y={436} size={54} center color={red}>Total − Limiar da Provação</Type>
    <Type x={707} y={682} size={172} center>{`${result.total} − ${example.threshold}`}</Type>
    <g opacity={progress(t,3.25,3.9)}>
      <Type x={1046} y={682} size={160} center color={red}>=</Type>
      <rect x={1190} y={514} width={296} height={218} rx={5} fill={red}/>
      <Type x={1338} y={680} size={155} center color="#fff4dd">{signed(result.margin)}</Type>
    </g>
  </>;
}

function Intensity({t}) {
  const opacity = progress(t,9,9.65);
  return <>
    <Type x={960} y={308} size={93} center>A margem indica a Intensidade</Type>
    <path d="M130 553H1790" stroke={gold} strokeWidth="4"/>
    {rules.intensities.map((band,i) => {
      const x = 280+i*340;
      const active = band === result.intensity;
      const textColor = active && opacity > 0.65 ? '#fff4dd' : ink;
      const entry = active ? 0.85 : i < 2 ? 0.85 : 4.65;
      const reveal = progress(t,entry,entry+0.65);
      return <g key={band.name} opacity={reveal}>
        <rect x={x-161} y="464" width="322" height="178" fill={paper} stroke={gold} strokeWidth="2"/>
        {active && <rect x={x-161} y="464" width="322" height="178" fill={red} opacity={opacity}/>}
        <Type x={x} y={533} size={48} color={textColor} center>{band.name}</Type>
        <Type x={x} y={601} size={37} color={textColor} center label>{rangeLabel(band)}</Type>
      </g>;
    })}
    <g opacity={progress(t,13.0,13.65)}>
      <Type x={960} y={773} size={72} center color={red}>{`${signed(result.margin)} · Sucesso com custo`}</Type>
    </g>
  </>;
}

function Outcome({t}) {
  const flood = progress(t,4.9,8.6);
  return <>
    <Type x={138} y={360} size={82}>O pedido de socorro</Type>
    <g opacity={progress(t,.8,1.4)}>
      <Diamond x={160} y={503} size={10}/>
      <Type x={196} y={520} size={51}>Iara compreende o sinal</Type>
    </g>
    <g opacity={progress(t,4.5,5.2)}>
      <Diamond x={160} y={610} size={10}/>
      <Type x={196} y={626} size={51}>A água cobre o caminho</Type>
      <Type x={196} y={690} size={51}>mais fácil</Type>
    </g>
    <Mill t={t} flooded={flood}/>
  </>;
}

const scenes = {opening: Frontispiece, stakes: Stakes, attributes: Attributes, roll: Roll, margin: Margin, intensity: Intensity, outcome: Outcome, closing: Frontispiece};

function Caption({cue}) {
  if (!cue) return null;
  const lines = cue[2].split('\n');
  return <g>
    <rect x="212" y="913" width="1496" height="100" rx="5" fill={ink}/>
    {lines.map((line,i) => <Type key={i} x={960} y={953+i*45} size={39} center label color="#fff4dd">{line}</Type>)}
  </g>;
}

function Scene({scene}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame/fps;
  const opacity = Math.min(progress(t,0,.38), 1-progress(t,scene.seconds-.42,scene.seconds));
  const Component = scenes[scene.id];
  const cue = scene.cues.find(([start,end]) => t >= start && t < end);
  return <>
    <g opacity={opacity} transform={`translate(0 ${18*(1-progress(t,0,.55))})`}>
      <Component t={t} closing={scene.id === 'closing'}/>
    </g>
    <Caption cue={cue}/>
  </>;
}

function Episode() {
  let offset = 0;
  return <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" role="img" aria-label={episode.title}>
      <Page/>
      {episode.scenes.map((scene) => {
        const from = offset;
        const durationInFrames = scene.seconds*fps;
        offset += durationInFrames;
        return <Sequence key={scene.id} name={scene.id} from={from} durationInFrames={durationInFrames} layout="none">
          <Scene scene={scene}/>
        </Sequence>;
      })}
    </svg>
  </AbsoluteFill>;
}

function Root() {
  return <Composition id="AsProvacoes" component={Episode} width={1920} height={1080}
    fps={fps} durationInFrames={durationSeconds(episode.scenes)*fps}/>;
}
registerRoot(Root);
