import React from 'react';
import {AbsoluteFill, Composition, Easing, interpolate, registerRoot, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import episode from '../data/ep01.json';
import rules from '../data/playtest-031.json';
import {Die} from './dice';
import {Engraving} from './engraving';
import {MesaEpisodeScene} from './mesa-ep01';
import {durationSeconds, intensityFor, rangeLabel, signed, summarizeRoll} from './rules.mjs';

const parchment = '#f4e4c9';
const ivory = '#f7e6c0';
const gold = '#b68d50';
const brightGold = '#e4bc74';
const ink = '#25221e';
const pine = '#152a30';
const muted = '#5e4839';
const burgundy = '#722f38';
const {example, intensities} = rules;
const result = summarizeRoll(example, intensities);
const practiceMargin = episode.practice.total - episode.practice.threshold;
const practiceIntensity = intensityFor(practiceMargin, intensities);
const fps = 24;

const progress = (t, start, end) => interpolate(t, [start,end], [0,1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)
});

function Type({x, y, size, children, center = false, label = false, color = ink, ...props}) {
  return <text x={x} y={y} fontFamily={label ? 'DejaVu Sans, sans-serif' : 'Bitstream Charter, Georgia, serif'}
    fontSize={size} fill={color} textAnchor={center ? 'middle' : 'start'} {...props}>{children}</text>;
}

function Diamond({x, y, size = 7, fill = gold}) {
  return <path d={`M${x} ${y-size}l${size} ${size}l-${size} ${size}l-${size} -${size}Z`} fill={fill}/>;
}

function Rule({x1, x2, y, color = gold}) {
  return <g stroke={color} fill={color}>
    <path d={`M${x1} ${y}H${x2}`} strokeWidth="2"/>
    <Diamond x={x1} y={y} size={5} fill={color}/><Diamond x={x2} y={y} size={5} fill={color}/>
  </g>;
}

function Page({dark}) {
  const key = dark ? 'dark-page' : 'paper-page';
  return <>
    <defs>
      <radialGradient id={key} cx=".49" cy=".38" r=".79">
        <stop stopColor={dark ? '#264449' : '#fff0d4'}/><stop offset="1" stopColor={dark ? '#111e26' : '#e2c59d'}/>
      </radialGradient>
      <pattern id="fibres" width="53" height="47" patternUnits="userSpaceOnUse">
        <path d="M3 12h8m5 21 9-2m8-24h5m8 37 3-1m-16-21h3" fill="none" stroke={dark ? '#f3dfad' : '#997749'} opacity={dark ? '.11' : '.24'}/>
      </pattern>
    </defs>
    <rect width="1920" height="1080" fill={`url(#${key})`}/>
    <rect width="1920" height="1080" fill="url(#fibres)"/>
    <path d="M58 132V62h95m1614 0h95v70M58 944v75h95m1614 0h95v-75"
      stroke={dark ? brightGold : burgundy} fill="none" strokeWidth="2.5" opacity=".85"/>
    <path d="M70 116V74h65m1650 0h65v42M70 958v49h65m1650 0h65v-49"
      stroke={gold} fill="none" strokeWidth="1.6"/>
    <Type x={112} y={116} size={34} color={dark ? ivory : burgundy} letterSpacing="3.5">C.O.D.E.X.</Type>
    <Type x={1808} y={116} size={29} textAnchor="end" label color={dark ? ivory : muted}>{`Playtest ${rules.version}`}</Type>
    <path d="M111 145H1809" stroke={gold} opacity=".78" strokeWidth="2"/>
  </>;
}

function Heading({title, label, dark = false, x = 133, size = 91}) {
  return <g>
    <Type x={x} y={231} size={34} letterSpacing="4" label color={dark ? brightGold : burgundy}>{label}</Type>
    <Type x={x} y={337} size={size} color={dark ? ivory : ink}>{title}</Type>
  </g>;
}

function Note({x, y, text, dark = false, active = true}) {
  return <g opacity={active ? 1 : .4}>
    <Diamond x={x} y={y-15} size={8} fill={dark ? brightGold : burgundy}/>
    <Type x={x+28} y={y} size={47} color={dark ? ivory : ink}>{text}</Type>
  </g>;
}

