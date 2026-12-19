import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {z} from 'zod';
import {CinematicAtmosphereOverlay} from '../../lib/gauntlet';
import {panels} from '../VengeanceFourPathsEp01/choreography';
import {seq} from '../VengeanceFourPathsEp01/Street';
import {heading} from '../VengeanceFourPathsEp01/Titles';
import {judgmentStage1CameraAt} from './camera';
import {judgmentStage1Motion} from './motion';
import {JudgmentStage1Scenes} from './Scenes';

export const vengeancePathJudgmentSchema = z.object({});

const {cos, sin} = Math;

const BG_MAP: Record<string, string> = {
  alleyAmbush: 'vengeance/judgment/bg_j1_alley.png',
  curbDrop: 'vengeance/judgment/bg_j2_curb.png',
  warehouseBreak: 'vengeance/judgment/bg_j4_warehouse.png',
};

export const JudgmentStrip: React.FC<{f: number}> = ({f}) => {
  const state = judgmentStage1Motion(f);
  const cam = judgmentStage1CameraAt(f, state);
  const sky = cam.sky;
  const sceneH = cam.h;
  const road = sceneH - sky - 650;
  const color = panels.rim[1];
  const bgFile = BG_MAP[state.scene.name];
  const bgUrl = bgFile ? staticFile(bgFile) : null;
  const stampAge = f - 862;

  return (
    <svg viewBox={`0 ${-sky} ${panels.width} ${sceneH}`} width="100%" height="100%" style={{display: 'block'}}>
      <g transform={`translate(537 ${-sky + sceneH / 2}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
        {bgUrl && <image href={bgUrl} x="0" y="328" width="1074" height="358" preserveAspectRatio="xMidYMid slice" />}
        <defs>
          <radialGradient id="j3light">
            <stop stopColor={color} />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="j3wet" x2="0" y2="1">
            <stop stopColor="#fff" stopOpacity=".24" />
            <stop offset=".53" stopColor="#fff" stopOpacity=".06" />
            <stop offset=".9" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="j3reflection" maskUnits="userSpaceOnUse" x="-640" y="657" width={panels.width + 1280} height={road + 320}>
            <rect x="-640" y="657" width={panels.width + 1280} height={road + 320} fill="url(#j3wet)" />
            {seq(58).map((k) => (
              <path
                key={k}
                d={`M${((k * 183) % 2354) - 640 + 9 * cos(k + f * 0.1)} ${659 + ((k * 31) % road)}h${93 + ((k * 81) % 171)}`}
                stroke="black"
                strokeWidth={2 + (k % 5)}
              />
            ))}
          </mask>
        </defs>
        <g id="j3actors">
          <JudgmentStage1Scenes state={state} f={f} />
        </g>
        {state.scene.hasWetFloor && (
          <g mask="url(#j3reflection)">
            <use href="#j3actors" transform="translate(0 1098) scale(1 -.68)" />
          </g>
        )}
        {state.scene.hasWetFloor &&
          seq(19).map((n) => (
            <path
              key={n}
              d={`M${((n * 129) % 2200) - 580 + 7 * sin(n + f * 0.079)} ${665 + ((n * 47) % (road - 16))}h${17 + ((n * 7) % 93)}`}
              stroke={color}
              strokeWidth={(n % 3) + 1}
              opacity={0.12 + 0.1 * sin(n + f * 0.14)}
            />
          ))}
        <g transform={`translate(-640 ${-sky - 420})`}>
          <CinematicAtmosphereOverlay
            idPrefix="j3atm"
            width={panels.width + 1280}
            height={sceneH + 700}
            frame={f}
            mood="interrogation-spotlight"
            rain={state.scene.hasWetFloor}
            particles="none"
          />
        </g>
      </g>
      <g transform={`translate(0 ${-sky}) scale(0.75)`}>
        <circle cx={34} cy="34" r="10" fill={color} stroke="#040716" strokeWidth="5" />
        <text x={55} y="51" fontFamily={heading} fontSize="43" letterSpacing="1.4" stroke="#030712" strokeWidth="8" paintOrder="stroke" strokeLinejoin="round" fill={color}>
          JUDGMENT
        </text>
        {stampAge >= 0 && (
          <g transform="translate(537 52) rotate(-2) scale(0.42)" color={color} fill={color}>
            <path d="M-267 -34H272L261 34H-278Z" fill="#050814" stroke={color} strokeWidth="4" />
            <text x="-20" y="17" fill="#fff8ec" fontFamily={heading} fontSize="45" textAnchor="middle" letterSpacing="1.2">
              EXPOSED IN FEAR
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};

export const VengeancePathJudgment: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#03050a'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 364, border: '3px solid #03050a', boxSizing: 'border-box', overflow: 'hidden', backgroundColor: '#0b1224'}}>
        {Object.values(BG_MAP)
          .filter((v, i, a) => a.indexOf(v) === i)
          .map((p) => (
            <Img key={p} src={staticFile(p)} style={{display: 'none'}} />
          ))}
        <JudgmentStrip f={f} />
      </div>
    </AbsoluteFill>
  );
};
