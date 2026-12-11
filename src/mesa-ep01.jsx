import React from 'react';
import {Easing, interpolate} from 'remotion';
import {Die} from './dice';
import {Engraving} from './engraving';
import {intensityFor, rangeLabel, signed, summarizeRoll} from './rules.mjs';

const paper = '#efddba';
const ivory = '#f7e7c4';
const gold = '#cfad72';
const ink = '#30251d';
const red = '#752f38';
const muted = '#584535';
const edge = '#a88754';

function ease(t, start, length = .48) {
  return interpolate(t,[start,start+length],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)
  });
}

function Type({x,y,size=47,color=ink,children,align='start',sans=false,...other}) {
  return <text x={x} y={y} fill={color} fontSize={size} textAnchor={align}
    fontFamily={sans?'DejaVu Sans, sans-serif':'Bitstream Charter, Georgia, serif'} {...other}>
    {children}
  </text>;
}

function Surface({version,section}) {
  return <>
    <defs>
      <radialGradient id="mesa-felt"><stop stopColor="#41594c"/><stop offset="1" stopColor="#1d322b"/></radialGradient>
      <pattern id="mesa-fibra" width="41" height="33" patternUnits="userSpaceOnUse">
        <path d="M2 11l9 1m11 7 8-1m-12 13 4-1m13-19h3" stroke="#e6d7a8" strokeWidth="1.2" opacity=".23"/>
      </pattern>
    </defs>
    <rect width="1920" height="1080" fill="#221a16"/>
    <rect x="86" y="144" width="1748" height="740" rx="21" fill="#120f0e"/>
    <rect x="95" y="151" width="1730" height="726" rx="17" fill="url(#mesa-felt)" stroke={edge} strokeWidth="3"/>
    <rect x="97" y="153" width="1726" height="722" rx="16" fill="url(#mesa-fibra)" opacity=".45"/>
    <path d="M120 172h1680v681H120Z" fill="none" stroke={edge} strokeWidth="1.4" opacity=".65"/>
    <Type x={115} y={111} size={32} sans color={ivory} letterSpacing="4">C.O.D.E.X.</Type>
    <Type x={960} y={111} size={30} sans color={gold} align="middle">{section}</Type>
    <Type x={1805} y={111} size={29} sans color={ivory} align="end">{`Playtest ${version}`}</Type>
  </>;
}

function Card({x,y,w,h,rotation=0,children}) {
  return <g transform={`translate(${x} ${y}) rotate(${rotation} ${w/2} ${h/2})`}>
    <rect x="9" y="14" width={w} height={h} rx="10" fill="#15211b" opacity=".62"/>
    <rect width={w} height={h} rx="7" fill={paper} stroke={gold} strokeWidth="2.5"/>
    <path d={`M17 17H${w-17}V${h-17}H17Z`} fill="none" stroke={edge} opacity=".54"/>
    {children}
  </g>;
}

function Heading({title,caption,y=292}) {
  return <>
    {caption && <Type x={160} y={y-85} size={33} color={gold} sans letterSpacing="3.6">{caption}</Type>}
    <Type x={153} y={y} size={89} color={ivory}>{title}</Type>
  </>;
}

function TavernCover({episode,t}) {
  return <>
    <Card x={167} y={237} w={700} h={534} rotation={-2}>
      <Type x={54} y={100} size={34} color={red} sans letterSpacing="3.5">{episode.series.toUpperCase()}</Type>
      <Type x={48} y={254} size={94}>As</Type>
      <Type x={48} y={366} size={114}>Provações</Type>
      <path d="M51 402H640" stroke={edge} strokeWidth="3"/>
      <Type x={54} y={471} size={48} color={red}>{episode.episode}</Type>
    </Card>
    <Card x={959} y={215} w={793} h={590} rotation={1}>
      <Engraving id="mesa-entrada" x={22} y={22} width={749} height={448} time={t} close/>
      <Type x={38} y={533} size={44} color={red}>O sinal do moinho</Type>
    </Card>
  </>;
}

