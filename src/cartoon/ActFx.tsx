import React from 'react';
import {INK} from './art';
import type {Act} from './spec';

/** Animasi keterangan yang menempel pada pemeran utama: Zzz, pengisian energi, zat yang keluar, kaget, takut. */
export const ActFx:React.FC<{act:Act;x:number;y:number;s:number;t:number;len?:number}>=({act,x,y,s,t,len=3})=>{
 const k=Math.max(.8,Math.min(1.5,s/2.2)),wave=Math.sin(t*3);
 if(act==='sleep'||act==='drowsy')return <g>{Array.from({length:act==='sleep'?3:1},(_,i)=>{const q=(t*.42+i/3)%1;
  return <text key={i} x={x-20+q*90*k+Math.sin(q*7)*14} y={y-q*210*k} fontSize={(44+q*56)*k} fontWeight="800" fill="#fff" stroke={INK} strokeWidth="9" paintOrder="stroke" strokeLinejoin="round" opacity={Math.sin(q*3.14)}>Z</text>;})}</g>;
 if(act==='alert')return <g>{[-2,-1,0,1,2].map(i=><path key={i} d={`M${x+i*34*k} ${y-16*k+Math.abs(i)*12}L${x+i*54*k} ${y-(78+wave*8)*k+Math.abs(i)*24}`} stroke="#FFD93D" strokeWidth={15*k} strokeLinecap="round"/>)}</g>;
 if(act==='scared')return <g>{[0,1,2].map(i=>{const q=(t*1.3+i/3)%1;return <path key={i} transform={`translate(${x+(i-1)*62*k} ${y-20+(q*q*90-q*80)*k}) scale(${k})`} d="M0 -20Q17 6 0 15Q-17 6 0 -20Z" fill="#8ADCF7" stroke={INK} strokeWidth="6" opacity={1-q}/>;})}</g>;
 if(act==='charge'){const full=Math.min(5,Math.floor(Math.min(1,t/Math.max(1,len*.75))*5.99));
  return <g transform={`translate(${x+40} ${y-80*k}) scale(${k})`}><rect x="118" y="-20" width="20" height="40" rx="8" fill={INK}/><rect x="-124" y="-44" width="246" height="88" rx="20" fill="#fff" stroke={INK} strokeWidth="9"/>
   {[0,1,2,3,4].map(i=><rect key={i} x={-108+i*44} y="-28" width="36" height="56" rx="8" fill={i<full?'#3DB65F':i===full&&wave>0?'#A9E3B8':'#E4E9EE'}/>)}<path d="M10 -74L-28 8H2L-10 72L34 -16H4Z" fill="#FFD93D" stroke={INK} strokeWidth="8" strokeLinejoin="round"/></g>;}
 if(act==='glow')return <g><defs><radialGradient id="actglow"><stop offset=".35" stopColor="#FFE98A" stopOpacity=".75"/><stop offset="1" stopColor="#FFE98A" stopOpacity="0"/></radialGradient></defs><ellipse cx={x} cy={y} rx={(128+wave*7)*s} ry={(92+wave*7)*s} fill="url(#actglow)"/>{Array.from({length:10},(_,i)=>{const q=(t*.38+i*.1)%1,a=i*2.4;
  return <circle key={i} cx={x+Math.cos(a)*(40+q*110)*s} cy={y+Math.sin(a)*(26+q*80)*s-q*30*s} r={(9-q*4)*Math.max(1.4,s)} fill={i%2?'#FFD93D':'#C9A2FF'} stroke={INK} strokeWidth="5" opacity={Math.sin(q*3.14)}/>;})}</g>;
 return null;
};
