import React from 'react';
import {AbsoluteFill, Composition, Easing, interpolate, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from '../../data/prototipos-ep01.json';
import mechanics from '../../data/playtest-031.json';
import {Die} from '../dice';
import {Engraving} from '../engraving';
import {rangeLabel, signed, summarizeRoll} from '../rules.mjs';

const {example, intensities} = mechanics;
const roll = summarizeRoll(example, intensities);
const colors = {
  ivory: '#f7e7c4', ink: '#2f251d', muted: '#684f3d', gold: '#cfab6c',
  parchment: '#efddba', burgundy: '#72313a', night: '#152930', felt: '#223c36'
};
const phases = {threshold: 5.23, seven: 9.57, dice: 12.01, total: 14.27, margin: 15.14, outcome: 18.12};
const fps = 24;

const reveal = (t, start, length = .55) => interpolate(t, [start,start+length], [0,1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)
});

function Text({x, y, size, children, center = false, font = 'serif', color = colors.ink, ...props}) {
  return <text x={x} y={y} fontSize={size} fill={color} textAnchor={center ? 'middle' : 'start'}
    fontFamily={font === 'serif' ? 'Bitstream Charter, Georgia, serif' : 'DejaVu Sans, sans-serif'} {...props}>
    {children}
  </text>;
}

function Frame({title, dark = false}) {
  return <>
    <Text x={116} y={103} size={31} font="sans" color={dark ? colors.ivory : colors.burgundy} letterSpacing="3">C.O.D.E.X.</Text>
    <Text x={1804} y={103} size={30} font="sans" color={dark ? colors.ivory : colors.muted} textAnchor="end">{title}</Text>
    <path d="M115 132H1805M115 887H1805" stroke={colors.gold} strokeWidth="2" opacity=".8"/>
  </>;
}

function Caption({t}) {
  const cue = timeline.cues.find(([from,to]) => t >= from && t < to);
  if (!cue) return null;
  const lines = cue[2].split('\n');
  return <g>
    <rect x="126" y="905" width="1668" height="130" rx="8" fill="#141c20" stroke={colors.gold} strokeWidth="2"/>
    {lines.map((line,index) => <Text key={line} x={960} y={lines.length === 1 ? 990 : 959+54*index}
      size={49} color={colors.ivory} font="sans" center>{line}</Text>)}
  </g>;
}

function Story({t}) {
  const after = t >= phases.dice;
  const resolved = t >= phases.outcome;
  const flood = reveal(t,phases.outcome,2);
  return <>
    <rect width="1920" height="1080" fill={colors.night}/>
    <Engraving id="sample-story" x={565} y={136} width={1268} height={750} time={t} flood={flood} close/>
    <defs>
      <linearGradient id="story-edge">
        <stop offset=".40" stopColor={colors.night}/>
        <stop offset="1" stopColor={colors.night} stopOpacity="0"/>
      </linearGradient>
    </defs>
    <rect x="70" y="134" width="1176" height="755" fill="url(#story-edge)"/>
    <Frame title="Cena ilustrada" dark/>
    <Text x={131} y={310} size={38} font="sans" color={colors.gold} letterSpacing="4">{resolved ? 'O DESFECHO' : 'O SINAL DO MOINHO'}</Text>
    {t < phases.threshold && <>
      <Text x={128} y={461} size={112} color={colors.ivory}>Uma luz</Text>
      <Text x={128} y={572} size={112} color={colors.ivory}>no moinho</Text>
    </>}
    {t >= phases.threshold && !after && <g opacity={reveal(t,phases.threshold)}>
      <Text x={128} y={450} size={82} color={colors.ivory}>Limiar da</Text>
      <Text x={128} y={544} size={82} color={colors.ivory}>Provação</Text>
      <Text x={134} y={738} size={158} color={colors.gold} opacity={reveal(t,phases.seven)}>{example.threshold}</Text>
    </g>}
    {after && !resolved && <g opacity={reveal(t,phases.dice)}>
      <Text x={128} y={451} size={91} color={colors.ivory}>Iara rola</Text>
      <Text x={130} y={607} size={122} color={colors.gold}>{example.dice.map(die=>die.value).join(' + ')}</Text>
      <Text x={137} y={727} size={52} color={colors.ivory} opacity={reveal(t,phases.total)}>{`Total ${roll.total} · LP ${example.threshold}`}</Text>
    </g>}
    {resolved && <g opacity={reveal(t,phases.outcome)}>
      <Text x={127} y={456} size={101} color={colors.ivory}>{roll.intensity.name}</Text>
      <Text x={131} y={572} size={51} color={colors.gold}>Iara entende o sinal.</Text>
      <Text x={132} y={662} size={45} color={colors.ivory}>A água cobre o</Text>
      <Text x={132} y={720} size={45} color={colors.ivory}>caminho mais fácil.</Text>
    </g>}
  </>;
}

