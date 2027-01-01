import React from 'react';
import {INK} from './art';
import {Face} from './Face';
import type {Mood,POSES} from './spec';

type Pose=typeof POSES[number];
type Look={skin:string;shade:string;top:string;dark:string;pants:string;shoe:string;hair:string;scale:number;style:'messy'|'pony'|'peci'|'hijab'|'cap'|'bob'|'caping';extra?:'open'|'batik'|'apron'|'stripe'|'coat'|'sarong'|'flower';mustache?:boolean;glasses?:boolean};
/** Tokoh asli milik aplikasi ini. Jangan meniru tokoh channel lain. */
export const LOOKS:Record<string,Look>={
 raka:{skin:'#F2C193',shade:'#DD9F6C',top:'#FFC93C',dark:'#E09E16',pants:'#3B5BA5',shoe:'#F4F7FA',hair:'#2A1D2E',scale:1,style:'messy',extra:'open'},
 sari:{skin:'#F7CDA4',shade:'#E3A878',top:'#FF7E79',dark:'#DB5953',pants:'#5B3F8C',shoe:'#FFD968',hair:'#4A2A20',scale:.96,style:'pony',extra:'flower'},
 darmo:{skin:'#D99B6C',shade:'#BD7D4E',top:'#9C5A32',dark:'#7A4022',pants:'#3F6E5A',shoe:'#5B3A22',hair:'#E4E4EA',scale:.98,style:'peci',extra:'batik',mustache:true},
 wati:{skin:'#EDB88A',shade:'#D4966A',top:'#3FA796',dark:'#2C7F72',pants:'#2C7F72',shoe:'#E8503A',hair:'#F29CB7',scale:.95,style:'hijab',extra:'apron'},
 bimo:{skin:'#EBB384',shade:'#CF9060',top:'#FFFFFF',dark:'#D5DCE6',pants:'#E5803A',shoe:'#E5404A',hair:'#2A1D2E',scale:.74,style:'cap',extra:'stripe'},
 maya:{skin:'#F2C193',shade:'#DD9F6C',top:'#FFFFFF',dark:'#D3DDE8',pants:'#39404F',shoe:'#39404F',hair:'#1F2A44',scale:.98,style:'bob',extra:'coat',glasses:true},
 ujang:{skin:'#C98A5A',shade:'#A96D40',top:'#5E9BD6',dark:'#3F78B0',pants:'#6B4A3A',shoe:'#8A5230',hair:'#2A1D2E',scale:1,style:'caping',extra:'sarong'},
};
/** Tinggi tokoh pada scale 1 (kaki di y=0). */
export const PERSON_H=790, HEAD_Y=-585;
const L=118;
function elbow(sx:number,sy:number,hx:number,hy:number,side:number):[number,number,number,number]{
 let dx=hx-sx,dy=hy-sy;const d=Math.max(1,Math.hypot(dx,dy)),m=Math.min(d,L*1.98);dx*=m/d;dy*=m/d;
 const h=Math.sqrt(Math.max(0,L*L-m*m/4)),nx=-dy/m,ny=dx/m,k=(nx*side+ny*.6)>=0?1:-1;
 return [sx+dx/2+nx*h*k,sy+dy/2+ny*h*k,sx+dx,sy+dy];
}
/** Posisi tangan (sisi luar positif) untuk tiap pose: [kiri, kanan]. */
function hands(p:Pose,t:number):[[number,number],[number,number]]{
 const s=Math.sin,idle:[number,number]=[150,-215+s(t*2)*5];
 switch(p){
  case 'talk':return [[150,-250+s(t*3.1)*26],[165+s(t*4.3)*18,-330+s(t*3.7)*38]];
  case 'wave':return [idle,[205+s(t*11)*30,-610]];
  case 'point':return [[128,-245],[262+s(t*5)*7,-430]];
  case 'think':return [[40,-300],[28,-470+s(t*3)*6]];
  case 'cheer':return [[190,-640+s(t*10)*34],[190,-640+s(t*10+1)*34]];
  case 'shock':return [[128,-510+s(t*26)*4],[128,-510+s(t*26)*4]];
  case 'hold':return [[54,-285+s(t*2.4)*6],[112,-345+s(t*2.4)*6]];
  case 'drink':return [[138,-235],[58,-470-Math.min(1,t*1.6)*22+s(t*6)*4]];
  case 'shrug':return [[225,-365+s(t*3)*12],[225,-365+s(t*3)*12]];
  case 'angry':return [[104,-235],[150+s(t*16)*14,-520+s(t*16)*26]];
  case 'run':return [[105+s(t*15)*50,-310+s(t*15)*55],[105-s(t*15)*50,-310-s(t*15)*55]];
  case 'sleepy':return [[132,-205],[132,-205]];
  case 'scratch':return [idle,[72+s(t*18)*12,-735]];
  case 'sit':return [[112,-205+s(t*2)*4],[112,-205+s(t*2+1)*4]];
  case 'nose':return [[215+s(t*13)*26,-455+s(t*13)*14],[-18,-526+s(t*9)*2]];
  case 'swat':{const gap=clap(t);return [[22+gap*170,-395-gap*60],[22+gap*170,-395-gap*60]];}
  case 'itch':return [[112,-262],[-104+s(t*24)*20,-300-s(t*24)*16]];
  default:return [idle,idle];
 }
}
/** Jarak telapak saat menepuk: 1 terbuka, 0 bertemu. Bertemu cepat lalu tertahan sebentar. */
const clap=(t:number)=>{const q=(t+.25)%.95;return q<.3?1:q<.4?1-(q-.3)/.1:q<.62?0:Math.min(1,(q-.62)/.33);};
/** Duduk menurunkan badan sejauh ini; balon ucapan dan kepala ikut turun. */
export const SIT_DROP=62;
export const Person:React.FC<{who:string;pose:Pose;mood:Mood;t:number;mouth:number;blink:number;look:number;id:string;held?:React.ReactNode}>=({who,pose,mood,t,mouth,blink,look,id,held})=>{
 const c=LOOKS[who]??LOOKS.raka,line={stroke:INK,strokeWidth:10,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};
 const run=pose==='run',sit=pose==='sit',bob=run?-Math.abs(Math.sin(t*15))*26:pose==='cheer'?-Math.abs(Math.sin(t*9))*46:pose==='shock'?-Math.max(0,1-t*4)*50:0;
 const breathe=1+Math.sin(t*2.6)*.008,headTilt=pose==='nose'?-9:pose==='itch'?-6:pose==='think'||mood==='confused'?7:pose==='sleepy'?Math.sin(t*1.4)*9+6:Math.sin(t*1.7)*1.8+(mood==='laugh'?Math.sin(t*18)*2.5:0);
 const sleeve=c.extra==='open'?'#2FA39A':c.top;
 const [lh,rh]=hands(pose,t);
 const arm=(side:number,[hx,hy]:[number,number],item?:React.ReactNode)=>{
  const [ex,ey,wx,wy]=elbow(side*92,-400,side*hx,hy,side);
  return <g>
   <path d={`M${side*92} -400L${ex} ${ey}L${wx} ${wy}`} fill="none" stroke={INK} strokeWidth="58" strokeLinecap="round" strokeLinejoin="round"/>
   <path d={`M${side*92} -400L${ex} ${ey}L${wx} ${wy}`} fill="none" stroke={c.skin} strokeWidth="38" strokeLinecap="round" strokeLinejoin="round"/>
   <path d={`M${side*92} -400L${c.extra==='coat'||c.extra==='open'||c.style==='hijab'?`${ex} ${ey}L${ex+(wx-ex)*.55} ${ey+(wy-ey)*.55}`:`${side*92+(ex-side*92)*.72} ${-400+(ey+400)*.72}`}`} fill="none" stroke={sleeve} strokeWidth="42" strokeLinejoin="round" strokeLinecap="round"/>
   {item&&<g transform={`translate(${wx} ${wy})`}>{item}</g>}
   <circle cx={wx} cy={wy} r="30" fill={c.skin} {...line} strokeWidth="9"/>
   <path d={`M${wx-10} ${wy+6}q10 9 20 0`} fill="none" stroke={c.shade} strokeWidth="6" strokeLinecap="round"/>
  </g>;};
 const legs=sit?[-1,1].map(s=>{const d=`M${s*46} -112L${s*88} -118L${s*92} -16`,fx=s*92;
  return <g key={s}><path d={d} fill="none" stroke={INK} strokeWidth="68" strokeLinecap="round" strokeLinejoin="round"/><path d={d} fill="none" stroke={c.extra==='sarong'?c.skin:c.pants} strokeWidth="48" strokeLinecap="round" strokeLinejoin="round"/>
   <path d={`M${fx-34} 0Q${fx-38} -34 ${fx} -34Q${fx+38} -34 ${fx+34} 0Z`} fill={c.shoe} {...line}/></g>;}):[-1,1].map(s=>{const k=run?Math.sin(t*15)*s:0,fx=s*46+k*78,fy=-16-Math.max(0,k)*58;
  return <g key={s}><path d={`M${s*42} -170L${fx} ${fy}`} stroke={INK} strokeWidth="66" strokeLinecap="round"/><path d={`M${s*42} -170L${fx} ${fy}`} stroke={c.extra==='sarong'?c.skin:c.pants} strokeWidth="46" strokeLinecap="round"/>
   <path d={`M${fx-30} ${fy+16}Q${fx-34} ${fy-16} ${fx} ${fy-16}Q${fx+34+s*12} ${fy-12} ${fx+38+s*12} ${fy+16}Z`} fill={c.shoe} {...line}/></g>;});
 const body='M-104 -396Q-106 -448 -50 -448H50Q106 -448 104 -396Q124 -290 118 -180Q116 -142 74 -140H-74Q-116 -142 -118 -180Q-124 -290 -104 -396Z';
 return <g transform={`translate(0 ${bob*c.scale}) scale(${c.scale})`}>
  <defs>
   <radialGradient id={`${id}f`} cx=".38" cy=".3" r=".8"><stop offset=".45" stopColor={c.skin}/><stop offset="1" stopColor={c.shade}/></radialGradient>
   <linearGradient id={`${id}b`} x1="0" x2="1"><stop offset=".45" stopColor={c.top}/><stop offset="1" stopColor={c.dark}/></linearGradient>
   <clipPath id={`${id}c`}><path d={body}/></clipPath>
  </defs>
  {sit&&<g {...line}><path d="M-188 -90H-160V4H-188ZM160 -90H188V4H160Z" fill="#8A5230"/><rect x="-216" y="-112" width="432" height="40" rx="12" fill="#B9743F"/></g>}
  {!sit&&legs}
  <g transform={sit?`translate(0 ${SIT_DROP})`:undefined}><g transform={`scale(${2-breathe} ${breathe})`}>
   {c.extra==='sarong'&&<path d="M-112 -230H112L122 -62H-122Z" fill="#8C3B4A" {...line}/>}
   {c.style==='pony'&&<path d={`M70 -640Q${190+Math.sin(t*3)*12} -650 ${172+Math.sin(t*3)*18} -450Q120 -500 90 -560Z`} fill={c.hair} {...line}/>}
   {c.style==='bob'&&<path d="M-146 -600Q-160 -450 -120 -455H120Q160 -450 146 -600Z" fill={c.hair} {...line}/>}
   <path d={body} fill={`url(#${id}b)`} {...line}/>
   <g clipPath={`url(#${id}c)`}>
    <path d="M-130 -180H130V-130H-130Z" fill={c.extra==='coat'?c.top:c.pants}/>
    {c.extra==='open'&&<><path d="M-130 -460H-44L-62 -130H-130Z M130 -460H44L62 -130H130Z" fill="#2FA39A"/><path d="M-44 -460L-62 -130M44 -460L62 -130" stroke={INK} strokeWidth="7"/></>}
    {c.extra==='batik'&&Array.from({length:20},(_,i)=><path key={i} d={`M${-100+(i%5)*50+(Math.floor(i/5)%2)*24} ${-420+Math.floor(i/5)*64}q18 -20 30 0q-12 20 -30 0`} fill="#F0C36B"/>)}
    {c.extra==='stripe'&&[0,1,2,3].map(i=><rect key={i} x="-130" y={-418+i*62} width="260" height="28" fill="#4C9BE0"/>)}
    {c.extra==='flower'&&Array.from({length:14},(_,i)=><circle key={i} cx={-92+(i%4)*60+(Math.floor(i/4)%2)*26} cy={-400+Math.floor(i/4)*62} r="10" fill="#FFE9DD"/>)}
    {c.extra==='coat'&&<><path d="M-34 -460L0 -330L34 -460Z" fill="#5AA9E6"/><path d="M0 -330V-130" stroke={INK} strokeWidth="7"/><path d="M36 -300h46v40h-46z" fill="none" stroke={INK} strokeWidth="6"/></>}
    {c.extra==='apron'&&<path d="M-66 -400H66L80 -130H-80Z" fill="#FFF3DF" stroke={INK} strokeWidth="7"/>}
    {c.extra==='sarong'&&<path d="M-40 -460Q0 -400 40 -460" fill={c.skin} stroke={INK} strokeWidth="7"/>}
   </g>
   {c.extra==='apron'&&<path d="M-36 -270h72v44q-36 22 -72 0z" fill="#FFD968" stroke={INK} strokeWidth="7"/>}
   <g transform={`translate(0 ${HEAD_Y}) rotate(${headTilt} 0 110)`}>
    {c.style==='hijab'&&<path d="M0 -154Q158 -150 150 20Q156 120 96 178Q0 206 -96 178Q-156 120 -150 20Q-158 -150 0 -154Z" fill={c.hair} {...line}/>}
    {c.style!=='hijab'&&[-1,1].map(s=><ellipse key={s} cx={s*130} cy="14" rx="24" ry="30" fill={c.shade} {...line}/>)}
    <path d={c.style==='hijab'?'M0 -96Q112 -92 112 10Q108 112 0 116Q-108 112 -112 10Q-112 -92 0 -96Z':'M0 -134Q138 -130 134 8Q128 126 0 130Q-128 126 -134 8Q-138 -130 0 -134Z'} fill={`url(#${id}f)`} {...line}/>
    {(mood==='happy'||mood==='laugh'||c.style==='hijab')&&[-1,1].map(s=><ellipse key={s} cx={s*82} cy="46" rx="18" ry="11" fill="#F0705F" opacity=".42"/>)}
    <g transform={`translate(${look*9} 4)${c.style==='hijab'?' scale(.9)':''}`}><Face {...{mood,t,mouth,blink,look}} skin={c.skin} brow={c.style==='peci'?'#CFCFD8':c.style==='hijab'?'#4A2A20':c.hair}/>
     <path d="M-8 22Q0 34 10 24" fill="none" stroke={c.shade} strokeWidth="8" strokeLinecap="round"/>
     {c.mustache&&<path d="M0 34Q-26 24 -46 46Q-20 52 0 44Q20 52 46 46Q26 24 0 34Z" fill="#E4E4EA" stroke={INK} strokeWidth="6"/>}
     {c.glasses&&<g fill="none" stroke={INK} strokeWidth="8"><circle cx="-44" cy="0" r="39"/><circle cx="44" cy="0" r="39"/><path d="M-6 -2Q0 -8 6 -2"/></g>}</g>
    {c.style==='messy'&&<path d="M-142 -16Q-160 -130 -70 -150L-84 -182L-30 -160L-10 -198L24 -160L74 -184L76 -148Q160 -124 142 -16Q120 -42 112 -78Q60 -62 30 -92Q-10 -60 -50 -88Q-84 -60 -112 -72Q-122 -40 -142 -16Z" fill={c.hair} {...line}/>}
    {c.style==='pony'&&<path d="M-142 0Q-166 -152 0 -156Q166 -152 142 0Q124 -62 88 -88Q10 -40 -70 -92Q-120 -60 -142 0Z" fill={c.hair} {...line}/>}
    {c.style==='bob'&&<path d="M-148 40Q-172 -154 0 -158Q172 -154 148 40Q128 0 122 -60Q0 -96 -122 -60Q-128 0 -148 40Z" fill={c.hair} {...line}/>}
    {c.style==='peci'&&<><path d="M-140 -10Q-140 -60 -118 -72H118Q140 -60 140 -10Q128 -44 112 -56H-112Q-128 -44 -140 -10Z" fill={c.hair} {...line}/><path d="M-118 -70Q-116 -172 -96 -178Q0 -196 96 -178Q116 -172 118 -70Q0 -92 -118 -70Z" fill="#26222F" {...line}/></>}
    {c.style==='cap'&&<><path d="M-136 -44Q-140 -168 0 -172Q140 -168 136 -44Q0 -84 -136 -44Z" fill="#E5404A" {...line}/><path d="M-60 -72Q60 -104 196 -34Q150 -14 60 -38Q0 -56 -60 -72Z" fill="#B92D38" {...line}/></>}
    {c.style==='caping'&&<><path d="M-226 -56Q-60 -130 0 -232Q60 -130 226 -56Q0 -16 -226 -56Z" fill="#E6C27A" {...line}/><path d="M-120 -88Q0 -58 120 -88M-66 -134Q0 -112 66 -134" fill="none" stroke="#B98E45" strokeWidth="7"/></>}
    {c.style==='hijab'&&<path d="M-112 92Q0 176 112 92Q120 170 60 200Q0 214 -60 200Q-120 170 -112 92Z" fill={c.hair} {...line}/>}
    {mood==='shock'&&[-1,0,1].map(i=><path key={i} d={`M${i*60} -240L${i*76} -290`} stroke="#fff" strokeWidth="12" strokeLinecap="round" opacity={t<.8?1:0}/>)}
    {mood==='sad'&&<path d={`M70 ${26+t*60%70}q16 24 0 30q-16 -6 0 -30`} fill="#6CC7F5" stroke={INK} strokeWidth="4"/>}
    {(mood==='sleepy'||pose==='sleepy')&&[0,1,2].map(i=>{const q=(t*.45+i/3)%1;return <text key={i} x={120+q*70} y={-110-q*130} fontSize={34+q*42} fontWeight="800" fill="#fff" stroke={INK} strokeWidth="6" paintOrder="stroke" opacity={Math.sin(q*3.14)}>Z</text>;})}
   </g>
  </g>
  {!sit&&<>{arm(-1,lh)}{arm(1,rh,held)}</>}</g>
  {sit&&legs}
  {sit&&<g transform={`translate(0 ${SIT_DROP})`}>{arm(-1,lh)}{arm(1,held?[112,-345]:rh,held)}</g>}
  {pose==='swat'&&clap(t)<.05&&[-2,-1,0,1,2].map(i=><path key={i} d={`M${i*44} ${-462+Math.abs(i)*16}L${i*72} ${-522+Math.abs(i)*30}`} stroke="#FFD93D" strokeWidth="15" strokeLinecap="round"/>)}
  {pose==='itch'&&<g><circle cx="-128" cy="-318" r="17" fill="#F0503F" stroke={INK} strokeWidth="6"/>{[-1,0,1].map(i=><path key={i} d={`M${-172+i*8} ${-318+i*34}l-34 ${i*16}`} stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity={Math.sin(t*12+i)>-.2?1:0}/>)}</g>}
 </g>;
};