function Opening({t}) {
  const reveal = progress(t,1.22,2.65);
  return <>
    <Engraving id="cover" x={707} y={146} width={1158} height={755} time={t} close/>
    <defs>
      <linearGradient id="cover-veil" x2="1" y2="0">
        <stop stopColor={pine}/><stop offset=".53" stopColor={pine}/><stop offset="1" stopColor={pine} stopOpacity="0"/>
      </linearGradient>
    </defs>
    <rect x={72} y={146} width={1420} height={756} fill="url(#cover-veil)"/>
    <g opacity={reveal} transform={`translate(${-21*(1-reveal)} 0)`}>
      <Type x={138} y={363} size={38} label letterSpacing="4.5" color={brightGold}>{episode.series.toUpperCase()}</Type>
      <Type x={130} y={545} size={143} color={ivory}>{episode.title}</Type>
      <Rule x1={143} x2={655} y={593} color={brightGold}/>
      <Type x={141} y={659} size={52} color={ivory}>{episode.episode}</Type>
    </g>
  </>;
}

function Stakes({t}) {
  return <>
    <Heading title="A ação pede dados?" label="QUANDO HÁ UMA PROVAÇÃO"/>
    <Engraving id="risk" x={1073} y={235} width={729} height={561} time={t}/>
    <rect x="1073" y="235" width="729" height="561" fill="none" stroke={gold} strokeWidth="3"/>
    <g opacity={progress(t,.35,.95)}><Note x={154} y={480} text="O resultado é incerto"/></g>
    <g opacity={progress(t,2.45,3.1)}><Note x={154} y={580} text="A consequência importa"/></g>
    <g opacity={progress(t,5.55,6.16)}>
      <Rule x1={151} x2={871} y={651}/>
      <Type x={152} y={731} size={55} color={burgundy}>Objetivo + abordagem</Type>
      <Type x={153} y={789} size={38} label color={muted}>O que você quer e como vai agir?</Type>
    </g>
  </>;
}

function Attributes({t}) {
  return <>
    <Heading title="Dois atributos, dois dados" label="A ABORDAGEM GUIA A ESCOLHA"/>
    {[{phrase:'Perceber a luz',color:'red'}, {phrase:'Interpretar o sinal',color:'gold'}].map(({phrase,color},i) => {
      const die = example.dice[i];
      const x = 136 + 850*i;
      const shown = progress(t,1.45 + i*2.4,2.16 + i*2.4);
      return <g key={die.attribute} opacity={shown} transform={`translate(${x} ${16*(1-shown)})`}>
        <path d="M0 418H790V764H0Z" fill={i ? '#f1e1be' : '#f3dfc4'} stroke={gold} strokeWidth="2.5"/>
        <rect x="0" y="418" width="10" height="346" fill={i ? gold : burgundy}/>
        <Type x={36} y={520} size={68} color={i ? muted : burgundy}>{die.attribute}</Type>
        <Type x={37} y={582} size={41}>{phrase}</Type>
        <g opacity={progress(t,8.58+i*.48,9.20+i*.48)}>
          <Type x={40} y={700} size={88} color={burgundy}>{`d${die.sides}`}</Type>
          <Die {...die} x={627} y={598} radius={118} time={0} color={color} fixed/>
        </g>
      </g>;
    })}
    <Type x={960} y={846} size={36} center label color={muted}>{rules.attributes.join('  ·  ')}</Type>
  </>;
}

function Threshold({t}) {
  return <>
    <Heading title="Limiar da Provação" label="O MESTRE ANUNCIA ANTES DA ROLAGEM"/>
    <rect x="135" y="414" width="1645" height="160" fill="#f3e2c5" stroke={gold} strokeWidth="2.5"/>
    <Type x={187} y={510} size={58} color={burgundy}>LP</Type>
    <path d="M330 442V548" stroke={gold} strokeWidth="2"/>
    {rules.referenceThresholds.map((number,i) => {
      const x = 489 + 277*i;
      const highlight = number === example.threshold && t >= 8.9;
      return <g key={number} opacity={progress(t,4.42 + i*.23,5.14 + i*.23)}>
        {highlight && <rect x={x-97} y="427" width="194" height="134" rx="4" fill={burgundy}/>}
        <Type x={x} y={530} size={86} center color={highlight ? ivory : ink}>{number}</Type>
      </g>;
    })}
    <g opacity={progress(t,6.17,7.1)}>
      <Type x={137} y={667} size={58} color={muted}>Valores de referência</Type>
      <Type x={140} y={734} size={43} label color={muted}>O Mestre pode escolher outro número inteiro.</Type>
    </g>
    <g opacity={progress(t,9,9.64)}>
      <Rule x1={140} x2={1780} y={778}/>
      <Type x={140} y={852} size={54} color={burgundy}>{`No moinho, LP ${example.threshold}`}</Type>
    </g>
  </>;
}