function Tabletop({t}) {
  const {ivory,gold,felt,parchment,burgundy} = colors;
  return <>
    <defs><radialGradient id="table-felt">
      <stop stopColor="#40574a"/><stop offset="1" stopColor={felt}/>
    </radialGradient></defs>
    <rect width="1920" height="1080" fill="#201a17"/>
    <path d="M102 159H1818V873H102Z" fill="url(#table-felt)" stroke="#a78351" strokeWidth="3"/>
    <Frame title="Mesa de jogo" dark/>
    <g transform="translate(168 221) rotate(-3 335 262)">
      <rect x="12" y="16" width="659" height="535" rx="8" fill="#17241f" opacity=".45"/>
      <rect width="659" height="535" rx="8" fill={parchment} stroke={gold} strokeWidth="3"/>
      <Text x={54} y={100} size={73} color={burgundy}>Iara</Text>
      <path d="M54 133H608M54 385H608" stroke={gold} strokeWidth="3"/>
      {example.dice.map(({attribute,sides},index)=>
        <g key={attribute}>
          <Text x={54} y={222+92*index} size={54}>{attribute}</Text>
          <Text x={607} y={222+92*index} size={52} textAnchor="end" color={burgundy}>{`d${sides}`}</Text>
        </g>
      )}
      <Text x={53} y={467} size={45} color={burgundy} opacity={reveal(t,phases.threshold)}>Limiar da Provação</Text>
      <Text x={602} y={480} size={85} color={burgundy} textAnchor="end" opacity={reveal(t,phases.seven)}>{example.threshold}</Text>
    </g>
    <rect x="965" y="237" width="767" height="385" rx="21" fill="#213631" stroke={gold} strokeWidth="3"/>
    <path d="M986 258H1711V601H986Z" fill="none" stroke={gold} strokeWidth="1.4" opacity=".66"/>
    <Text x={1348} y={350} center size={42} color={ivory} opacity={t < phases.dice ? 1-reveal(t,phases.dice-.36,.36) : 0}>Provação de Iara</Text>
    <g opacity={reveal(t,phases.dice,.25)}>
      {example.dice.map((die,index)=><Die key={die.attribute} {...die} x={1176+index*343} y={451} radius={129}
        time={t-phases.dice} delay={index*.18} color={index ? 'gold':'red'}/>)}
    </g>
    <g opacity={reveal(t,phases.total)}>
      <Text x={1000} y={721} size={65} color={ivory}>{`Total  ${example.dice.map(die=>die.value).join(' + ')} = ${roll.total}`}</Text>
    </g>
    {t >= phases.margin && <g opacity={reveal(t,phases.margin)}>
      <Text x={1001} y={807} size={57} color={gold}>{`Margem  ${roll.total} − ${example.threshold} = ${signed(roll.margin)}`}</Text>
      <Text x={1728} y={847} size={39} textAnchor="end" color={ivory} opacity={reveal(t,phases.outcome)}>{`${roll.intensity.name} · Sucesso com custo`}</Text>
    </g>}
  </>;
}

function Diagram({t}) {
  const {ivory,gold,parchment,burgundy,muted} = colors;
  const panels = [
    {x: 162, name:'LIMIAR', content:example.threshold, enter:phases.seven},
    {x: 717, name:'TOTAL', content:roll.total, enter:phases.total},
    {x: 1272, name:'MARGEM', content:signed(roll.margin), enter:phases.margin+.75}
  ];
  return <>
    <rect width="1920" height="1080" fill={parchment}/>
    <Frame title="Régua comentada"/>
    <Text x={149} y={285} size={90}>Do dado ao desfecho</Text>
    {panels.map(({x,name,content,enter},i) => {
      const known = t >= enter;
      const highlight = known && (i===2 || t < panels[i+1].enter);
      return <g key={name}>
        <rect x={x} y={393} width="486" height="305" rx="6"
          fill={highlight ? burgundy : '#f9ead0'} stroke={gold} strokeWidth="3"/>
        <Text x={x+243} y={496} size={41} center font="sans" letterSpacing="4" color={highlight ? ivory : muted}>{name}</Text>
        {known && <Text x={x+243} y={643} size={142} center color={highlight ? ivory : burgundy} opacity={reveal(t,enter)}>{content}</Text>}
      </g>;
    })}
    {t < phases.threshold && <Text x={157} y={790} size={52} color={muted}>Que sinal é esse, na janela do moinho?</Text>}
    {t >= phases.threshold && t < phases.dice && <Text x={157} y={790} size={52} color={muted}>O Mestre anuncia antes de rolar.</Text>}
    {t >= phases.dice && t < phases.margin && <Text x={157} y={790} size={57} color={burgundy}>{`${example.dice.map(die=>die.value).join(' + ')} = ${roll.total}`}</Text>}
    {t >= phases.margin && t < phases.outcome && <Text x={157} y={790} size={57} color={burgundy}>{`${roll.total} − ${example.threshold} = ${signed(roll.margin)}`}</Text>}
    {t >= phases.outcome && <g opacity={reveal(t,phases.outcome)}>
      <Text x={159} y={794} size={56} color={burgundy}>{`${roll.intensity.name} · Sucesso com custo`}</Text>
      <Text x={1751} y={793} size={39} textAnchor="end" font="sans" color={muted}>{`Faixa ${rangeLabel(roll.intensity)}`}</Text>
    </g>}
  </>;
}

function Prototype({mode}) {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const time = frame / config.fps;
  const Layout = {story:Story, table:Tabletop, diagram:Diagram}[mode];
  return <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" role="img" aria-label="Protótipo de As Provações">
      <Layout t={time}/>
      <Caption t={time}/>
    </svg>
  </AbsoluteFill>;
}

function Root() {
  return <>
    {Object.entries({CenaIlustrada:'story',MesaDeJogo:'table',ReguaComentada:'diagram'}).map(([id,mode])=>
      <Composition key={id} id={id} component={Prototype} defaultProps={{mode}} width={1920} height={1080}
        fps={fps} durationInFrames={timeline.duration*fps}/>
    )}
  </>;
}

registerRoot(Root);