function Stakes({t,scene}) {
  const next = scene.cues[1][0]-.1;
  return <>
    <Heading title="Quando a mesa pede dados" caption="PROVAÇÃO COMUM"/>
    <Card x={169} y={382} w={712} h={284} rotation={-1.1}>
      <Type x={40} y={93} size={51} color={red}>Desfecho incerto</Type>
      <Type x={40} y={179} size={40}>O sinal é mesmo um</Type>
      <Type x={40} y={234} size={40}>pedido de socorro?</Type>
    </Card>
    <g opacity={ease(t,scene.cues[0][0]+1.12)}>
      <Card x={1033} y={382} w={712} h={284} rotation={1}>
        <Type x={40} y={93} size={51} color={red}>Consequência importante</Type>
        <Type x={40} y={179} size={40}>Esperar pode pôr</Type>
        <Type x={40} y={234} size={40}>alguém em risco.</Type>
      </Card>
    </g>
    <Type x={962} y={797} size={54} align="middle" color={ivory} opacity={ease(t,next)}>Diga o objetivo e como você vai agir.</Type>
  </>;
}

function Character({example,lp,t,lpAt=0,secondAt=0,faces=false,labelAt=0, framed=false}) {
  return <Card x={162} y={235} w={668} h={506} rotation={-2.1}>
    <Type x={50} y={105} size={74} color={red}>{example.character}</Type>
    <path d="M50 139H611M50 356H611" stroke={edge} strokeWidth="2.5"/>
    {example.dice.map(({attribute,sides,value},i) => <g key={attribute} opacity={ease(t, i ? secondAt : 0)}>
      <Type x={51} y={218+i*89} size={54}>{attribute}</Type>
      <Type x={606} y={218+i*89} size={51} color={red} align="end">
        <tspan opacity={ease(t,labelAt)}>{`d${sides}`}</tspan>{faces ? ` · ${value}` : ''}
      </Type>
    </g>)}
    {lp && <g opacity={ease(t,lpAt)}>
      <Type x={50} y={447} size={44} color={red}>Limiar da Provação</Type>
      {framed && <rect x={520} y={382} width={99} height={88} rx={6} fill={red}/>}
      <Type x={framed ? 571 : 606} y={451} size={75} color={framed ? ivory : red} align={framed ? "middle" : "end"}>{example.threshold}</Type>
    </g>}
  </Card>;
}

function Tray({x=910,y=240,w=828,h=405,children}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="5" y="12" width={w} height={h} rx="22" fill="#14241e" opacity=".58"/>
    <rect width={w} height={h} rx="18" fill="#243b31" stroke={gold} strokeWidth="3.2"/>
    <rect x="19" y="19" width={w-38} height={h-38} rx="11" fill="#30473b" stroke={edge} strokeWidth="1.5"/>
    {children}
  </g>;
}

function Attributes({t,scene,rules}) {
  const second=scene.cues[1][0];
  const names=scene.cues[2][0]+.1;
  return <>
    <Character example={rules.example} t={t} secondAt={second} labelAt={names}/>
    <Card x={917} y={257} w={805} h={441} rotation={1}>
      <Type x={49} y={98} size={54} color={red}>Dois atributos</Type>
      <path d="M50 136H750" stroke={edge} strokeWidth="2"/>
      <Type x={53} y={224} size={44} opacity={ease(t,second)}>Instinto para perceber a luz</Type>
      <Type x={53} y={302} size={44} opacity={ease(t,second+.86)}>Cognição para entender o sinal</Type>
      <Type x={53} y={385} size={47} color={red} opacity={ease(t,names)}>Um dado de cada atributo</Type>
    </Card>
    <Type x={959} y={824} size={34} align="middle" color={ivory} sans>{rules.attributes.join('  ·  ')}</Type>
  </>;
}

function Threshold({t,scene,rules}) {
  const announce=scene.cues[0][1]-1.85;
  const references=scene.cues[1][0];
  return <>
    <Character example={rules.example} lp lpAt={announce} t={t} framed/>
    <Card x={924} y={252} w={800} h={460} rotation={1.1}>
      <Type x={50} y={103} size={56} color={red}>Antes de rolar</Type>
      <Type x={51} y={191} size={44}>O Mestre anuncia o Limiar.</Type>
      <g opacity={ease(t,references)}>
        <path d="M51 239H747" stroke={edge} strokeWidth="2"/>
        <Type x={51} y={311} size={42} color={red}>Valores de referência</Type>
        <Type x={51} y={390} size={65}>{rules.referenceThresholds.join('   ·   ')}</Type>
      </g>
    </Card>
    <Type x={956} y={817} size={42} align="middle" color={ivory} opacity={ease(t,references+2.7)}>O Mestre pode escolher outro número inteiro.</Type>
  </>;
}

