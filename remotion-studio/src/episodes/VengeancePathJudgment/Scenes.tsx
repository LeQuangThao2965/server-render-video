import React from 'react';
import {Hit, MovingFigure} from '../VengeanceFourPathsEp01/Action';
import {Figure, Ribbon} from '../VengeanceFourPathsEp01/Cast';
import {seq} from '../VengeanceFourPathsEp01/Street';
import {
  CorkboardVectorBg,
  CourtroomBg,
  CourtroomForeground,
  PrecinctBookingBg,
  PrecinctStepsBg,
  PrisonCorridorBg,
  RooftopAbyssBg,
} from './JudgmentEnvironments';
import {judgmentStage1Motion} from './motion';

type State = ReturnType<typeof judgmentStage1Motion>;
const {sin} = Math;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const SteelCuffs: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y}) rotate(-18)`}>
    <circle cx="-10" cy="0" r="6.5" fill="none" stroke="#e2e8f0" strokeWidth="3" />
    <circle cx="10" cy="0" r="6.5" fill="none" stroke="#e2e8f0" strokeWidth="3" />
    <circle cx="-10" cy="0" r="1.5" fill="#94a3b8" />
    <circle cx="10" cy="0" r="1.5" fill="#94a3b8" />
    <ellipse cx="-3" cy="0" rx="3" ry="1.8" fill="none" stroke="#cbd5e1" strokeWidth="2" />
    <ellipse cx="3" cy="0" rx="3" ry="1.8" fill="none" stroke="#cbd5e1" strokeWidth="2" />
  </g>
);

const CuffClickGlint: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  const t = (f - at) / 8;
  if (t < 0 || t >= 1) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - t} stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round">
      <line x1="-14" y1="-10" x2="-6" y2="-4" />
      <line x1="14" y1="-10" x2="6" y2="-4" />
      <line x1="-12" y1="10" x2="-5" y2="4" />
      <line x1="12" y1="10" x2="5" y2="4" />
    </g>
  );
};

export const JudgmentStage1Scenes: React.FC<{state: State; f: number}> = ({state, f}) => {
  const s = state.scene;
  const {name} = s;

  return (
    <>
      {/* J1: Rainy Brick Alley Ambush + Heavy Iron Pipe + Snap + Wall Slam */}
      {name === 'alleyAmbush' && (
        <g>
          {s.pipeSnap < 0.5 ? (
            <g>
              {f >= 56 && f <= 66 && (
                <path
                  d={`M${state.thug.j.wristR.x - 30} ${state.thug.j.wristR.y - 65} Q${state.thug.j.wristR.x + 75} ${state.thug.j.wristR.y - 45} ${state.thug.j.wristR.x + 85} ${state.thug.j.wristR.y + 15}`}
                  stroke="#93c5fd"
                  strokeWidth="18"
                  strokeLinecap="round"
                  fill="none"
                  opacity=".36"
                />
              )}
              <g transform={`translate(${state.thug.j.wristR.x} ${state.thug.j.wristR.y}) rotate(${f < 40 ? -75 : f < 56 ? -28 : 24})`}>
                <rect x="-9" y="-86" width="11" height="90" rx="4" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2.5" />
                <rect x="-6" y="-82" width="4" height="82" fill="#cbd5e1" />
                <path d="M-9 -86L3 -95L8 -89L-2 -80Z" fill="#f8fafc" />
              </g>
            </g>
          ) : (() => {
            const fallT = clamp((state.t - 78) / 14);
            const arc = fallT * fallT;
            const lx = mix(452, 335, fallT);
            const ly = mix(512, 640, arc) - 22 * sin(fallT * Math.PI);
            const lrot = mix(-38, -155, fallT);
            const rx = mix(496, 405, fallT);
            const ry = mix(516, 642, arc) - 26 * sin(fallT * Math.PI);
            const rrot = mix(42, 168, fallT);
            return (
              <g>
                <g transform={`translate(${lx} ${ly}) rotate(${lrot})`}>
                  <rect x="-27" y="-5.5" width="54" height="11" rx="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
                  <path d="M22 -5.5L27 0L22 5.5Z" fill="#f8fafc" />
                </g>
                <g transform={`translate(${rx} ${ry}) rotate(${rrot})`}>
                  <rect x="-27" y="-5.5" width="54" height="11" rx="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
                  <path d="M-22 -5.5L-27 0L-22 5.5Z" fill="#f8fafc" />
                </g>
                <Hit f={f} at={78} x={475} y={515} color="#93c5fd" />
              </g>
            );
          })()}
          {s.wallCrack > 0 && (
            <g opacity={s.wallCrack}>
              <path d="M948 505L985 470M948 505L1008 512M948 505L978 545M948 505L928 465M948 505L912 525" stroke="#93c5fd" strokeWidth="4.5" fill="none" />
              <Hit f={f} at={102} x={948} y={505} color="#bae6fd" />
            </g>
          )}
          <MovingFigure a={state.thug} f={f} />
          <MovingFigure a={state.father} f={f} />
        </g>
      )}

      {/* J2: Police Cruiser Curb */}
      {name === 'curbDrop' && (
        <g>
          <ellipse cx="770" cy="480" rx="170" ry="70" fill={s.sirenPhase > 0 ? '#ef4444' : '#3b82f6'} opacity=".18" />
          <polygon
            points={`${state.cop2.j.wristR.x},${state.cop2.j.wristR.y} ${state.cop2.j.wristR.x - 240},440 ${state.cop2.j.wristR.x - 240},645`}
            fill="#bae6fd"
            opacity=".16"
          />
          <Figure a={state.thug} f={f} />
          <SteelCuffs x={state.thug.j.wristR.x - 4} y={state.thug.j.wristR.y} />
          <Figure a={state.cop1} f={f} />
          <Figure a={state.cop2} f={f} />
          <MovingFigure a={state.father} f={f} />
        </g>
      )}

      {/* J3: Vector Investigation Corkboard + 3 Stickman Polaroids + Father Rig With Red Marker */}
      {name === 'evidenceBoard' && (
        <g>
          <CorkboardVectorBg />
          <Ribbon x={578} y={614} scale={0.60} f={f} />
          <circle cx="578" cy="604" r="6" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
          {s.redX1 > 0 && (
            <g stroke="#ef4444" strokeWidth="10" strokeLinecap="round">
              <path d={`M268 388L${268 + 112 * clamp(s.redX1 * 2)} ${388 + 118 * clamp(s.redX1 * 2)}`} />
              {s.redX1 > 0.5 && <path d={`M380 388L${380 - 112 * clamp((s.redX1 - 0.5) * 2)} ${388 + 118 * clamp((s.redX1 - 0.5) * 2)}`} />}
            </g>
          )}
          {s.redYarn > 0 && (
            <>
              <path d={`M578 596L578 ${mix(596, 554, s.redYarn)}`} stroke="#ef4444" strokeWidth="4" fill="none" />
              <circle cx="578" cy="554" r="5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
            </>
          )}
          {s.redCircle > 0 && <circle cx="828" cy="448" r="74" fill="none" stroke="#ef4444" strokeWidth="6" strokeDasharray="465" strokeDashoffset={465 * (1 - s.redCircle)} />}
          <Figure a={state.father} f={f} />
          {s.redX1 > 0 && s.redX1 < 1 && (
            <g transform={`translate(${state.father.j.wristR.x} ${state.father.j.wristR.y}) rotate(-28)`}>
              <rect x="-4" y="-5" width="32" height="10" rx="3" fill="#dc2626" stroke="#0f172a" strokeWidth="2" />
              <path d="M28 -4L38 0L28 4Z" fill="#ef4444" />
            </g>
          )}
        </g>
      )}

      {/* J4: Dawn Cargo Warehouse + Open 2-Lid Briefcase + Compact Fist Impact */}
      {name === 'warehouseBreak' && (
        <g>
          {f < 382 ? (
            <g transform={`translate(${state.villain.j.wristR.x} ${state.villain.j.wristR.y})`}>
              <rect x="-26" y="4" width="56" height="36" rx="4" fill="#334155" stroke="#fde68a" strokeWidth="2.5" />
              <path d="M-8 4V-4H10V4" fill="none" stroke="#fde68a" strokeWidth="2.5" />
              <rect x="-12" y="18" width="8" height="6" fill="#fde68a" />
              <rect x="8" y="18" width="8" height="6" fill="#fde68a" />
            </g>
          ) : (
            <g transform="translate(520 642) rotate(-14)">
              <rect x="-28" y="0" width="56" height="18" rx="3" fill="#334155" stroke="#fde68a" strokeWidth="2.2" />
              <rect x="-28" y="-18" width="56" height="16" rx="3" fill="#1e293b" stroke="#fde68a" strokeWidth="2.2" transform="rotate(-24 -28 0)" />
            </g>
          )}
          {s.papersPop > 0 &&
            seq(7).map((i) => {
              const px = 765 + (i - 2) * 24 * s.papersPop;
              const py = 540 - (i % 3) * 24 * s.papersPop + s.papersPop * 34;
              return (
                <g key={i} transform={`translate(${px} ${py}) rotate(${i * 28 + f * 6})`}>
                  <rect x="-10" y="-7" width="20" height="15" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
                  <line x1="-6" y1="-2" x2="6" y2="-2" stroke="#64748b" strokeWidth="1.2" />
                  <line x1="-6" y1="3" x2="4" y2="3" stroke="#64748b" strokeWidth="1.2" />
                </g>
              );
            })}
          <g transform="translate(779 452) scale(0.55)">
            <Hit f={f} at={382} x={0} y={0} color="#fde68a" />
          </g>
          <g transform="translate(798 464) scale(0.45)">
            <Hit f={f} at={392} x={0} y={0} color="#fbbf24" />
          </g>
          <Figure a={state.villain} f={f} />
          <Figure a={state.father} f={f} />
        </g>
      )}

      {/* J5: Precinct Booking Room — 100% Animated Stickmen + Mugshot Card + Red X #2 */}
      {name === 'cuffBooking' && (
        <g>
          <PrecinctBookingBg flash={s.mugFlash} />
          <Figure a={state.villain} f={f} />
          <SteelCuffs x={state.villain.j.wristR.x} y={state.villain.j.wristR.y} />
          <Figure a={state.cop1} f={f} />
          <CuffClickGlint f={f} at={446} x={state.villain.j.wristR.x} y={state.villain.j.wristR.y} />
          {s.mugFlash > 0 && <rect x="0" y="328" width="1074" height="358" fill="#ffffff" opacity={s.mugFlash * 0.5} />}
          {s.redX2 > 0 && (
            <g>
              <g transform="translate(365 372)">
                <rect width="116" height="138" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
                <rect x="8" y="8" width="100" height="104" fill="#0f172a" />
                {seq(5).map((l) => (
                  <line key={l} x1="12" y1={24 + l * 18} x2="104" y2={24 + l * 18} stroke="#334155" strokeWidth="1" />
                ))}
                <circle cx="58" cy="48" r="20" fill="#1e293b" stroke="#fde68a" strokeWidth="2" />
                <rect x="43" y="43" width="12" height="7" fill="none" stroke="#fde68a" strokeWidth="2" />
                <rect x="61" y="43" width="12" height="7" fill="none" stroke="#fde68a" strokeWidth="2" />
                <path d="M26 112Q58 68 90 112Z" fill="#1f2e3d" stroke="#fde68a" strokeWidth="2" />
                <rect x="28" y="118" width="60" height="14" rx="2" fill="#1e293b" />
                <text x="58" y="129" textAnchor="middle" fill="#fde68a" fontFamily="monospace" fontSize="10" fontWeight="bold">
                  BK-02
                </text>
              </g>
              <g stroke="#ef4444" strokeWidth="10" strokeLinecap="round">
                <path d={`M376 382L${376 + 94 * clamp(s.redX2 * 2)} ${382 + 114 * clamp(s.redX2 * 2)}`} />
                {s.redX2 > 0.5 && <path d={`M470 382L${470 - 94 * clamp((s.redX2 - 0.5) * 2)} ${382 + 114 * clamp((s.redX2 - 0.5) * 2)}`} />}
              </g>
            </g>
          )}
          <Figure a={state.father} f={f} />
        </g>
      )}

      {/* J6 & J7: Stormy Rooftop Cliff + Abyss Dangle + Red Ribbon Choice */}
      {(name === 'rooftopFight' || name === 'rooftopDangle') && (
        <g>
          <RooftopAbyssBg glassBreak={s.glassBreak} f={f} />
          {s.lightning > 0 && <rect x="0" y="328" width="1074" height="358" fill="#e0f2fe" opacity={s.lightning * 0.2} />}
          {name === 'rooftopFight' && s.glassBreak > 0 &&
            seq(8).map((i) => (
              <path
                key={i}
                d="M0 -8L7 3L-5 8Z"
                fill="#bae6fd"
                opacity={1 - s.glassBreak * 0.75}
                transform={`translate(${580 + sin(i * 37) * 65 * s.glassBreak} ${540 + 110 * s.glassBreak * s.glassBreak}) rotate(${i * 40 + f * 12})`}
              />
            ))}
          <g transform="translate(559 452) scale(0.55)">
            <Hit f={f} at={548} x={0} y={0} color="#e0f2fe" />
            <Hit f={f} at={556} x={0} y={0} color="#bae6fd" />
          </g>
          <Figure a={state.villain} f={f} />
          <Figure a={state.father} f={f} />
          {name === 'rooftopDangle' && f >= 600 && f < 644 && (
            <Ribbon x={state.father.j.wristL.x} y={state.father.j.wristL.y + 8} scale={0.48} f={f} />
          )}
        </g>
      )}

      {/* J8: Precinct Steps + 2 Cops + Rear-Cuff Escort Grip + Handcuffed Boss */}
      {name === 'precinctWalk' && (
        <g>
          <PrecinctStepsBg />
          <Figure a={state.cop1} f={f} />
          <Figure a={state.villain} f={f} />
          <SteelCuffs x={state.villain.j.wristR.x} y={state.villain.j.wristR.y} />
          <Figure a={state.cop2} f={f} />
          <Figure a={state.father} f={f} />
        </g>
      )}

      {/* J9: Mahogany Courtroom — Judge Behind Bench + Downward Gavel + 3 Flinching Defendants */}
      {name === 'courtGavel' && (
        <g>
          <CourtroomBg />
          <Figure a={state.courtJudge} f={f} />
          <Figure a={state.bailiff} f={f} />
          <Figure a={state.villain} f={f} />
          <Figure a={state.dockBroker} f={f} />
          <Figure a={state.dockThug} f={f} />
          <CourtroomForeground />
          {/* Gavel parented directly to Judge's right wrist (0px gap!) */}
          <g transform={`translate(${state.courtJudge.j.wristR.x} ${state.courtJudge.j.wristR.y}) rotate(${s.gavelBodyDeg})`}>
            <rect x="0" y="-6" width="58" height="11" rx="3" fill="#92400e" stroke="#fde68a" strokeWidth="2" />
            <rect x="44" y="-22" width="26" height="40" rx="4" fill="#b45309" stroke="#fde68a" strokeWidth="2.5" />
          </g>
          <g transform="translate(476 492) scale(0.42)">
            <Hit f={f} at={780} x={0} y={0} color="#fde68a" />
          </g>
          {f >= 780 && (
            <g transform="translate(555 462) rotate(-5)">
              <rect x="-86" y="-24" width="172" height="42" fill="#09050a" stroke="#ef4444" strokeWidth="4" />
              <text x="0" y="6" textAnchor="middle" fill="#ef4444" fontFamily="Anton, sans-serif" fontSize="29" fontWeight="bold">
                GUILTY
              </text>
            </g>
          )}
        </g>
      )}

      {/* J10: Cold Steel Prison Corridor — Framed Iron Gate + 3 Distinct Reactive Prisoners */}
      {name === 'prisonBars' && (
        <g>
          <PrisonCorridorBg />
          <Figure a={state.cagedThug} f={f} />
          <Figure a={state.villain} f={f} />
          <Figure a={state.cagedBroker} f={f} />
          {/* Heavy Framed Iron Gate dropping vertically from ceiling flush to concrete floor */}
          <g transform={`translate(0 ${s.barsY})`}>
            <rect x="448" y="334" width="586" height="16" fill="#334155" />
            <rect x="448" y="488" width="586" height="12" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="448" y="640" width="586" height="14" fill="#334155" />
            {seq(10).map((i) => (
              <rect key={i} x={462 + i * 62} y="334" width="13" height="320" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
            ))}
            <rect x="498" y="480" width="32" height="28" rx="3" fill="#475569" stroke="#0f172a" strokeWidth="2" />
          </g>
          <g transform="translate(740 648) scale(0.45)">
            <Hit f={f} at={842} x={0} y={0} color="#e2e8f0" />
          </g>
          <Figure a={state.father} f={f} />
          <line
            x1={state.father.j.wristR.x}
            y1={state.father.j.wristR.y}
            x2={state.father.j.wristR.x + 10}
            y2={state.father.j.wristR.y + 18}
            stroke="#ff4361"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <Ribbon x={state.father.j.wristR.x + 10} y={state.father.j.wristR.y + 22} scale={0.42} f={f} />
        </g>
      )}
    </>
  );
};