function Roll({t}) {
  const diceOn = progress(t,.13,.68);
  const namesOn = progress(t,2.13,2.65);
  return <>
    <Heading title="Role e some" label="PROVAÇÃO COMUM" dark/>
    <defs>
      <radialGradient id="felt">
        <stop stopColor="#3f5150"/><stop offset="1" stopColor="#1b3138"/>
      </radialGradient>
    </defs>
    <rect x="132" y="390" width="1654" height="426" rx="24" fill="#1a2b32" stroke={gold} strokeWidth="3"/>
    <rect x="153" y="410" width="1612" height="385" rx="14" fill="url(#felt)" stroke={gold} opacity=".84"/>
    <path d="M1254 437V756" stroke={gold} strokeWidth="2"/>
    <g opacity={diceOn}>
      {example.dice.map((die,i) => {
        const x = 442+i*538;
        return <g key={die.attribute}>
          <Die {...die} x={x} y={585} radius={152} time={t-.30} delay={i*.20} color={i ? 'gold' : 'red'}/>
          <Type x={x} y={755} size={47} center label color={ivory} opacity={namesOn}>{`d${die.sides}  ·  ${die.value}`}</Type>
        </g>;
      })}
    </g>
    <g opacity={progress(t,4.10,4.73)}>
      <Type x={1511} y={500} size={38} center label letterSpacing="4" color={brightGold}>TOTAL</Type>
      <Type x={1511} y={677} size={154} center color={ivory}>{result.total}</Type>
      <Type x={1511} y={753} size={48} center color={ivory}>{example.dice.map(d => d.value).join(' + ')}</Type>
    </g>
    <Type x={135} y={868} size={41} color={ivory} opacity={progress(t,7.48,8.1)}>Houve Auxílio? Resolva antes do resultado.</Type>
  </>;
}

function Equation({total, threshold, margin, t, answerAt, y = 630}) {
  const show = progress(t,answerAt,answerAt+.57);
  const columns = [
    {x:438, value:total, label:'TOTAL'},
    {x:955, value:threshold, label:'LIMIAR'},
    {x:1476, value:signed(margin), label:'MARGEM'}
  ];
  return <>
    {columns.map(({x,value,label},i) => <g key={label} opacity={i === 2 ? show : 1}>
      <rect x={x-174} y={y-187} width="348" height="253" rx="5" fill={i === 2 ? burgundy : parchment} stroke={gold} strokeWidth="2"/>
      <Type x={x} y={y-115} size={35} center label color={i === 2 ? ivory : burgundy}>{label}</Type>
      <Type x={x} y={y+23} size={136} center color={i === 2 ? ivory : ink}>{value}</Type>
    </g>)}
    <Type x={697} y={y+4} size={112} center color={burgundy}>−</Type>
    <Type x={1213} y={y+4} size={112} center color={burgundy} opacity={show}>=</Type>
  </>;
}

function Margin({t}) {
  return <>
    <Heading title="Do total à margem" label="TOTAL MENOS LIMIAR"/>
    <Equation total={result.total} threshold={example.threshold} margin={result.margin} t={t} answerAt={2.65}/>
    <g opacity={progress(t,5.1,5.82)}>
      <Type x={960} y={803} size={56} center color={burgundy}>Leia a Intensidade pela margem.</Type>
    </g>
  </>;
}

const outcomes = ['Falha grave','Falha','Sucesso com custo','Sucesso','Sucesso mais alto'];
function Intensity({t}) {
  return <>
    <Heading title="Cinco Intensidades" label="LEIA O RESULTADO PELA MARGEM"/>
    <path d="M126 647H1794" stroke={gold} strokeWidth="4"/>
    {intensities.map((band,i) => {
      const x = 283+338*i;
      const focus = band === result.intensity && t >= 8.70;
      const entry = i < 2 ? .32+i*.35 : i === 2 ? 8.19 : 4.56+(i-3)*.35;
      return <g key={band.name} opacity={progress(t,entry,entry+.48)}>
        <path d={`M${x-161} 438h322v226h-322Z`} fill={focus ? burgundy : '#f0ddbc'} stroke={gold} strokeWidth={focus ? '3.5' : '2'}/>
        <Type x={x} y={517} size={54} center color={focus ? ivory : burgundy}>{band.name}</Type>
        <Type x={x} y={585} size={40} center label color={focus ? ivory : ink}>{rangeLabel(band)}</Type>
        <Diamond x={x} y={651} size={8} fill={focus ? brightGold : gold}/>
        {i !== 2 && <Type x={x} y={724} size={34} center label color={muted}>{outcomes[i]}</Type>}
      </g>;
    })}
    <g opacity={progress(t,9.30,9.89)}>
      <Rule x1={637} x2={1283} y={761}/>
      <Type x={960} y={837} size={57} center color={burgundy}>{outcomes[2]}</Type>
    </g>
  </>;
}

