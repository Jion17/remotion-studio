import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import type {Scene,Storyboard} from '../types/storyboard';
import {CharacterComponent,CHARACTER_VIEWBOX} from '../components/Character';
import {getWords} from './Explainer';
import {DiagramRenderer,isDiagram} from '../components/diagram/DiagramRenderer';
import {VisualElementRenderer} from '../components/SceneElements';
import {motionAt} from '../templates/motion';

const INK='#d7edff', PAPER='#163d72', LINE='#9ec8f5';

/**
 * Lembar cyanotype. Isi adegan digambar oleh mesin diagram bersama (Flow, Compare,
 * Bars, List, Timeline, Scene) supaya tiap jenis narasi punya bentuk sendiri —
 * bukan daftar bernomor yang sama untuk semua.
 *
 * Maskot hanya tampil bila scene memang tentang si narator (`focus === 'character'`).
 * Saat scene membahas bendanya sendiri, ilustrasi memakai seluruh bingkai.
 */
export function BlueprintScene({scene,mascot,faceless=false}:{scene:Scene;mascot:Storyboard['metadata']['mascot'];faceless?:boolean}){
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig();
 const t=frame/fps, portrait=height>width;
 const words=getWords(scene);
 const active=words.filter(w=>w.start<=t).slice(-5).map(w=>w.word).join(' ');
 const speechEnd=Math.max(1.5,scene.audioEnd-scene.audioStart);
 const diagram=scene.visuals.find(isDiagram);
 const skill={pack:'Lemo-Opuscar',style:'blueprint'};
 const motion=motionAt(skill,t,scene.duration,0);
 const solo=faceless||scene.focus==='visual';
 const unit=(portrait?1:.8)*(solo?1:.8);
 const h=portrait?height*.40:height*.61;
 const vars={'--brand-accent':INK,'--brand-background':PAPER,'--brand-text':INK,
   '--brand-primary':LINE,'--brand-secondary':LINE} as React.CSSProperties;
 return <AbsoluteFill style={{...vars,background:PAPER,color:INK,fontFamily:'monospace, "Noto Emoji"',padding:portrait?55:50,boxSizing:'border-box'}}>
 <AbsoluteFill style={{opacity:.24,backgroundImage:'linear-gradient(#a9d3fa 1px,transparent 1px),linear-gradient(90deg,#a9d3fa 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>
 <AbsoluteFill style={{border:`4px solid ${INK}`,inset:24,width:'auto',height:'auto',pointerEvents:'none'}}/>
 <div style={{position:'relative',fontSize:portrait?30:24,letterSpacing:5}}>FIG. {scene.id.replace(/\D/g,'')||'01'} <span style={{float:'right'}}>BLUEPRINT · {Math.round(t*10)/10}s</span></div>
 <div style={{position:'absolute',top:portrait?118:100,left:solo?60:portrait?60:width*.40,right:60,
   height:portrait?(solo?height*.76:height*.42):height*.60,
   display:'flex',flexWrap:'wrap',alignItems:'center',alignContent:'center',justifyContent:'center',
   gap:26*unit,...motion?.visual}}>
  {diagram
   ? <DiagramRenderer skill={skill} element={diagram} words={words} speechEnd={speechEnd}
       frame={frame} fps={fps} unit={unit} vertical={portrait}/>
   : scene.visuals.map((v,i)=><VisualElementRenderer key={i} element={v} frame={frame} fps={fps}
       delayFrames={Math.round(.25*fps)+i*9} unit={unit}/>)}
 </div>
 {!solo && <svg viewBox={CHARACTER_VIEWBOX} width={h*.75} height={h} style={{position:'absolute',left:portrait?'6%':'4%',bottom:portrait?'13%':'14%',filter:'grayscale(1) brightness(1.7) contrast(1.8)'}}><CharacterComponent mascot={mascot} character={scene.character} frame={frame} fps={fps} isTalking={scene.character.action==='talk'} motion={motion} scale={1}/></svg>}
 <div style={{position:'absolute',bottom:portrait?100:65,left:65,right:65,minHeight:portrait?130:75,borderTop:`3px solid ${INK}`,paddingTop:15,fontSize:portrait?50:34,fontWeight:700,lineHeight:1.25}}>{active}</div>
 </AbsoluteFill>;
}
