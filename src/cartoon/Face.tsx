import React from 'react';
import {INK} from './art';
import type {Mood} from './spec';

/** Wajah bersama untuk tokoh dan benda hidup. Pusat (0,0), lebar mata ±46. */
export const Face:React.FC<{mood:Mood;t:number;mouth:number;blink:number;look?:number;skin?:string;brow?:string}>=({mood,t,mouth,blink,look=0,skin,brow=INK})=>{
 const arc=mood==='laugh'||mood==='happy'&&blink<.3;
 const open=(mood==='sleepy'?.42:mood==='smug'?.6:mood==='angry'?.75:mood==='sad'?.8:1)*Math.max(.06,blink);
 const big=mood==='shock'?1.25:1, pup=mood==='shock'?8:14;
 const B:{[k in Mood]:[number,number]}={neutral:[-52,0],happy:[-60,-4],laugh:[-62,-6],sad:[-54,-16],angry:[-44,17],shock:[-76,-5],sleepy:[-48,-5],confused:[-58,-9],smug:[-50,5],dizzy:[-58,-10]};
 const [by,tilt]=B[mood];
 const talk=mouth>.1;
 return <g>
  {[-1,1].map(s=><g key={s} transform={`translate(${s*44} 0)`}>
   {arc?<path d="M-24 8Q0 -30 24 8" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round"/>:
    mood==='dizzy'?<path d="M0 0q5 -7 10 0t-13 9t-9 -18t24 -3t4 27t-33 -2" transform={`rotate(${t*240*s})`} fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round"/>:
    <><ellipse rx={25*big} ry={31*big*open} fill="#fff" stroke={INK} strokeWidth="6"/>
     {open>.25&&<><circle cx={look*10} cy={mood==='sad'?6:2} r={Math.min(pup,26*open)} fill={INK}/><circle cx={look*10+5} cy={-4} r={pup*.3} fill="#fff"/></>}
     {skin&&open<.9&&open>.25&&<path d={`M-27 ${-31*open+3}Q0 ${-31*open-12} 27 ${-31*open+3}`} fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round"/>}</>}
   <path d={`M-25 0Q0 ${mood==='angry'?2:-11} 25 0`} transform={`translate(0 ${by+(mood==='confused'&&s>0?-14:0)}) rotate(${-tilt*s})`} fill="none" stroke={brow} strokeWidth="13" strokeLinecap="round"/>
  </g>)}
  <g transform="translate(0 56)">
   {talk||mood==='shock'||mood==='laugh'?
     <g><path d={mood==='laugh'?`M-36 -12Q0 -4 36 -12Q34 ${24+mouth*14} 0 ${26+mouth*14}Q-34 ${24+mouth*14} -36 -12Z`:`M${-20-mouth*6} 0Q0 ${-12-mouth*6} ${20+mouth*6} 0Q${20+mouth*4} ${16+(mood==='shock'?16:0)+mouth*20} 0 ${18+(mood==='shock'?16:0)+mouth*20}Q${-20-mouth*4} ${16+(mood==='shock'?16:0)+mouth*20} ${-20-mouth*6} 0Z`} fill="#6B1F2B" stroke={INK} strokeWidth="7" strokeLinejoin="round"/>
      <ellipse cy={14+mouth*12} rx={12} ry={5+mouth*3} fill="#FF8C92"/></g>:
    mood==='angry'?<path d="M-26 -4H26V14H-26Z M-9 -4V14M9 -4V14" fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>:
    <path d={mood==='happy'?'M-30 -6Q0 28 30 -6':mood==='sad'?'M-24 14Q0 -12 24 14':mood==='smug'?'M-16 6Q12 12 30 -8':mood==='confused'||mood==='dizzy'?'M-26 4Q-13 -10 0 4T26 4':mood==='sleepy'?'M-12 4H12':'M-20 2Q0 10 20 2'} fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round"/>}
  </g>
 </g>;
};
