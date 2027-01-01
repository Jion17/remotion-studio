import React from 'react';
import {AbsoluteFill,interpolate,random,spring,useCurrentFrame,useVideoConfig} from 'remotion';
import type {Scene,Storyboard} from '../types/storyboard';
import type {TimedWord} from '../components/SceneElements';
import {CharacterComponent} from '../components/Character';
import {Draw,EYES,FACE,INK,LIB,LIMBS,type Layers} from './art';
import {Face} from './Face';
import {LOOKS,PERSON_H,Person,SIT_DROP} from './Person';
import {SetView,TINT} from './Sets';
import {ActFx} from './ActFx';
import type {Act,Cast,CustomArt,Mood,Prop,Shot} from './spec';

const SIZE={s:.85,m:1.5,l:2.5,xl:3.9};
const norm=(x:string)=>x.toLocaleLowerCase('id-ID').replace(/[^\p{L}\p{N}]/gu,'');
const MIN_SHOT=1.3;

/** Waktu potong tiap shot: saat kata `cue` diucapkan, atau dibagi rata bila cue tak ketemu. */
export function shotTimes(shots:Shot[],words:TimedWord[],duration:number):number[]{
 const n=shots.length,out=[0];
 for(let i=1;i<n;i++){
  const lo=out[i-1]+MIN_SHOT,hi=Math.max(lo,duration-(n-i)*MIN_SHOT),c=shots[i].cue;
  const hit=c?words.find(w=>norm(w.word)===norm(c)&&w.start>=lo&&w.start<=hi):undefined;
  out.push(hit?Math.max(lo,hit.start-.06):Math.min(hi,Math.max(lo,duration*i/n)));
 }
 return out;
}
function mouthAt(words:TimedWord[],t:number){
 const w=words.find(v=>t>=v.start&&t<=v.end);
 return w?Math.abs(Math.sin((t-w.start)*19))*.85+.12:0;
}
const blinkAt=(t:number,seed:string)=>{const q=(t+random(seed)*3)%3.1;return q<.13?Math.abs(q/.065-1):1;};

