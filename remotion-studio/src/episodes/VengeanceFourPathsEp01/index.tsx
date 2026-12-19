import React, {useEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {z} from 'zod';
import {QuadGauntletStage} from '../../lib/gauntlet';
import {evalPanels, panelRect, pathCards} from './choreography';
import {Finale} from './Finale';
import {Opening} from './Street';
import {Ascension, Haunting, Judgment, Wrath} from './Realities';
import {Surround} from './Titles';

export const vengeanceFourPathsSchema=z.object({});
let ready:Promise<void[]>|undefined;
const loadFonts=()=>ready??=Promise.all([
  ['Eclipse Display','Anton-Regular'],['Eclipse Sans','BarlowCondensed-SemiBold'],
].map(async ([family,file])=>{
  const font=await new FontFace(family,`url("${staticFile('vengeance/fonts/'+file+'.ttf')}")`).load();
  document.fonts.add(font);
}));

export const VengeanceFourPathsEp01:React.FC=()=>{
  const f=useCurrentFrame();
  const [handle]=useState(()=>delayRender('Load local episode typefaces'));
  useEffect(()=>{loadFonts().then(()=>continueRender(handle)).catch(cancelRender);},[handle]);
  const p=evalPanels(f);
  return <AbsoluteFill>
    <QuadGauntletStage layout="rows-4" panels={pathCards} act1FullScreen={<Opening frame={f}/>}
      splitStartFrame={140} splitDuration={25} mergeStartFrame={900} mergeDuration={179} totalDurationSeconds={36}
      artwork={{panelRect,surround:<Surround f={f}/>,takeover:true,rewind:()=><Finale f={f}/>}}>
      <Wrath p={p} f={f}/><Judgment p={p} f={f}/><Haunting p={p} f={f}/><Ascension p={p} f={f}/>
    </QuadGauntletStage>
    {f>=873&&f<900&&<Finale f={f}/>} 
  </AbsoluteFill>;
};
