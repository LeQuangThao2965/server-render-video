import React from 'react';
import type {Caption} from '@remotion/captions';
import captions from './captions.json';
import {ease,pathCards,textLane,labelY} from './choreography';
const white='#fff8ec', red='#ff3654',gold='#ffdc82';
export const heading='Eclipse Display, sans-serif';
export const copy='Eclipse Sans, sans-serif';
const cues:Caption[]=captions;
export const line=(f:number)=>cues.find(c=>f*1000/30>=c.startMs&&f*1000/30<c.endMs)?.text??'';
export const stampScale=(age:number)=>.83+.17*ease(age,0,5)+.04*Math.sin(Math.PI*ease(age,0,10));

export const OpeningType:React.FC<{f:number}>=({f})=>{
  const text=line(f);
  if(!text)return null;
  const words=text.toUpperCase().split(' ');
  const last=words.pop();
  return <g opacity={1-ease(f,135,149)} transform={f<90?undefined:'translate(90 -2) scale(.82)'} textAnchor="middle" fontFamily={heading} fill={white}
    stroke="#030714" strokeWidth="7" paintOrder="stroke" strokeLinejoin="round">
    <text x="505" y="234" fontSize="78" letterSpacing="2">{words.join(' ')}</text>
    <text x="505" y="358" fontSize="133" letterSpacing="3" fill={f<90?red:gold}>{last}</text>
  </g>;
};

export const Surround:React.FC<{f:number}>=({f})=>{
  return <svg width="1080" height="1920">
    <defs>
      <radialGradient id="surround"><stop stopColor="#351326"/><stop offset="1" stopColor="#060817"/></radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#surround)"/>
    <g opacity=".18" fill="none" stroke="#d37f68" transform={`translate(489 955) rotate(${-f*.13})`}>
      {[727,775,798,904].map(r=><circle key={r} r={r} strokeWidth={r===775?18:2} strokeDasharray={r===775?'2 36':'none'}/>)}
      {Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${30*i})`} d="M0 -780V-918L10 -798Z"/>)}
    </g>
  </svg>;
};

const glyphs=[
  <path key="skull" fillRule="evenodd" d="M-9 10V4A14 14 0 1 1 9 4V10H5V6H2V10H-2V6H-5V10ZM-10 -5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M2 -5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/>,
  <path key="scale" d="M0 -16V13M-10 13H10M-16 -10H16M-12 -10L-19 4H-5ZM12 -10L5 4H19Z" fill="none" stroke="currentColor" strokeWidth="3"/>,
  <path key="eye" fillRule="evenodd" d="M-21 0Q0 -24 21 0Q0 24 -21 0M-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/>,
  <path key="back" d="M-13 -6A14 14 0 1 1 -12 7 M-14 -17V-5H-2" fill="none" stroke="currentColor" strokeWidth="4"/>,
];

export const Lettering:React.FC<{idx:number;f:number}>=({idx,f})=>{
  const {accentColor:accent,label,stampFrame:at,stampText}=pathCards[idx];
  const age=f-at!;
  // Keep the Witness's eyes clear on the side-tracking shots.
  const labelTop=labelY(idx,f);
  return <g transform={`translate(0 ${labelTop})`} opacity={ease(f,159,165)*(1-ease(f,idx===3?876:883,idx===3?884:895))}>
    <circle cx={textLane.x+18} cy="40" r="10" fill={accent} stroke="#040716" strokeWidth="5"/>
    <text x={textLane.x+39} y="57" fontFamily={heading} fontSize="43" letterSpacing="1.4" stroke="#030712" strokeWidth="8" paintOrder="stroke" strokeLinejoin="round" fill={accent}>{label}</text>
    {age>=0&&<g transform={`translate(${textLane.stampX} ${textLane.stampY}) rotate(-2) scale(${textLane.stampScale*stampScale(age)})`} color={accent} fill={accent} aria-label={stampText}>
      <path d="M-267 -34H272L261 34H-278Z" fill="#050814" stroke={accent} strokeWidth="4"/>
      <text x="-20" y="17" fill={white} fontFamily={heading} fontSize="45" textAnchor="middle" letterSpacing="1.2">{stampText!.split(' ').slice(0,-1).join(' ')}</text>
      <g transform="translate(220 0) scale(1.25)">{glyphs[idx]}</g>
    </g>}
  </g>;
};
