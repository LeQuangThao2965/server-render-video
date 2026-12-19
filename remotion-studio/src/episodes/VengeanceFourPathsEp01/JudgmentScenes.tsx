import React from 'react';
import {MovingFigure, Hit} from './Action';
import {Ribbon} from './Cast';
import {evalPanels, clamp} from './choreography';
import {seq} from './Street';

type State=ReturnType<typeof evalPanels>;
type Props={p:State;f:number};
const {sin,cos}=Math;

export const JudgmentScenes:React.FC<Props>=({p,f})=>{
  const s=p.judgmentScene;
  const {name}=s;

  const isAlley=name==='alleyAmbush'||name==='alleyBreak';
  const isCurb=name==='curbDrop';
  const isBoard=name==='evidenceBoard';
  const isWarehouse=name==='warehouseHunt'||name==='warehouseBreak';
  const isCuff=name==='cuffBooking';
  const isRooftop=name==='rooftopArrive'||name==='rooftopEdge';
  const isPrecinct=name==='precinctDrag';
  const isCourt=name==='courtGavel';
  const isPrison=name==='prisonBars';

  return <>
    {/* 1-2: Rainy Brick Alley */}
    {isAlley&&<g>
      <rect x="-640" y="250" width="2354" height="400" fill="#0b1526" opacity=".88"/>
      {seq(14).map(i=><path key={i} d={`M-640 ${300+i*25}H1720`} stroke="#1e293b" strokeWidth="2"/>)}
      <rect x="755" y="280" width="380" height="370" fill="#162032" stroke="#334155" strokeWidth="4"/>
      <rect x="110" y="540" width="120" height="110" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="3"/>
      {s.crowbarSnap<0.5
        ?<path d={`M${p.culprit.j.wristR.x} ${p.culprit.j.wristR.y}l-45 -35l-12 8`} stroke="#cbd5e1" strokeWidth="6" fill="none" strokeLinecap="round"/>
        :<g><path d="M475 510l-35 -20M515 518l32 -18" stroke="#e2e8f0" strokeWidth="5"/><Hit f={f} at={242} x={495} y={512} color="#93c5fd"/></g>}
      {s.wallCrack>0&&<g opacity={s.wallCrack}>
        <path d="M758 470L790 445M758 470L810 475M758 470L785 505M758 470L742 435" stroke="#93c5fd" strokeWidth="4" fill="none"/>
        <Hit f={f} at={262} x={758} y={470} color="#bae6fd"/>
      </g>}
      <MovingFigure a={p.culprit} f={f}/><MovingFigure a={p.judge} f={f}/>
    </g>}

    {/* 3: Police Cruiser Curb */}
    {isCurb&&<g>
      <rect x="-640" y="310" width="2354" height="340" fill="#091529" opacity=".82"/>
      <ellipse cx="780" cy="540" rx="260" ry="110" fill={s.sirenPhase>0?'#ef4444':'#3b82f6'} opacity=".26"/>
      <g transform="translate(690 548)">
        <path d="M0 70H260L245 30L190 25L155 0H65L35 28L0 35Z" fill="#0f172a" stroke="#e2e8f0" strokeWidth="3"/>
        <rect x="85" y="-8" width="52" height="10" rx="3" fill={s.sirenPhase>0?'#ef4444':'#3b82f6'}/>
        <circle cx="55" cy="74" r="24" fill="#020617" stroke="#94a3b8" strokeWidth="4"/>
        <circle cx="205" cy="74" r="24" fill="#020617" stroke="#94a3b8" strokeWidth="4"/>
      </g>
      <rect x="705" y="568" width="38" height="10" fill="#fde68a"/>
      <MovingFigure a={p.culprit} f={f}/><MovingFigure a={p.judge} f={f}/>
    </g>}

    {/* 4: Warm Investigation Corkboard (Red X #1) */}
    {isBoard&&<g>
      <rect x="-640" y="250" width="2354" height="440" fill="#1e1510"/>
      <polygon points="540,280 260,650 820,650" fill="#fbbf24" opacity=".14"/>
      <rect x="260" y="355" width="560" height="270" rx="8" fill="#2c1e16" stroke="#b45309" strokeWidth="5"/>
      {[0,1,2].map(idx=><g key={idx} transform={`translate(${310+idx*175} 395)`}>
        <rect width="110" height="135" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/>
        <circle cx="55" cy="48" r="20" fill="#1e293b"/>
        <path d="M25 125Q55 75 85 125Z" fill="#1e293b"/>
      </g>)}
      <Ribbon x={540} y={580} scale={0.65} f={f}/>
      {s.redX1>0&&<g stroke="#ef4444" strokeWidth="10" strokeLinecap="round">
        <path d={`M320 405L${320+90*clamp(s.redX1*2)} ${405+115*clamp(s.redX1*2)}`}/>
        {s.redX1>0.5&&<path d={`M410 405L${410-90*clamp((s.redX1-0.5)*2)} ${405+115*clamp((s.redX1-0.5)*2)}`}/>}
      </g>}
      {s.redYarn>0&&<path d={`M540 570L${mix(540,540,s.redYarn)} ${mix(570,470,s.redYarn)}`} stroke="#ef4444" strokeWidth="4" fill="none"/>}
      {s.redCircle>0&&<circle cx="715" cy="462" r="62" fill="none" stroke="#ef4444" strokeWidth="6" strokeDasharray="390" strokeDashoffset={390*(1-s.redCircle)}/>}
    </g>}

    {/* 5-6: Golden Dawn Cargo Warehouse */}
    {isWarehouse&&<g>
      <rect x="-640" y="250" width="2354" height="400" fill="#12242c" opacity=".9"/>
      <polygon points="140,280 280,280 460,650 220,650" fill="#fbbf24" opacity=".14"/>
      <polygon points="560,280 700,280 880,650 640,650" fill="#fbbf24" opacity=".12"/>
      <rect x="-240" y="450" width="260" height="200" fill="#1e3a46" stroke="#38bdf8" strokeWidth="3"/>
      <rect x="820" y="430" width="280" height="220" fill="#1e3a46" stroke="#f59e0b" strokeWidth="3"/>
      <path d="M620 260V410" stroke="#94a3b8" strokeWidth="5"/>
      <rect x="635" y="575" width="75" height="75" fill="#78350f" stroke="#f59e0b" strokeWidth="3" opacity={1-s.crateSmash*0.7}/>
      {s.briefcasePop>0&&seq(5).map(i=><rect key={i} x={520+i*24*s.briefcasePop} y={530-i*18*s.briefcasePop} width="22" height="16" fill="#f8fafc" transform={`rotate(${i*22} ${520+i*24} 530)`}/>)}
      {s.crateSmash>0&&<Hit f={f} at={498} x={660} y={590} color="#fde68a"/>}
      <MovingFigure a={p.culprit} f={f}/><MovingFigure a={p.judge} f={f}/>
    </g>}

    {/* 7: Steel-Blue Cuff Booking + Red X #2 */}
    {isCuff&&<g>
      <rect x="-640" y="250" width="2354" height="440" fill="#0d1e38"/>
      {seq(8).map(i=><path key={i} d={`M240 ${375+i*35}H840`} stroke="#64748b" strokeWidth="2" opacity=".4"/>)}
      <g transform="translate(540 480)">
        <circle cx={-85+s.cuffClamp*32} cy="0" r="46" fill="none" stroke="#e2e8f0" strokeWidth="14"/>
        <circle cx={85-s.cuffClamp*32} cy="0" r="46" fill="none" stroke="#e2e8f0" strokeWidth="14"/>
        <path d={`M${-39+s.cuffClamp*32} 0H${39-s.cuffClamp*32}`} stroke="#94a3b8" strokeWidth="8"/>
      </g>
      <Hit f={f} at={556} x={540} y={480} color="#bae6fd"/>
      {s.mugFlash>0&&<rect x="-640" y="250" width="2354" height="440" fill="#ffffff" opacity={s.mugFlash*0.65}/>}
      {s.redX2>0&&<g stroke="#ef4444" strokeWidth="18" strokeLinecap="round" opacity=".9">
        <path d={`M380 350L${380+320*clamp(s.redX2*2)} ${350+260*clamp(s.redX2*2)}`}/>
        {s.redX2>0.5&&<path d={`M700 350L${700-320*clamp((s.redX2-0.5)*2)} ${350+260*clamp((s.redX2-0.5)*2)}`}/>}
      </g>}
    </g>}

    {/* 8-9: Stormy Midnight Rooftop & Glass Ledge */}
    {isRooftop&&<g>
      <rect x="-640" y="250" width="2354" height="400" fill="#0c0a20" opacity=".85"/>
      {seq(14).map(i=><rect key={i} x={-400+i*140} y={460-(i*47%110)} width="95" height="190" fill="#070514" opacity=".7"/>)}
      {s.lightning>0&&<g opacity={s.lightning}>
        <rect x="-640" y="250" width="2354" height="400" fill="#e0f2fe" opacity=".25"/>
        <path d="M520 260L475 370L535 385L485 510" stroke="#ffffff" strokeWidth="7" fill="none"/>
      </g>}
      <rect x="740" y="545" width="220" height="105" fill="#1e293b" opacity={1-s.glassBreak*0.6}/>
      {s.glassBreak>0&&seq(12).map(i=><path key={i} d="M0 -14L12 4L-8 14Z" fill="#bae6fd" opacity={1-s.glassBreak*0.7}
        transform={`translate(${730+sin(i*37)*120*s.glassBreak} ${520+110*s.glassBreak*s.glassBreak}) rotate(${i*40+f*12})`}/>)}
      {name==='rooftopEdge'&&f>=675&&<Ribbon x={p.judge.j.wristR.x+16} y={p.judge.j.wristR.y-10} scale={0.62} f={f}/>}
      <Hit f={f} at={658} x={555} y={500} color="#e0f2fe"/>
      <Hit f={f} at={670} x={715} y={515} color="#bae6fd"/>
      <MovingFigure a={p.culprit} f={f}/><MovingFigure a={p.judge} f={f}/>
    </g>}

    {/* 10: Precinct Steps & Press Flashes */}
    {isPrecinct&&<g>
      <rect x="-640" y="250" width="2354" height="400" fill="#0a162b" opacity=".88"/>
      <ellipse cx="260" cy="540" rx="220" ry="110" fill={s.sirenPhase>0?'#ef4444':'#3b82f6'} opacity=".25"/>
      {s.pressFlash>0&&<polygon points="880,540 520,380 520,650" fill="#ffffff" opacity=".45"/>}
      <MovingFigure a={p.culprit} f={f}/><MovingFigure a={p.judge} f={f}/>
    </g>}

    {/* 11: Mahogany Courtroom Gavel & Golden Scales */}
    {isCourt&&<g>
      <rect x="-640" y="250" width="2354" height="440" fill="#1f110d"/>
      <g transform="translate(540 480)">
        <path d="M0 -85V35M-65 -55H65M-65 -55L-82 -10H-48ZM65 -55L48 -10H82Z" stroke="#fbbf24" strokeWidth="4" fill="none" opacity=".75"/>
        <rect x="-55" y="48" width="110" height="22" rx="4" fill="#78350f" stroke="#fde68a" strokeWidth="3"/>
        <g transform={`translate(25 46) rotate(${-58*(1-s.gavelProgress)})`}>
          <path d="M-95 -12H0V8H-95Z" fill="#92400e" stroke="#fde68a" strokeWidth="2"/>
          <rect x="-25" y="-36" width="46" height="68" rx="6" fill="#b45309" stroke="#fde68a" strokeWidth="3"/>
        </g>
        <Hit f={f} at={789} x={0} y={48} color="#fde68a"/>
        {f>=789&&<g transform="translate(0 -12) rotate(-6)">
          <rect x="-90" y="-26" width="180" height="44" fill="#09050a" stroke="#ef4444" strokeWidth="4"/>
          <text x="0" y="6" textAnchor="middle" fill="#ef4444" fontFamily="Anton, sans-serif" fontSize="30" fontWeight="bold">GUILTY</text>
        </g>}
      </g>
    </g>}

    {/* 12: Cold Steel Prison Corridor (All 3 Villains Caged, Upright Judge Outside) */}
    {isPrison&&<g>
      <rect x="-640" y="250" width="2354" height="400" fill="#091322" opacity=".9"/>
      {/* Thug #1 slumped & Broker #2 crouched inside cell */}
      <g transform="translate(560 650)" stroke="#64748b" strokeWidth="10" fill="none" strokeLinecap="round">
        <path d="M-25 0H15L0 -35V-80"/><circle cx="0" cy="-95" r="16" fill="#1e293b"/>
      </g>
      <g transform="translate(830 650)" stroke="#94a3b8" strokeWidth="10" fill="none" strokeLinecap="round">
        <path d="M-25 0H15L0 -38V-82"/><circle cx="0" cy="-98" r="16" fill="#1e293b"/>
      </g>
      <MovingFigure a={p.culprit} f={f}/>
      {/* Heavy Iron Bars slamming across cell */}
      <g transform={`translate(${mix(420,0,s.barsClose)} 0)`}>
        <rect x="495" y="275" width="490" height="16" fill="#334155"/>
        <rect x="495" y="638" width="490" height="16" fill="#334155"/>
        {seq(7).map(i=><rect key={i} x={515+i*72} y="275" width="14" height="375" fill="#94a3b8" stroke="#0f172a" strokeWidth="2"/>)}
      </g>
      <Hit f={f} at={822} x={505} y={480} color="#e2e8f0"/>
      <MovingFigure a={p.judge} f={f}/>
    </g>}

    {s.cutFlash>0&&<rect x="-640" y="250" width="2354" height="440" fill="#020617" opacity={s.cutFlash*0.45}/>}
  </>;
};

function mix(a:number,b:number,t:number){return a+(b-a)*t;}