function Outcome({t}) {
  const flood = progress(t,4.55,9.2);
  return <>
    <Engraving id="flood" x={891} y={152} width={966} height={737} time={t} flood={flood} close/>
    <defs>
      <linearGradient id="outcome-veil" x2="1" y2="0">
        <stop offset=".41" stopColor={pine}/><stop offset="1" stopColor={pine} stopOpacity="0"/>
      </linearGradient>
    </defs>
    <rect x={72} y={146} width={1240} height={754} fill="url(#outcome-veil)"/>
    <Heading title="O custo na cena" label={`MARGEM ${signed(result.margin)} · ORDINÁRIO`} dark size={100}/>
    <g opacity={progress(t,.46,1.15)}>
      <Type x={134} y={486} size={36} label color={brightGold}>OBJETIVO</Type>
      <Type x={133} y={557} size={61} color={ivory}>Iara entende o sinal.</Type>
    </g>
    <g opacity={progress(t,4.58,5.37)}>
      <Type x={134} y={681} size={36} label color={brightGold}>CUSTO</Type>
      <Type x={133} y={744} size={56} color={ivory}>A água cobre</Type>
      <Type x={133} y={811} size={56} color={ivory}>o caminho mais fácil.</Type>
    </g>
  </>;
}

function Practice({t}) {
  return <>
    <Heading title="Qual é a Intensidade?" label="EXERCÍCIO · MUDE SÓ O TOTAL"/>
    <Equation {...episode.practice} margin={practiceMargin} t={t} answerAt={6.5} y={610}/>
    {t < 6.5 && <path d="M1123 743H787" stroke={burgundy} strokeWidth="6"
      pathLength="1" strokeDasharray="1" strokeDashoffset={interpolate(t,[4.1,6.5],[0,1],{
        extrapolateLeft:'clamp',extrapolateRight:'clamp'
      })}/>}
    <g opacity={progress(t,7.70,8.38)}>
      <Type x={960} y={808} size={63} center color={burgundy}>{`${practiceIntensity.name} · Sucesso com custo`}</Type>
      <Type x={960} y={868} size={36} center label color={muted}>{`Faixa: ${rangeLabel(practiceIntensity)}`}</Type>
    </g>
  </>;
}

function Closing({t}) {
  return <>
    <g opacity={.17}>
      <Die {...example.dice[0]} x={262} y={537} radius={220} time={0} fixed/>
      <Die {...example.dice[1]} x={1658} y={537} radius={220} time={0} color="gold" fixed/>
    </g>
    <Type x={960} y={346} size={38} center label letterSpacing="5" color={brightGold}>PRÓXIMO EPISÓDIO</Type>
    <Type x={960} y={502} size={103} center color={ivory}>Os dois rostos dos dados</Type>
    <Rule x1={610} x2={1310} y={563} color={brightGold}/>
    <Type x={960} y={658} size={48} center color={ivory}>Rolagem Alta e Rolagem Baixa</Type>
    <Type x={960} y={813} size={41} center color={brightGold} opacity={progress(t,.45,1.2)}>{episode.credits}</Type>
  </>;
}

const scenes = {
  opening: [Opening,true], stakes: [Stakes,false], attributes: [Attributes,false],
  threshold: [Threshold,false], roll: [Roll,true], margin: [Margin,false],
  intensity: [Intensity,false], outcome: [Outcome,true], practice: [Practice,false], closing: [Closing,true]
};

function Caption({cue}) {
  if (!cue) return null;
  const lines = cue[2].split('\n');
  return <g>
    <rect x="123" y="908" width="1674" height="126" rx="10" fill="#13191c" stroke="#c09a61" strokeWidth="2"/>
    {lines.map((line,i) => <Type key={i} x={960} y={lines.length === 1 ? 989 : 961+i*53} size={47}
      center label color="#fff3da">{line}</Type>)}
  </g>;
}

function Scene({scene}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame/fps;
  const [Component,dark] = scenes[scene.id];
  const enter = progress(t,0,.42);
  const cue = scene.cues.find(([start,end]) => t >= start && t < end);
  if (episode.approach === 'mesa') {
    return <><MesaEpisodeScene t={t} scene={scene} episode={episode} rules={rules}/><Caption cue={cue}/></>;
  }
  return <>
    <Page dark={dark}/>
    <g opacity={.66 + enter*.34} transform={`translate(${(1-enter)*11} 0)`}><Component t={t}/></g>
    <Caption cue={cue}/>
  </>;
}

function Episode() {
  let offset = 0;
  return <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" role="img" aria-label={episode.title}>
      {episode.scenes.map((scene) => {
        const from = offset;
        const durationInFrames = Math.round(scene.seconds*fps);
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
    fps={fps} durationInFrames={Math.round(durationSeconds(episode.scenes)*fps)}/>;
}

registerRoot(Root);