function Rolling({t,scene,rules,result}) {
  const start=scene.cues[0][0]-.19;
  const total=scene.cues[1][0];
  const aid=scene.cues[2][0];
  return <>
    <Character example={rules.example} lp t={t} framed/>
    <Tray>
      <g opacity={ease(t,start,.31)}>
        {rules.example.dice.map((die,i)=><Die key={die.attribute} {...die} x={238+i*351} y={225} radius={135}
          time={t-start} delay={i*.15} color={i ? 'gold' : 'red'}/>)}
      </g>
      <g opacity={ease(t,total-.26)}>
        {rules.example.dice.map(({sides,value},i)=><Type key={sides} x={238+i*351} y={365}
          size={43} color={ivory} sans align="middle">{`d${sides} · ${value}`}</Type>)}
      </g>
    </Tray>
    <g opacity={ease(t,total)}>
      <Type x={935} y={734} size={61} color={ivory}>{`Total  ${rules.example.dice.map(die=>die.value).join(' + ')} = ${result.total}`}</Type>
    </g>
    <Type x={936} y={805} size={39} color={gold} opacity={ease(t,aid)}>Houve Auxílio? Resolva antes do desfecho.</Type>
  </>;
}

function Margin({t,scene,rules,result}) {
  const second=scene.cues[1][0];
  return <>
    <Character example={rules.example} lp t={t} framed faces/>
    <Card x={911} y={249} w={826} h={522} rotation={.8}>
      <Type x={43} y={106} size={64} color={red}>Margem</Type>
      <Type x={47} y={182} size={43}>Total menos Limiar</Type>
      <Type x={51} y={363} size={133}>{`${result.total} − ${rules.example.threshold}`}</Type>
      <g opacity={ease(t,second)}>
        <Type x={425} y={360} size={96} color={red}>=</Type>
        <rect x="523" y="247" width="241" height="155" rx="8" fill={red}/>
        <Type x={643} y={362} size={104} color={ivory} align="middle">{signed(result.margin)}</Type>
        <Type x={49} y={463} size={48} color={red}>{result.intensity.name}</Type>
      </g>
    </Card>
  </>;
}

function Scale({t,scene,rules}) {
  const labels=['Falha grave','Falha','Sucesso com custo','Sucesso','Sucesso mais alto'];
  const times=scene.cues.map(([start])=>start);
  return <>
    <Heading title="Cinco Intensidades" caption="LEIA PELA MARGEM"/>
    {rules.intensities.map((band,i)=>{
      const enters=i<2?times[0]:i>2?times[1]:times[2];
      const active=i===2&&t>=times[2];
      return <g key={band.name} opacity={.28+.72*ease(t,enters)}>
        <Card x={145+330*i} y={393} w={306} h={293} rotation={(i-2)*.48}>
          {active&&<rect x={18} y={18} width={270} height={253} rx="4" fill={red}/>}
          <Type x={153} y={95} size={50} align="middle" color={active?ivory:red}>{band.name}</Type>
          <Type x={153} y={169} size={36} sans align="middle" color={active?ivory:ink}>{rangeLabel(band)}</Type>
          <Type x={153} y={240} size={28} sans align="middle" color={active?ivory:muted}>{labels[i]}</Type>
        </Card>
      </g>;
    })}
    <Type x={959} y={804} size={52} align="middle" color={ivory} opacity={ease(t,times[2])}>A ação dá certo, com um custo.</Type>
  </>;
}

