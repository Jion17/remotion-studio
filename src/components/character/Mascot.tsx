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
const Child=Base.extend({
  v:z.literal(3),kind:z.literal("child"),idea:z.string().max(1000).default(""),
  child:z.enum(["boy","girl"]),hair:z.enum(["straight","curly"]),glasses:z.enum(["round","square","none"]),
  skin:hex,hairColor:hex,frameColor:hex,
});
export const MascotSchema=z.discriminatedUnion("v",[Base,Custom,Child]);
export type Mascot=z.infer<typeof MascotSchema>;
type Pose={mascot:Mascot; expression:FaceExpression; blink:number; mouth:number; left:number; right:number; t:number};
const ink='#17243A',cream='#FFF4DB';
const edge={stroke:ink,strokeWidth:7,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};
export const MascotBody:React.FC<Pose>=({mascot,expression,blink,mouth,left,right,t})=>{
 if(mascot.v===3)return <ChildBody {...{mascot,expression,blink,mouth,left,right,t}}/>;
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

const curls=[
 [-103,-41,29],[-110,-79,33],[-102,-116,34],[-73,-140,37],[-40,-156,32],[-5,-158,40],
 [35,-155,33],[70,-143,38],[101,-117,31],[111,-84,32],[104,-48,27],
 [-86,-98,30],[-53,-112,31],[-19,-107,34],[17,-117,35],[51,-115,31],[84,-99,30],
 [-64,-82,19],[-29,-77,18],[16,-86,19],[74,-79,17]
];
function ChildBody({mascot:m,expression,blink,mouth,left,right,t}:Omit<Pose,'mascot'>&{mascot:z.infer<typeof Child>}){
 const {skin,hairColor,frameColor,color,accent}=m;
 const curly=m.hair==='curly',girl=m.child==='girl';
 const scale=m.shape==='mini'?1:m.shape==='tall'?.85:1.06;
 const sway=Math.sin(t*2.7), eyes=expression==='thinking'?-6:expression==='pointing'?4:0;
 const line={...edge,strokeWidth:5};
 return <g style={{'--brand-background':ink,'--brand-accent':'#F46876'} as React.CSSProperties}>
  {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
   <rect x="9" y="146" width="45" height="72" rx="15" fill={accent} {...line}/>
   <path d="M15 190H49" stroke="#ffffff" strokeOpacity=".21" strokeWidth="9"/>
   <path d="M11 207Q33 194 55 202Q85 210 78 230H11Z" fill="#FFFBED" {...line}/>
   <path d="M12 218H78V228H12Z" fill={color}/>
   <path d="M39 201L34 210M50 202L45 211" {...line}/>
  </g>)}
  <path d="M-59 83Q-90 63 -71 48Q-35 25 0 48Q46 25 74 54Q87 69 58 89L65 154Q58 169 0 165Q-58 169 -65 154Z" fill={color} {...line}/>
  <path d="M-55 150Q0 158 55 150" stroke={ink} opacity=".22" strokeWidth="11" fill="none"/>
  <path d="M-42 135L-30 112H30L42 135Z" fill={ink} opacity=".16"/>
  <path d="M-17 74L-20 102M17 74L20 95" stroke="#fff8db" strokeWidth="5" strokeLinecap="round"/>
  <path d="M-30 62Q0 99 30 62" fill={skin} {...line}/>
  {m.gear==='star'&&<path d="M0 85L7 100L23 101L11 113L15 130L0 121L-15 130L-11 113L-23 101L-7 100Z" fill="#FFD05A" {...line}/>}
  <g transform={`translate(0 ${m.shape==='tall'?-37:-23}) rotate(${1.8*sway}) scale(${scale})`}>
   {girl&&[-1,1].map(s=><g key={s} transform={`scale(${s} 1) rotate(${sway*4} 98 -60)`}>
    <ellipse cx="125" cy="-44" rx="42" ry="55" fill={hairColor} {...line}/>
    <circle cx="110" cy="-74" r="14" fill={color} {...line}/>
   </g>)}
   <ellipse cy="-58" rx="131" ry="108" fill={hairColor} {...line}/>
   {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
    <ellipse cx="114" cy="10" rx="23" ry="29" fill={skin} {...line}/>
    <path d="M115 0Q133 -3 122 19" fill="none" stroke="#AC513B" strokeOpacity=".55" strokeWidth="6" strokeLinecap="round"/>
   </g>)}
   <path d="M-114 -40Q-114 -127 0 -125Q114 -127 114 -40L113 12Q108 99 0 99Q-108 99 -113 12Z" fill={skin} {...line}/>
   <path d="M-105 12Q-84 82 0 85Q84 82 105 12Q103 91 0 96Q-103 91 -105 12" fill="#A64734" opacity=".17"/>
   {curly?<g transform={`translate(0 ${sway*1.8})`}>
    {curls.map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r} fill={hairColor} stroke={ink} strokeWidth={6}/>)}
    {curls.map(([x,y,r],i)=><g key={i} transform={`translate(${x} ${y})`}>
      <circle r={r} fill={hairColor}/>
      <path d={`M${-r*.65} 0q0 ${-r*.77} ${r*.83} ${-r*.67}q${r*.62} ${r*.16} ${r*.34} ${r*.64}`} fill="none" stroke={i%3===0?'#F7B481':'#FFFFFF'} strokeOpacity={i%3===0?.29:.13} strokeWidth={r*.16} strokeLinecap="round"/>
    </g>)}
   </g>:<path d="M-113 -3Q-166 -163 -29 -170Q91 -188 119 -95L112 -14L86 -78Q28 -99 -6 -64L-4 -88Q-39 -57 -89 -68Z" fill={hairColor} {...line}/>}
   <g transform="translate(0 2) scale(1.08 1)">
    <Brows expression={expression}/>
    {[-1,1].map(s=><g key={s} transform={`translate(${s*44} -5)`}>
     <ellipse cy="40" cx={s*25} rx="16" ry="7" fill="#ED705F" opacity=".48"/>
     {expression==='happy'?<path d="M-14 0Q0 -20 14 0" {...edge} fill="none"/>:
      <g transform={`translate(${eyes} ${expression==='thinking'?-5:0}) scale(1 ${Math.max(.1,blink)})`}>
       <ellipse rx="16" ry={expression==='surprised'?24:20} fill="#fffaf0"/>
       <ellipse rx="12" ry="17" fill={ink}/><circle cx="4" cy="-8" r="4.7" fill="white"/><circle cx="-4" cy="5" r="2" fill="#B0CFE5"/>
      </g>}
     {m.glasses!=='none'&&<g stroke={frameColor} strokeWidth="6.5" fill="none">
       {m.glasses==='round'?<circle r="37"/>:<rect x="-37" y="-32" width="74" height="64" rx="14"/>}
       <path d={`M${s*37} -5L${s*62} -12`}/>
       <path d="M-25 -14Q-21 -23 -13 -25" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".72"/>
     </g>}
    </g>)}
    {m.glasses!=='none'&&<path d="M-8 -6Q0 -12 8 -6" fill="none" stroke={frameColor} strokeWidth="6"/>}
   </g>
   <path d="M-4 10Q-15 24 5 22" stroke="#A84D39" strokeWidth="4.5" strokeOpacity=".56" fill="none" strokeLinecap="round"/>
   <g transform="translate(0 7) scale(.88 .83)"><Mouth expression={expression} openness={mouth}/></g>
  </g>
  {[left,right].map((angle,i)=><g key={i} transform={`translate(${i?57:-57} 92) rotate(${angle})`}>
    <rect x="-18" y="-12" width="36" height="80" rx="18" fill={color} {...line}/>
    <path d="M-16 53H16" stroke={ink} opacity=".25" strokeWidth="8"/>
    <ellipse cy="74" rx="18" ry="21" fill={skin} {...line}/>
    {i===1&&expression==='pointing'&&<path d="M-5 80V108Q4 118 9 108V80" fill={skin} {...line}/>}
  </g>)}
 </g>;
}