const ACT_MOOD:Partial<Record<Act,Mood>>={drowsy:'sleepy',sleep:'sleepy',alert:'shock',happy:'laugh',scared:'shock',charge:'happy',glow:'happy'};
/** Mata hewan: terbuka, setengah tertutup, terpejam, melotot, atau tersenyum sesuai akting. */
const AnimalEyes:React.FC<{kind:string;act:Act;t:number;blink:number}>=({kind,act,t,blink})=>{
 const e=EYES[kind];if(!e)return null;
 const shut=act==='sleep'||act==='happy'||act==='charge',open=act==='drowsy'?.5+Math.sin(t*1.6)*.14:blink,r=e.r*(act==='alert'||act==='scared'?1.35:1);
 return <>{e.at.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
  {shut?<><circle r={r+1} fill={e.lid}/><path d={act==='sleep'?`M${-r} 0Q0 ${r*1.1} ${r} 0`:`M${-r} 3Q0 ${-r*1.2} ${r} 3`} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round"/></>:
   <><circle r={r} fill="#fff" stroke={INK} strokeWidth="3.5"/><circle cx="-1" cy={act==='drowsy'?r*.35:1} r={r*(act==='alert'||act==='scared'?.34:.55)} fill={INK}/><circle cx="-3" cy={-r*.25} r={r*.16} fill="#fff"/>
    {open<.96&&<path d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0L${r} ${r*(1-2*open)}Q0 ${r*(1-2*open)+r*.3} ${-r} ${r*(1-2*open)}Z`} fill={e.lid} stroke={INK} strokeWidth="3.5" strokeLinejoin="round"/>}</>}
 </g>)}</>;
};
const PropArt:React.FC<{p:Prop;art:CustomArt;t:number;scale:number;blink:number}>=({p,art,t,scale,blink})=>{
 const raw:Layers=LIB[p.kind]??art[p.kind]??LIB.question,f=FACE[p.kind];
 const layers=p.color&&p.kind==='blob'?raw.map(l=>l.replace('#B277E0',p.color!)):raw;
 const act=p.act??'none',limb=LIMBS[p.kind],mood=p.mood&&act!=='none'?ACT_MOOD[act]:p.mood??(act!=='none'?ACT_MOOD[act]:undefined),sw=Math.min(9,10/scale);
 const calm=act==='sleep'?.22:act==='drowsy'?.45:act==='alert'||act==='scared'?1.8:1;
 return <>
  {limb?<><g transform={`rotate(${Math.sin(t*limb.speed*calm)*limb.deg} ${limb.x} ${limb.y})`}><Draw layers={layers.filter((_,i)=>limb.layers.includes(i))} stroke={sw}/></g><Draw layers={layers.filter((_,i)=>!limb.layers.includes(i))} stroke={sw}/></>:<Draw layers={layers} stroke={sw}/>}
  <AnimalEyes kind={p.kind} act={act} t={t} blink={blink}/>
  {p.kind==='turbine'&&<g transform={`translate(0 -42) rotate(${t*150})`}>{[0,120,240].map(a=><path key={a} d="M-7 0Q-16 -60 0 -104Q12 -50 7 0Z" transform={`rotate(${a})`} fill="#fff" stroke={INK} strokeWidth={10/scale}/>)}<circle r="10" fill="#E8503A" stroke={INK} strokeWidth={10/scale}/></g>}
  {(p.kind==='cup'||p.kind==='bowl'||p.kind==='pot')&&[0,1,2].map(i=>{const q=(t*.55+i/3)%1;return <path key={i} d="M0 0q-14 -16 0 -32t0 -32" transform={`translate(${-44+i*32} ${-44-q*46})`} stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" opacity={Math.sin(q*3.14)*.85}/>;})}
  {mood&&f&&<g transform={`translate(${f[0]} ${f[1]}) scale(${f[2]*.52})`}><Face mood={mood} t={t} mouth={0} blink={act==='sleep'?0:blink}/></g>}
 </>;
};

const labelW=(p:Prop)=>p.label?Math.max(150,p.label.length*29+56):0;
type Slot={x:number;w:number};
/** Jajarkan benda di lantai urut x supaya tidak saling menutupi; kembalikan juga lebar total. */
function slots(items:{x:number;w:number}[],view:number):{pos:Slot[];total:number}{
 const order=items.map((it,i)=>({...it,i})).sort((a,b)=>a.x-b.x),gap=26;
 const pos:Slot[]=Array(items.length);
 let prev=-Infinity;
 for(const o of order){const want=o.x*view*.34,x=Math.max(want,prev+gap+o.w/2);pos[o.i]={x,w:o.w};prev=x+o.w/2;}
 if(!order.length)return {pos,total:0};
 const a=pos[order[0].i],b=pos[order[order.length-1].i],lo=a.x-a.w/2,hi=b.x+b.w/2;
 const shift=hi-lo>view*.92?-(lo+hi)/2:hi>view*.46?view*.46-hi:lo<-view*.46?-view*.46-lo:0;
 pos.forEach(p=>{p.x+=shift;});
 return {pos,total:hi-lo};
}
const wrap=(s:string,n:number)=>s.split(' ').reduce<string[]>((a,w)=>{const l=a[a.length-1];if(l&&(l+' '+w).length<=n)a[a.length-1]=l+' '+w;else a.push(w);return a;},[]);

const Bubble:React.FC<{x:number;y:number;text?:string;node?:React.ReactNode;p:number;limit:number;cx0:number}>=({x,y,text,node,p,limit,cx0})=>{
 const lines=text?wrap(text,13):[],w=text?Math.max(190,Math.max(...lines.map(l=>l.length))*31+84):270,h=text?lines.length*58+58:250;
 // cx dalam satuan balon; batas bingkai dikonversi dari satuan dunia.
 const q=Math.max(.3,p),cx=x+(Math.max(cx0-limit+w*q/2,Math.min(cx0+limit-w*q/2,x+w*q*.32))-x)/q;
 return <g transform={`translate(${x} ${y}) scale(${p})`}>
  {text?<path d={`M${cx-x-34} -62L6 0L${cx-x+26} -62Z`} fill="#fff" stroke={INK} strokeWidth="9" strokeLinejoin="round"/>:<><circle cx="12" cy="-16" r="13" fill="#fff" stroke={INK} strokeWidth="7"/><circle cx={(cx-x)*.5} cy="-52" r="20" fill="#fff" stroke={INK} strokeWidth="8"/></>}
  <g transform={`translate(${cx-x} ${-64-h/2})`}>
   <rect x={-w/2} y={-h/2} width={w} height={h} rx={text?40:120} fill="#fff" stroke={INK} strokeWidth="9"/>
   {text?<path d={`M${-30} ${h/2-5}H24`} stroke="#fff" strokeWidth="14"/>:null}
   {lines.map((l,i)=><text key={i} y={(i-(lines.length-1)/2)*58+17} textAnchor="middle" fontSize="52" fontWeight="700" fill={INK}>{l}</text>)}
   {node&&<g transform="scale(.9)">{node}</g>}
  </g></g>;
};

const ShotView:React.FC<{shot:Shot;t:number;len:number;words:TimedWord[];sceneT:number;art:CustomArt;mascot:Storyboard['metadata']['mascot'];faceless:boolean;id:string;index:number}>=({shot,t,len,words,sceneT,art,mascot,faceless,id,index})=>{
 const {fps,width,height}=useVideoConfig(),portrait=height>width,frame=Math.round(t*fps);
 const base=portrait?1080:2100,groundAt=portrait?.66:.84,S=width/base;
 const cast=(faceless?[]:shot.cast).filter(c=>c.who!=='mascot'||mascot);
 const ground=shot.props.filter(p=>p.level==='ground'),floating=shot.props.filter(p=>p.level!=='ground');
 const cw=(c:Cast)=>(c.who==='mascot'?330:330*(LOOKS[c.who]?.scale??1))+(['nose','swat'].includes(c.pose)?180:['point','shrug','wave','sit'].includes(c.pose)?110:0);
 const spread=(p:Prop)=>p.count>1?Math.min(4,p.count)*.62+.4:1;
 const pw=(p:Prop)=>190*SIZE[p.size]*spread(p);
 const pl=(p:Prop)=>Math.max(pw(p),p.act!=='none'||p.thinks?0:labelW(p)+30);
 const {pos,total}=slots([...cast.map(c=>({x:c.x,w:cw(c)})),...ground.map(p=>({x:p.x,w:pw(p)}))],base);
 const fit=Math.max(1,total/(base*.94));
 const alone=!cast.length&&!ground.length;
 const headTop=(c:Cast)=>(c.who==='mascot'?640:(PERSON_H-(c.pose==='sit'?SIT_DROP:0))*(LOOKS[c.who]?.scale??1));
 const tallest=Math.max(0,...cast.map(headTop),...ground.map(p=>190*SIZE[p.size]));

 // Benda melayang: dideretkan per ketinggian, di atas kepala tokoh.
 const air=floating.map(p=>{const same=floating.filter(q=>q.level===p.level),s=slots(same.map(q=>({x:q.x,w:pl(q)})),base),o=s.pos[same.indexOf(p)],k=Math.min(1,base*.9/Math.max(1,s.total));
  const y=alone?(floating.some(q=>q.level!==p.level)?(p.level==='sky'?-820:-330):-560):p.level==='sky'?-Math.max(960,tallest+190*SIZE[p.size]*k*.5+70):-Math.max(560,Math.min(tallest+190*SIZE[p.size]*k*.5+40,980));
  return {x:o.x*k,y,k};});

 // Kamera
 const ci=cast.findIndex(c=>c.who===shot.target),gi=ground.findIndex(p=>p.kind===shot.target),ai=floating.findIndex(p=>p.kind===shot.target);
 let fx=0,fy=-tallest*.5||-560,zoom=1/fit;
 const crowd=cast.length>1&&ci<0,close=shot.camera==='close',beside=floating.length>0||cast.some(c=>c.says||c.thinks);
 const focus=ci>=0||gi<0&&ai<0&&cast.length>0?crowd?{x:cast.reduce((a,_,i)=>a+pos[i].x,0)/cast.length,y:-460,z:Math.min(1.35,base*.94/(Math.max(...cast.map((c,i)=>pos[i].x+cw(c)/2))-Math.min(...cast.map((c,i)=>pos[i].x-cw(c)/2))))}:!close&&ground.length&&cast.length===1?{x:(Math.min(...pos.map(p=>p.x-p.w/2))+Math.max(...pos.map(p=>p.x+p.w/2)))/2,y:-460,z:Math.min(1.28,base*.94/total)}:{x:pos[Math.max(0,ci)]?.x??0,y:-headTop(cast[Math.max(0,ci)])*(close?.72:.58),z:close?(beside?1.5:1.8):1.28}:
  gi>=0||ai<0&&ground.length?{x:pos[cast.length+Math.max(0,gi)].x,y:-95*SIZE[ground[Math.max(0,gi)].size],z:Math.min(shot.camera==='close'?2.4:1.5,base*.8/pw(ground[Math.max(0,gi)]))}:
  ai>=0||floating.length?{x:air[Math.max(0,ai)].x,y:air[Math.max(0,ai)].y,z:Math.min(close?1.9:1.3,base*.66/(pw(floating[Math.max(0,ai)])*air[Math.max(0,ai)].k))}:null;
 const near=shot.camera!=='wide'&&focus;
 // Beberapa benda berinteraksi: semua harus tetap terlihat, jangan potong lawan mainnya.
 if(near&&!cast.length&&shot.props.length>1){
  const ext=[...floating.map((p,i)=>[air[i].x,pl(p)*air[i].k/2]),...ground.map((p,i)=>[pos[i].x,pw(p)/2])],lo=Math.min(...ext.map(([x,w])=>x-w)),hi=Math.max(...ext.map(([x,w])=>x+w));
  focus.x=(lo+hi)/2;focus.z=Math.min(focus.z,Math.max(.6,base*.93/(hi-lo)));
  if(floating.length)focus.y=air.reduce((a,b)=>a+b.y,0)/air.length*(ground.length?.55:1);}
 if(near){fx=focus.x;fy=focus.y;zoom=!cast.length&&shot.props.length>1?focus.z:Math.max(zoom,focus.z);}
 // Hewan sendirian dari dekat: kamera mendekat ke wajahnya supaya ekspresinya terbaca.
 const solo=shot.props.length===1&&!cast.length?shot.props[0]:null;
 if(near&&close&&solo&&EYES[solo.kind]&&!solo.thinks&&!solo.label&&solo.count===1){fx+=(solo.flip?-1:1)*EYES[solo.kind].at[0][0]*SIZE[solo.size]*.45;zoom=Math.min(2.2,base*1.15/pw(solo));}
 // Dekat ke tokoh: benda melayang pindah ke samping kepala supaya ikut dalam bingkai.
 const onCast=!!near&&(ci>=0||gi<0&&ai<0&&cast.length>0);
 if(!near&&cast.length>1&&floating.length){
  // Beberapa tokoh: semua benda melayang satu baris di antara kepala dan tepi atas, diperkecil sampai muat.
  const named=floating.some(p=>p.label),room=height*groundAt/S/(zoom*1.09)-tallest-50-(named?100:0);
  const row=slots(floating.map(p=>({x:p.x,w:Math.max(pw(p),labelW(p)+20)})),base),squeeze=Math.min(1,base*.9/zoom/Math.max(1,row.total));
  floating.forEach((p,i)=>{air[i]={x:row.pos[i].x*squeeze,y:-tallest-20-Math.max(90,room)/2,k:Math.min(squeeze,Math.max(.32,room/(190*SIZE[p.size])))};});
 }
 if(!near&&cast.length===1&&floating.length){
  // Adegan lebar: benda melayang di kiri/kanan kepala supaya tidak terpotong tepi atas.
  const hx=pos[0].x,hy=-headTop(cast[0])*.84,edge=base*fit*.46,talk=!!(cast[0].says||cast[0].thinks);
  const first=hx>0?-1:1;
  floating.forEach((p,i)=>{const a=air[i],w=pw(p);
   const s=i%2?-first:first,room=edge-s*hx-185;
   a.k=Math.min(a.k,Math.max(.35,room/w));a.x=hx+s*(185+Math.max(room,w*a.k)/2);a.y=hy-(p.level==='sky'?50:0)+(talk&&p.label?170:0)-Math.floor(i/2)*300;});
 }
 if(onCast&&floating.length&&!crowd){const half=base/zoom/2,head=170,side=fx>60?-1:1,room=half*2-head*2-50;fx+=side*room*.25;
  air.forEach((a,i)=>{const both=floating.length>1,s=both&&i%2?-side:side,w=pw(floating[i]),c0=pos[Math.max(0,ci)].x;a.k=Math.min(1,(both?room*.44:room*.72)/w);
   if(both&&i===0)fx=c0;a.x=c0+s*(head+(both?room/4:room*.38)+10);a.y=-headTop(cast[Math.max(0,ci)])*.84-Math.floor(i/2)*260;});}
 const push=interpolate(t,[0,Math.max(1,len)],[0,1],{extrapolateRight:'clamp'}),hit=spring({frame,fps,config:{damping:16,stiffness:170}});
 const z=zoom*(index%2?1.07-.06*push:1+.07*push)*(1.06-.06*hit),drift=(index%2?-1:1)*(push-.5)*26;
 const cy=near?height*(portrait?.43:.5):height*groundAt,wy=near?fy:0;
 const cam=(depth:number)=>`translate(${width/2+drift*depth*S} ${cy}) scale(${S*(1+(z-1)*depth)}) translate(${-fx*depth} ${-wy*(near?1:0)})`;

 // Batas bingkai dalam satuan dunia: label, balon, dan efek tidak boleh melewatinya.
 const half=base/2/z-45,topY=(near?wy:0)-cy/(S*z),lowY=(near?wy:0)+(height*(portrait?.735:.83)-cy)/(S*z);
 const inX=(x:number,w:number)=>w/2>=half?fx:Math.max(fx-half+w/2,Math.min(fx+half-w/2,x));
 const talker=cast.findIndex(c=>c.pose==='talk'||c.says);
 const artOf=(kind:string,sc:number)=><g transform={`scale(${sc})`}><PropArt p={{kind,x:0,level:'mid',size:'m',motion:'none',count:1,act:'none'}} art={art} t={t} scale={sc} blink={1}/></g>;
 const renderProp=(p:Prop,x:number,y:number,k:number,key:string,grounded:boolean)=>{
  const s=SIZE[p.size]*k,born=id==='scene-1-0'?1:.55+.45*spring({frame:frame-Number(key.slice(1))*3,fps,config:{damping:11,stiffness:170}});
  const copies=Array.from({length:p.count},(_,i)=>{
   const cols=Math.min(4,p.count),row=Math.floor(i/4),ox=p.count>1?((i%4)-(cols-1)/2)*118*s:0,oy=p.count>1?(grounded?-row*120*s:(row-(Math.ceil(p.count/4)-1)/2)*170*s+(i%2?28:-20)*s):0,q=t+i*.37;
   let dx=0,dy=0,rot=0,sc=1;
   switch(p.motion){
    case 'bounce':dy=-Math.abs(Math.sin(q*4.6))*60;break; case 'shake':dx=Math.sin(q*42)*9;rot=Math.sin(q*36)*4;break;
    case 'spin':rot=q*130;break; case 'float':dy=Math.sin(q*2.2)*26;rot=Math.sin(q*1.5)*6;break;
    case 'grow':sc=interpolate(t,[0,len*.8],[.45,1.15],{extrapolateRight:'clamp'});break; case 'shrink':sc=interpolate(t,[0,len*.8],[1.1,.35],{extrapolateRight:'clamp'});break;
    case 'drop':dy=-1500*(1-spring({frame:frame-i*4,fps,config:{damping:13,stiffness:90}}));break;
    case 'pass':dx=interpolate(t,[0,len],[-base*.62,base*.62])*(p.x>.3?-1:1);dy=Math.sin(q*5)*16;break; case 'swim':dx=(p.flip?1:-1)*(['chicken','cow','goat','bird','elephant','snake','turtle','giraffe','horse'].includes(p.kind)?-1:1)*(push-.5)*Math.min(300,Math.max(0,2*half-pw(p)));dy=Math.sin(q*2.4)*22;rot=Math.sin(q*2.4)*3;break; case 'pulse':sc=1+Math.sin(q*6)*.09;break;
   }
   if(p.act==='sleep'||p.act==='drowsy'){dx=0;rot=(Math.sin(q*.9)*(p.act==='sleep'?5:3)+(p.act==='sleep'?4:0))*(grounded?.25:1);dy=Math.sin(q*1.1)*(grounded?0:20);sc=1+Math.sin(q*1.8)*.022;}
   if(p.act==='scared')dx+=Math.sin(q*44)*8; if(p.act==='alert')dy-=Math.max(0,Math.sin(Math.min(1,t*2.6)*3.14))*70; if(p.act==='happy')dy-=Math.abs(Math.sin(q*5.5))*46;
   return <g key={i} transform={`translate(${x+ox+dx} ${y+oy+dy}) rotate(${rot} 0 ${grounded&&p.motion!=='spin'?0:0}) scale(${s*sc*(p.motion==='drop'||p.motion==='pass'?1:born)})`}><g transform={`${grounded?'translate(0 -96)':''} scale(${p.flip?-1:1} 1)`}><PropArt {...{p,art,t,blink:blinkAt(t,key+i)}} scale={s}/></g></g>;
  });
  const lw=labelW(p),busy=p.act!=='none'||!!p.thinks,ly=busy?(grounded?62:78*s+70):grounded?-200*s-(p.count>4?120*s:0)-58:-112*s*(p.count>4?1.8:1)-60;
  const eye=EYES[p.kind]?.at[0]??[0,-40],hx=x+(p.flip?-1:1)*eye[0]*s,bp=Math.min(1.25,Math.max(.8,s/2.6)),fk=Math.max(.8,Math.min(1.5,s/2.2)),lk=born*Math.min(1,Math.max(.65,k)),hy=y+(grounded?-96*s:0)+(eye[1]-34)*s;
  return <g key={key}>{grounded&&<ellipse cx={x} cy={4} rx={92*s*spread(p)} ry={16*Math.sqrt(s)+4} fill={INK} opacity={p.motion==='drop'||p.motion==='pass'?0:.26}/>}{p.act==='glow'&&<ActFx act="glow" x={x} y={y+(grounded?-96*s:0)} s={s} t={t}/>}{copies}
   {p.act!=='none'&&p.act!=='glow'&&<ActFx act={p.act} x={p.act==='charge'?inX(p.thinks?x:hx+40,270*fk)-40:inX(hx,230*fk)} y={p.act==='charge'&&p.thinks?y+(grounded?250:78*s+230):Math.max(hy,topY+(p.act==='charge'?175:190)*fk)} s={s} t={t} len={len}/>}
   {p.thinks&&<Bubble x={hx+60} y={Math.max(hy-24,topY+340*bp)} p={bp*spring({frame:frame-10,fps,config:{damping:12,stiffness:170}})} limit={base*.5/(near?z:1)} cx0={near?fx:0} node={artOf(p.thinks,.95)}/>}
   {p.label&&<g transform={`translate(${inX(x,lw*lk)} ${Math.min(lowY-40,Math.max(topY+75,y+ly))}) scale(${lk})`}><rect x={-lw/2} y="-40" width={lw} height="76" rx="14" fill="#FFFDF6" stroke={INK} strokeWidth="8"/><text y="16" textAnchor="middle" fontSize="46" fontWeight="700" fill={INK}>{p.label}</text></g>}
  </g>;};
 const limit=Math.max(base*.47/(near?z:1/fit),200);
 return <svg width={width} height={height} style={{position:'absolute',inset:0}}>
  <g transform={cam(near?.62:.9)}><SetView set={shot.set} time={shot.time} t={sceneT+index*3} id={`${id}x`}/></g>
  {TINT[shot.time]!=='none'&&<rect width={width} height={height} fill={TINT[shot.time]} opacity={shot.time==='night'?.3:.13}/>}
  <g transform={cam(1)}>
   {floating.map((p,i)=>renderProp(p,air[i].x,air[i].y,air[i].k,`a${i}`,false))}
   {ground.filter(p=>p.size!=='s').map(p=>{const i=ground.indexOf(p);return renderProp(p,pos[cast.length+i].x,0,1,`g${i}`,true);})}
   {cast.map((c,i)=>{
    const e=c.enter==='none'?1:spring({frame,fps,config:{damping:20,stiffness:70}}),x=pos[i].x+(1-e)*(c.enter==='left'?-1:1)*base*.8;
    const walking=e<.93,mouth=i===talker?mouthAt(words,sceneT):0,blink=blinkAt(t,`${c.who}${i}`),look=c.face==='left'?-1:c.face==='right'?1:0;
    const flip=c.face==='left'||walking&&c.enter==='right'?-1:1;
    return <g key={i}><ellipse cx={x} cy="4" rx="150" ry="24" fill={INK} opacity=".28"/><g transform={`translate(${x} 0)`}>
     {c.who==='mascot'?<g transform="translate(0 -308) scale(1.3)"><CharacterComponent mascot={mascot} frame={frame} fps={fps} isTalking={mouth>0} scale={1} character={{expression:c.mood==='shock'?'surprised':c.mood==='confused'?'thinking':['happy','laugh','smug'].includes(c.mood)?'happy':'neutral',position:'center',scale:1,action:c.pose==='cheer'?'celebrate':c.pose==='point'?'point':c.pose==='think'?'think':'talk'}}/></g>:
      <g transform={`scale(${flip} 1)`}><Person who={c.who} pose={walking?'run':c.pose} mood={c.mood} t={t} mouth={mouth} blink={blink} look={Math.abs(look)} id={`${id}p${i}`} held={c.holds?<g transform={`translate(0 -34) scale(${flip} 1)`}>{artOf(c.holds,.78)}</g>:undefined}/></g>}
    </g></g>;})}
   {ground.filter(p=>p.size==='s').map(p=>{const i=ground.indexOf(p);return renderProp(p,pos[cast.length+i].x,0,1,`g${i}`,true);})}
   {cast.map((c,i)=>{if(!c.says&&!c.thinks)return null;const p=spring({frame:frame-8,fps,config:{damping:12,stiffness:170}}),k=c.who==='mascot'?.85:LOOKS[c.who]?.scale??1;
    return <Bubble key={i} x={pos[i].x+(c.face==='left'?-40:60)} y={-(c.who==='mascot'?620:(795-(c.pose==='sit'?SIT_DROP:0))*k+(LOOKS[c.who]?.style==='caping'?30:0))} p={p/(near?z*.86:1)} limit={limit} cx0={near?fx:0} text={c.says} node={!c.says&&c.thinks?artOf(c.thinks,.95):undefined}/>;})}
  </g>
 </svg>;
};

const Captions:React.FC<{words:TimedWord[];t:number;portrait:boolean}>=({words,t,portrait})=>{
 const max=portrait?19:34,groups:number[]=[];let chars=0,g=0;
 words.forEach((w,j)=>{if(j&&chars+w.word.length+1>max){g++;chars=0;}chars+=w.word.length+1;groups.push(g);});
 const i=Math.max(0,words.filter(w=>t>=w.start-.04).length-1),from=groups.indexOf(groups[i]),chunk=words.filter((_,j)=>groups[j]===groups[i]);
 if(!chunk.length)return null;
 return <div style={{position:'absolute',left:70,right:70,top:portrait?'76%':'85%',textAlign:'center',fontSize:portrait?76:60,lineHeight:1.16,fontWeight:700}}>{chunk.map((w,j)=>{const on=from+j===i,seen=t>=w.start-.04;
  return <span key={from+j} style={{display:'inline-block',margin:'0 11px',color:on?'#FFD93D':'#fff',opacity:seen?1:.38,transform:`scale(${on?1.09:1})`,WebkitTextStroke:`14px ${INK}`,paintOrder:'stroke fill'}}>{w.word}</span>;})}</div>;
};

/** Renderer "Kartun Cerita": adegan penuh (latar + tokoh + properti) yang dipotong mengikuti narasi. */
export const CartoonScene:React.FC<{scene:Scene;words:TimedWord[];mascot:Storyboard['metadata']['mascot'];art:CustomArt;faceless:boolean}>=({scene,words,mascot,art,faceless})=>{
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=frame/fps,shots=scene.shots??[];
 if(!shots.length)throw new Error(`Scene ${scene.id} tidak punya shot kartun`);
 const at=shotTimes(shots,words,scene.duration);
 let i=0;at.forEach((a,j)=>{if(t>=a)i=j;});
 return <AbsoluteFill style={{background:INK}}>
  <ShotView shot={shots[i]} t={t-at[i]} len={(at[i+1]??scene.duration)-at[i]} {...{words,art,mascot,faceless}} sceneT={t} id={`${scene.id}-${i}`} index={i+Number(scene.id.replace(/\D/g,''))}/>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 42%, transparent 58%, rgba(20,12,34,.34))'}}/>
  <Captions words={words} t={t} portrait={height>width}/>
 </AbsoluteFill>;
};