function Outcome({t,scene,result}) {
  const floodAt=scene.cues[1][0];
  return <>
    <Heading title="O que muda na cena" caption={`MARGEM ${signed(result.margin)} · ${result.intensity.name.toUpperCase()}`}/>
    <Card x={165} y={374} w={741} h={410} rotation={-1.1}>
      <Type x={47} y={94} size={36} color={red} sans>OBJETIVO</Type>
      <Type x={48} y={171} size={55}>Iara entende o sinal.</Type>
      <g opacity={ease(t,floodAt)}>
        <path d="M48 223H687" stroke={edge} strokeWidth="2"/>
        <Type x={47} y={292} size={36} color={red} sans>CUSTO</Type>
        <Type x={48} y={363} size={44}>A água cobre o caminho.</Type>
      </g>
    </Card>
    <Card x={982} y={349} w={759} h={459} rotation={1.2}>
      <Engraving id="mesa-desfecho" x={19} y={19} width={721} height={421} time={t}
        flood={ease(t,floodAt,2.64)} close/>
    </Card>
  </>;
}

function Practice({t,scene,episode,rules}) {
  const {total,threshold}=episode.practice;
  const answerAt=scene.cues[1][0];
  const show=ease(t,answerAt);
  const margin=total-threshold;
  const band=intensityFor(margin,rules.intensities);
  return <>
    <Heading title="Qual é a Intensidade?" caption="EXERCÍCIO"/>
    <Card x={180} y={395} w={358} h={247} rotation={-1.2}>
      <Type x={179} y={85} size={42} color={red} align="middle" sans>TOTAL</Type>
      <Type x={179} y={203} size={133} align="middle">{total}</Type>
    </Card>
    <Type x={639} y={565} size={97} color={ivory} align="middle">−</Type>
    <Card x={731} y={395} w={358} h={247} rotation={1}>
      <Type x={179} y={85} size={42} color={red} align="middle" sans>LIMIAR</Type>
      <Type x={179} y={203} size={133} align="middle">{threshold}</Type>
    </Card>
    <g opacity={show}>
      <Type x={1182} y={565} size={97} color={ivory} align="middle">=</Type>
      <Card x={1280} y={395} w={429} h={247} rotation={-1}>
        <Type x={214} y={85} size={42} color={red} align="middle" sans>MARGEM</Type>
        <Type x={214} y={205} size={130} color={red} align="middle">{signed(margin)}</Type>
      </Card>
      <Type x={960} y={789} size={56} color={ivory} align="middle">{`${band.name} · Sucesso com custo`}</Type>
    </g>
    {t>=scene.cues[0][1]&&t<answerAt && <path d="M728 736H1091" stroke={gold} strokeWidth="5" pathLength="1"
      strokeDasharray="1" strokeDashoffset={interpolate(t,[scene.cues[0][1],answerAt],[0,1],{
        extrapolateLeft:'clamp',extrapolateRight:'clamp'
      })}/>}
  </>;
}

function Closing({episode,t,rules}) {
  return <>
    <Tray x={202} y={223} w={1516} h={573}>
      <g opacity=".37">
        <Die {...rules.example.dice[0]} x={202} y={288} radius={143} time={t} fixed/>
        <Die {...rules.example.dice[1]} x={1314} y={288} radius={143} time={t} color="gold" fixed/>
      </g>
      <Type x={758} y={163} size={37} color={gold} align="middle" sans letterSpacing="5">PRÓXIMO EPISÓDIO</Type>
      <Type x={758} y={308} size={93} color={ivory} align="middle">Os dois rostos dos dados</Type>
      <Type x={758} y={431} size={52} color={ivory} align="middle">Rolagem Alta e Rolagem Baixa</Type>
      <Type x={758} y={514} size={35} color={gold} align="middle">{episode.credits}</Type>
    </Tray>
  </>;
}

const layouts={
  opening:[TavernCover,'Anatomia das Regras'],
  stakes:[Stakes,'A ação pede dados?'],
  attributes:[Attributes,'A ficha'],
  threshold:[Threshold,'O Limiar'],
  roll:[Rolling,'Os dados'],
  margin:[Margin,'O cálculo'],
  intensity:[Scale,'Consulta'],
  outcome:[Outcome,'O desfecho'],
  practice:[Practice,'Exercício'],
  closing:[Closing,'Anatomia das Regras']
};

export function MesaEpisodeScene({t,scene,episode,rules}) {
  const [Layout,section]=layouts[scene.id];
  return <>
    <Surface version={rules.version} section={section}/>
    <Layout t={t} scene={scene} episode={episode} rules={rules} result={summarizeRoll(rules.example,rules.intensities)}/>
  </>;
}
