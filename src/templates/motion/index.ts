import type {CSSProperties} from "react";
import type {Metadata} from "../../types/storyboard";
import {profiles, type Profile} from "./profiles";
import {monotone} from "./lemo";
import {kf,backOut,easeOut} from "./claude";
import {storyAt,KETTLE_REST,POUR_TILT} from "./story";
import {EZ} from "./animate";
import {camAt,handheld,shake} from "./camera";

type Skill=Metadata["visualSkill"];
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const settle=monotone([[0,0],[.32,.38],[.73,.94],[1,1]]);
const spring=monotone([[0,0],[.32,.63],[.64,1.09],[.86,.98],[1,1]]);
const glide=monotone([[0,0],[.22,.08],[.75,.9],[1,1]]);
const snap=(p:Profile,t:number)=>p.cadence?Math.floor(t*p.cadence)/p.cadence:t;

// Retarget upstream time curves, leaving all artwork, content and word timing local.
function entrance(pack:string,p:Profile,u:number){
  const bounce=p.kind==="hop"||p.kind==="punch";
  switch(pack){
    case "Lemo-Opuscar": return (bounce?spring:p.kind==="pan"?glide:settle)(u);
    case "Claude Animation Skills": return kf(u,[[0,0],[1,1,bounce?backOut:easeOut]]);
    case "Animation Styles": return 1-(storyAt(u*24).kx-KETTLE_REST.x)/560;
    case "Animate Skills": return bounce?EZ.back(u):p.kind==="trace"?EZ.o2(u):EZ.io(u);
    case "Animation Skills – Madhav Somani":
      return camAt(u,[[0,{x:0}],[1,{x:1}]]).x;
    case "Motion Graphics Skills": return EZ.o3(u);
    default: return u;
  }
}

export function itemProgress(skill:Skill,age:number,bouncy:boolean){
  const p=skill && profiles.get(skill.style);
  if(!skill||!p)return undefined;
  if(age<=0)return 0;
  const u=clamp(snap(p,age)/Math.min(.5,p.seconds*.72));
  const x=entrance(skill.pack,p,u);
  return bouncy?Math.max(0,x):clamp(x);
}

export function motionAt(skill:Skill,t:number,duration:number,cue:number) {
  const p=skill && profiles.get(skill.style);
  if(!skill||!p)return undefined;
  const time=snap(p,t);
  const u=clamp(time/Math.min(p.seconds,Math.max(.12,duration*.45)));
  const e=entrance(skill.pack,p,u);
  const amp=p.px;
  const phase=time*Math.PI/(p.seconds*3);
  const age=snap(p,Math.max(0,t-cue));
  const beat=Math.sin(Math.PI*clamp(age/(p.seconds*.95)));
  const wave=Math.sin(phase);
  const idle=Math.cos(phase);
  let x=0,y=0,rot=0,zoom=1,lean=0,lift=0,hand=0;
  const visual:CSSProperties={};
  switch(p.kind){
    case "trace":
      visual.clipPath=u<1?`inset(-6% ${100-clamp(e)*100}% -6% -6%)`:undefined;
      lean=(1-e)*-3+beat*2; hand=10*Math.sin(phase*4)+beat*12; break;
    case "scan":
      visual.clipPath=u<1?`inset(-6% -6% ${100-clamp(e)*100}% -6%)`:undefined;
      y=(1-e)*amp; lift=-beat*7; hand=beat*14; break;
    case "hop":
      lift=-amp*(Math.abs(wave)*.55+beat*.65);
      y=amp*(1-e)*2-amp*beat*.4; zoom=1-.15*(1-e); lean=wave*2.4;
      hand=beat*15; break;
    case "drift":
      x=amp*wave*.42; y=amp*idle*.34; rot=wave*.4;
      lift=idle*amp*.4; lean=-wave*1.6; zoom=.94+.06*e; break;
    case "orbit":
      x=amp*wave*.72; y=amp*idle*.48; zoom=.97+.022*idle+.012*beat;
      lean=-wave*2.5; hand=idle*9; break;
    case "fold":
      visual.transformOrigin="50% 80%";
      visual.transform=`perspective(1400px) rotateX(${(1-e)*(22+amp*1.7)}deg) rotateZ(${(1-e)*-4}deg)`;
      lean=(1-e)*-4+wave*1.5; lift=-beat*amp*.5; break;
    case "pan":
      x=(1-e)*amp*3+wave*amp*.42; lean=-2.2*idle; hand=wave*10;
      zoom=.97+.03*e; break;
    case "punch":
      zoom=1-(1-e)*.23+beat*.035; lift=-amp*beat*.7;
      rot=(1-e)*-4; lean=beat*3; hand=beat*16; break;
    case "grow":
      visual.transformOrigin="50% 60%";
      zoom=.82+.18*e+.016*beat; y=(1-e)*amp; hand=-12*e+8*idle;
      lean=1.6*wave; break;
  }
  if(skill.pack==="Animation Styles"){
    const pose=storyAt(150*(time%5)/5);
    hand+=12*pose.tilt/POUR_TILT; lean+=1.4*Math.sin(pose.level*Math.PI);
  }
  if(skill.pack==="Animation Skills – Madhav Somani"){
    const camera=camAt(time,[[0,{zoom:.94}],[p.seconds,{zoom:1}],[Math.max(duration,p.seconds+.1),{zoom:1.025}]]);
    const drift=handheld(time*30,.5),impact=shake(age*30,4);
    x+=drift.x+impact.x; y+=drift.y+impact.y; rot+=drift.rot; zoom*=camera.zoom;
  }
  if(skill.pack==="Motion Graphics Skills"){
    // Change, hold and return without resetting displayed values.
    const loop=time%8;
    const progress=loop<.5?0:loop<2.5?EZ.io((loop-.5)/2):loop<6.5?1:1-EZ.io((loop-6.5)/1.5);
    hand+=progress*10; lift-=progress*5;
  }
  visual.transform=`translate(${x}px,${y}px) rotate(${rot}deg) scale(${zoom}) ${visual.transform??""}`;
  return {visual,lean,lift,hand};
}
