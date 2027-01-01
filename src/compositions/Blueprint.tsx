import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import type {Scene,Storyboard} from '../types/storyboard';
import {CharacterComponent,CHARACTER_VIEWBOX} from '../components/Character';
import {getWords} from './Explainer';
import {motionAt} from '../templates/motion';

export function BlueprintScene({scene,mascot}:{scene:Scene;mascot:Storyboard['metadata']['mascot']}){
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig();
 const t=frame/fps, portrait=height>width;
 const words=getWords(scene);
 const active=words.filter(w=>w.start<=t).slice(-5).map(w=>w.word).join(' ');
 const items=scene.visuals.flatMap(v=>v.items?.length?v.items.map(i=>({label:i.label,value:i.value,cue:i.cue})): [{label:v.content,value:v.value,cue:undefined}]).filter(i=>i.label).slice(0,5);
 const skill={pack:'Lemo-Opuscar',style:'blueprint'};
 const motion=motionAt(skill,t,scene.duration,0);
 const appear=(cue:string|undefined,i:number)=>cue ? (words.find(w=>w.word.toLocaleLowerCase('id-ID').replace(/[^\p{L}\p{N}]/gu,'')===cue.toLocaleLowerCase('id-ID').replace(/[^\p{L}\p{N}]/gu,''))?.start ?? i*.38) : i*.38;
 const ink='#d7edff',paper='#163d72';
 const h=portrait?height*.29:height*.61;
 return <AbsoluteFill style={{background:paper,color:ink,fontFamily:'monospace',padding:portrait?55:50,boxSizing:'border-box'}}>
 <AbsoluteFill style={{opacity:.24,backgroundImage:'linear-gradient(#a9d3fa 1px,transparent 1px),linear-gradient(90deg,#a9d3fa 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>
 <AbsoluteFill style={{border:'4px solid #d7edff',inset:24,width:'auto',height:'auto',pointerEvents:'none'}}/>
 <div style={{position:'relative',fontSize:portrait?30:24,letterSpacing:5}}>FIG. {scene.id.replace(/\D/g,'')||'01'} <span style={{float:'right'}}>BLUEPRINT · {Math.round(t*10)/10}s</span></div>
 <div style={{position:'absolute',top:portrait?120:105,left:portrait?65:width*.4,right:55,fontSize:portrait?38:30,lineHeight:1.4}}>
 {items.map((item,i)=><div key={i} style={{borderBottom:'2px dashed #b4daff',padding:'18px 0',opacity:t>=appear(item.cue,i)?1:.1,transform:`translateX(${t>=appear(item.cue,i)?0:30}px)`}}><span style={{border:'2px solid #d7edff',borderRadius:'50%',padding:'4px 12px',marginRight:22}}>{i+1}</span>{item.label}{item.value!=null&&<strong style={{float:'right'}}>{item.value}</strong>}</div>)}
 </div>
 <svg viewBox={CHARACTER_VIEWBOX} width={h*.75} height={h} style={{position:'absolute',left:portrait?'12%':'4%',bottom:portrait?'19%':'14%',filter:'grayscale(1) brightness(1.7) contrast(1.8)'}}><CharacterComponent mascot={mascot} character={scene.character} frame={frame} fps={fps} isTalking={scene.character.action==='talk'} motion={motion} scale={1}/></svg>
 <div style={{position:'absolute',bottom:portrait?100:65,left:65,right:65,minHeight:portrait?130:75,borderTop:'3px solid #d7edff',paddingTop:15,fontSize:portrait?42:34,fontWeight:700}}>{active}</div>
 </AbsoluteFill>;
}
