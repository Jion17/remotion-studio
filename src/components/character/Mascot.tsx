import React from 'react';
import {z} from 'zod';
import {Eyes,Brows,Mouth} from './Face';
import type {FaceExpression} from '../../types/storyboard';

export const creatures={fox:'Rubah',cat:'Kucing',bunny:'Kelinci',bear:'Beruang',owl:'Burung hantu',bot:'Robot',sprout:'Tunas',dino:'Dinosaurus'};
export const outfits={scarf:'Syal',bow:'Dasi kupu-kupu',pilot:'Kacamata',star:'Bintang',none:'Tanpa aksesori'};
export const sizes={mini:'Mungil',round:'Bulat',tall:'Tinggi'};
const hex=z.string().regex(/^#[0-9a-f]{6}$/i);
const Base=z.object({
  v:z.literal(1), name:z.string().trim().min(1).max(32),
  kind:z.enum(['fox','cat','bunny','bear','owl','bot','sprout','dino']),
  gear:z.enum(['scarf','bow','pilot','star','none']),
  shape:z.enum(['mini','round','tall']), color:hex, accent:hex,
});
const Custom=Base.extend({
  v:z.literal(2),kind:z.literal("custom"),idea:z.string().max(1000).default(""),
  layers:z.array(z.tuple([z.union([hex,z.enum(["color","accent"])]),z.string().regex(/^M[MLQCHVZ0-9., +\s-]{2,499}$/)])).min(4).max(24),
  details:z.record(z.enum(["headphones","crown","leaves","scarf","glasses","bow","star","horns","wings","flowers"]),z.union([hex,z.literal("accent")])).optional(),
});
export const MascotSchema=z.discriminatedUnion("v",[Base,Custom]);
export type Mascot=z.infer<typeof MascotSchema>;
type Pose={mascot:Mascot; expression:FaceExpression; blink:number; mouth:number; left:number; right:number; t:number};
const ink='#17243A',cream='#FFF4DB';
const edge={stroke:ink,strokeWidth:7,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};
export const MascotBody:React.FC<Pose>=({mascot,expression,blink,mouth,left,right,t})=>{
 if(mascot.v===2)return <Freeform {...{mascot,expression,blink,mouth,left,right,t}}/>;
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

// The model supplies geometry and flat colors only. Speech and pose use the existing rig.
function Freeform({mascot:m,expression,blink,mouth,left,right,t}:Omit<Pose,'mascot'>&{mascot:z.infer<typeof Custom>}){
 const d=m.details??{}, swell=Math.sin(t*2.2);
 const fill=(c:string|undefined)=>c==='color'?m.color:c==='accent'||!c?m.accent:c;
 const scale=m.shape==='round'?'1 1':m.shape==='mini'?'.92 .84':'.82 1.04';
 return <g transform={`translate(0 230) scale(${scale}) translate(-200 -425)`}
   style={{'--brand-background':ink,'--brand-accent':'#F2798B'} as React.CSSProperties}>
  {[-1,1].map(s=><g key={s} transform={`translate(200 0) scale(${s} 1)`}>
   <rect x="21" y="354" width="52" height="70" rx="24" fill={m.color} {...edge}/>
   <path d="M26 402Q48 396 68 402" stroke={ink} strokeWidth="8" opacity=".18"/>
   {d.wings&&<path transform={`rotate(${swell*10} 99 253)`} d="M84 238Q121 161 196 142Q202 197 162 217Q191 213 191 210Q177 255 148 255Q172 263 172 263Q140 301 90 289Z" fill={fill(d.wings)} {...edge}/>}
   {d.horns&&<path d="M48 103Q128 97 134 13Q178 75 99 153Z" fill={fill(d.horns)} {...edge}/>}
  </g>)}
  <g transform={`rotate(${swell*1.15} 200 350)`}>
   <path d="M115 311Q117 235 200 230Q283 235 285 311L279 360Q272 395 200 396Q128 395 121 360Z" fill={m.color} {...edge}/>
   <ellipse cx="200" cy="344" rx="52" ry="43" fill={cream}/>
   {m.layers.map(([c,path],i)=><path key={i} d={path} {...edge} fill={fill(c)} strokeWidth={i===0?7:3.5}/>)}
   {d.leaves&&<g transform={`translate(200 112) rotate(${swell*3})`}>
    {[-54,-27,0,27,54].map(a=><g key={a} transform={`rotate(${a})`}><path d="M0 0Q-32 -55 0 -112Q34 -55 0 0" fill={fill(d.leaves)} {...edge} strokeWidth="4"/><path d="M0 -6L0 -84" stroke={ink} strokeWidth="5" opacity=".24"/></g>)}
   </g>}
   {d.headphones&&<g>
    <path d="M58 209V167C58 8 342 8 342 167V209" stroke={ink} strokeWidth="33" fill="none"/>
    <path d="M58 209V167C58 8 342 8 342 167V209" stroke={fill(d.headphones)} strokeWidth="21" fill="none"/>
    {[62,338].map(x=><g key={x} transform={`translate(${x} 201)`}><rect x="-31" y="-59" width="62" height="118" rx="29" fill={fill(d.headphones)} {...edge}/><rect x="-14" y="-41" width="28" height="82" rx="14" fill={ink} opacity=".34"/></g>)}
   </g>}
   {d.crown&&<g transform="translate(203 76) rotate(-8)"><path d="M-60 12L-79 -58L-29 -26L0 -80L35 -23L77 -57L61 12Z" fill={fill(d.crown)} {...edge}/><circle cy="-14" r="11" fill={m.accent}/></g>}
   {d.flowers&&[-2,-1,0,1,2].map(n=><g key={n} transform={`translate(${200+n*43} ${64+n*n*9})`}>
    {[0,72,144,216,288].map(a=><ellipse key={a} transform={`rotate(${a})`} cy="-14" rx="10" ry="14" fill={fill(d.flowers)} stroke={ink} strokeWidth="2"/>)}<circle r="10" fill="#FFE29A"/></g>)}
   <g transform="translate(200 205) scale(.84)">
    <ellipse rx="110" ry="92" fill={cream} stroke={ink} strokeWidth="4"/>
    <Eyes expression={expression} blink={blink}/><Brows expression={expression}/><Mouth expression={expression} openness={mouth}/>
    {(d.glasses||m.gear==='pilot')&&<g fill="none" {...edge} stroke={d.glasses?fill(d.glasses):ink}><circle cx="-45" cy="-7" r="35"/><circle cx="45" cy="-7" r="35"/><path d="M-10 -7H10"/></g>}
    {[-75,75].map(x=><ellipse key={x} cx={x} cy={31} rx="16" ry="9" fill="#F77D78" opacity=".5"/>)}
   </g>
   {(d.scarf||m.gear==='scarf')&&<g fill={fill(d.scarf)} {...edge}><path d="M202 294L242 292L264 362L234 373Z"/><rect x="119" y="287" width="162" height="33" rx="16"/></g>}
   {(d.star||m.gear==='star')&&<path transform="translate(200 349)" d="M0 -34L10 -10L35 -9L15 7L21 32L0 18L-21 32L-15 7L-35 -9L-10 -10Z" fill={fill(d.star)} {...edge} strokeWidth="4"/>}
   {(d.bow||m.gear==='bow')&&<g transform="translate(200 305)" fill={fill(d.bow)} {...edge}><path d="M0 0Q-63 -50 -49 26L0 6L49 26Q63 -50 0 0Z"/><circle r="14"/></g>}
  </g>
  {[left,right].map((angle,i)=><g key={i} transform={`translate(${i?280:120} 310) rotate(${angle})`}>
    <rect x="-16" y="-7" width="32" height="84" rx="16" fill={m.color} {...edge}/>
    <circle cy="76" r="21" fill={cream} {...edge}/>
  </g>)}
 </g>;
}
