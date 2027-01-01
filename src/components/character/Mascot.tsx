import React from 'react';
import {z} from 'zod';
import {Eyes,Brows,Mouth} from './Face';
import type {FaceExpression} from '../../types/storyboard';

export const creatures={fox:'Rubah',cat:'Kucing',bunny:'Kelinci',bear:'Beruang',owl:'Burung hantu',bot:'Robot',sprout:'Tunas',dino:'Dinosaurus'};
export const outfits={scarf:'Syal',bow:'Dasi kupu-kupu',pilot:'Kacamata',star:'Bintang',none:'Tanpa aksesori'};
export const sizes={mini:'Mungil',round:'Bulat',tall:'Tinggi'};
const hex=z.string().regex(/^#[0-9a-f]{6}$/i);
export const MascotSchema=z.object({
  v:z.literal(1), name:z.string().trim().min(1).max(32),
  kind:z.enum(['fox','cat','bunny','bear','owl','bot','sprout','dino']),
  gear:z.enum(['scarf','bow','pilot','star','none']),
  shape:z.enum(['mini','round','tall']), color:hex, accent:hex,
});
export type Mascot=z.infer<typeof MascotSchema>;
type Pose={mascot:Mascot; expression:FaceExpression; blink:number; mouth:number; left:number; right:number; t:number};
const ink='#17243A',cream='#FFF4DB';
const edge={stroke:ink,strokeWidth:7,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};
export const MascotBody:React.FC<Pose>=({mascot,expression,blink,mouth,left,right,t})=>{
 const {color,accent,kind,gear,shape}=mascot;
 const round=shape==='round',tall=shape==='tall',robot=kind==='bot';
 const headY=tall?-23:round?7:16,headScale=tall?.87:round?1.02:1.08;
 const width=round?96:tall?61:72;
 const sway=Math.sin(t*2.5);
 const head=robot?'M-132 -48Q-132 -103 -78 -103H78Q132 -103 132 -48V47Q132 102 78 102H-78Q-132 102 -132 47Z':
  kind==='fox'?'M-113 -40Q-95 -109 0 -109Q95 -109 113 -40L147 20L123 23L139 45Q65 107 0 110Q-65 107 -139 45L-123 23L-147 20Z':
  kind==='owl'?'M-127 -110L-69 -85Q0 -114 69 -85L127 -110L121 -35Q164 107 0 113Q-164 107 -121 -35Z':
  kind==='dino'?'M-125 20Q-118 -118 -15 -116Q85 -119 100 -47Q156 -35 144 40Q134 107 9 107Q-123 107 -125 20Z':
  'M-126 -5C-126 -145 126 -145 126 -5Q157 105 0 107Q-157 105 -126 -5Z';
 return <g style={{'--brand-background':ink,'--brand-accent':'#FF788C'} as React.CSSProperties}>
  {(kind==='cat'||kind==='fox'||kind==='dino')&&<g transform={`rotate(${sway*7} -50 177)`}>
   <path d="M-34 198Q-172 235 -174 110Q-128 145 -94 132Q-68 129 -34 198Z" fill={color} {...edge}/>
   <path d="M-168 119L-139 135L-149 147L-129 149L-158 165Z" fill={cream}/>
  </g>}
  {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
    <rect x={width*.22} y={187} width="45" height="48" rx={robot?9:20} fill={color} {...edge}/>
    <path d={`M${width*.22} 223q24 -9 46 0`} stroke={ink} opacity=".16" strokeWidth="9"/>
  </g>)}
  <path d={`M${-width} 164Q${-width} 38 0 46Q${width} 38 ${width} 164Q${width} 217 0 216Q${-width} 217 ${-width} 164Z`} fill={color} {...edge}/>
  <ellipse cy="161" rx={width*.66} ry="47" fill={cream}/>
  {gear==='star'&&<path d="M0 126L10 146L34 150L16 167L20 190L0 178L-20 190L-16 167L-34 150L-10 146Z" fill={accent} {...edge}/>}
  {gear==='scarf'&&<g fill={accent} {...edge}>
   <path d={`M25 101Q45 125 ${68+sway*6} 166L35 174L9 120Z`}/>
   <rect x="-78" y={headY+78} width="156" height="36" rx="18"/>
  </g>}
  {gear==='bow'&&<g transform={`translate(0 ${headY+117})`} fill={accent} {...edge}><path d="M0 0Q-63 -50 -49 26L0 6L49 26Q63 -50 0 0Z"/><circle r="14"/></g>}
  <g transform={`translate(0 ${headY}) scale(${headScale}) rotate(${1.7*sway})`}>
   {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`} fill={color}>
     {(kind==='cat'||kind==='fox')&&<g transform={`rotate(${sway*s*3} 85 -72)`}>
      <path d={kind==='fox'?'M32 -85Q107 -178 120 -162Q134 -113 107 -19Z':'M32 -79Q112 -150 116 -127L111 -20Z'} {...edge}/>
      <path d={kind==='fox'?'M65 -82L111 -139L97 -55Z':'M61 -78L103 -113L98 -54Z'} fill={accent}/>
     </g>}
     {kind==='bunny'&&<g transform={`rotate(${10+sway*4} 60 -83)`}><ellipse cx="60" cy="-121" rx="37" ry="91" {...edge}/><ellipse cx="60" cy="-131" rx="19" ry="62" fill={accent}/></g>}
     {kind==='bear'&&<><circle cx="90" cy="-83" r="46" {...edge}/><circle cx="90" cy="-83" r="26" fill={accent}/></>}
     {robot&&<rect x="113" y="-36" width="36" height="72" rx="13" fill={accent} {...edge}/>}
     {kind==='sprout'&&<path d={`M0 -86Q${-2+sway*6} -182 93 -165Q91 -99 0 -86Z`} fill={accent} {...edge}/>}
   </g>)}
   {kind==='dino'&&<path d="M-110 -45L-142 -94L-88 -92L-90 -144L-36 -117L-19 -165L14 -104Z" fill={accent} {...edge}/>}
   {robot&&<><path d="M0 -90V-146" {...edge}/><circle cy="-152" r="18" fill={accent} {...edge}/></>}
   <path d={head} fill={color} {...edge}/>
   {robot?<rect x="-109" y="-76" width="218" height="156" rx="42" fill={cream}/>:<path d="M0 -53C-88 -124 -147 24 -71 68Q0 114 71 68C147 24 88 -124 0 -53Z" fill={cream}/>}
   <g transform="translate(0 2) scale(.92)">
    <Eyes expression={expression} blink={blink}/><Brows expression={expression}/>
    <Mouth expression={expression} openness={mouth}/>
    {gear==='pilot'&&<g fill="none" {...edge}><circle cx="-45" cy="-7" r="35"/><circle cx="45" cy="-7" r="35"/><path d="M-10 -7Q0 -15 10 -7"/></g>}
   </g>
   {kind==='owl'?<path d="M-15 15Q0 1 15 15L0 32Z" fill={accent} stroke={ink} strokeWidth="3"/>:
    !robot&&<path d="M-10 13Q0 8 10 13Q0 33 -10 13" fill={ink}/>}
   {[-1,1].map(s=><ellipse key={s} cx={s*78} cy="28" rx="14" ry="8" fill="#fb7481" opacity=".58"/>)}
  </g>
  {[-1,1].map(s=><g key={s} transform={`translate(${s*(width-1)} 132) rotate(${s===1?right:left})`}>
    <rect x="-17" y="-9" width="34" height={tall?104:89} rx="17" fill={color} {...edge}/>
    <circle cy={tall?92:78} r="22" fill={robot?accent:cream} {...edge}/>
  </g>)}
 </g>
};
