import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import type {Metadata, Scene} from "../types/storyboard";
import {Finish} from "./Finish";
import {Paper, Rough} from "./Kit";
import {back, clamp, eio, elastic, hash, mulberry32} from "./math";

type Skill = NonNullable<Metadata["visualSkill"]>;

export function templateFor({pack, style}: Skill) {
  const seed = hash(pack, style);
  const family =
    /pixel|minecraft|8-bit|brick|voxel|retro-game|ps2|one-bit/.test(style) ? "pixel" :
    /watercolo|crayon|paint|ink-wash|sketch|riso|crosshatch|pencil/.test(style) ? "paint" :
    /paper|cut-out|collage|sticker|woodcut|shadow-puppet/.test(style) ? "paper" :
    /board|doodle|draw|line|stick-figure|chalk|marker/.test(style) ? "ink" :
    /chart|graph|stat|bars|data|milestone|showdown/.test(style) ? "chart" :
    /map|route|transit|travel|satellite|atlas/.test(style) ? "route" :
    /poly|3d|iso|clay|diorama|glass|roblox/.test(style) ? "facets" :
    /hud|blueprint|circuit|tech|lidar|math|diagram|code|screen/.test(style) ? "grid" :
    /film|news|archive|document|noir|dossier|case-file|vintage|cinema/.test(style) ? "film" : "poster";
  return {family, seed};
}

export const Artwork: React.FC<{skill: Skill; scene: Scene; portrait: boolean}> = ({skill, scene, portrait}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {family, seed} = templateFor(skill);
  const rng = mulberry32(seed);
  const t = frame / fps;
  const time = clamp(t / Math.min(1.1, scene.duration * .65));
  const enter = skill.pack === "Claude Animation Skills" ? elastic(time) : back(time, .65);
  const light = ["paint","paper","ink"].includes(family) && !/chalk|blackboard/.test(skill.style);
  const ink = light ? "#182636" : "#f7f2e6";
  const bg = light ? "#fff6dd" : family === "film" ? "#262329" : "#0d1b2b";
  const accent = `hsl(${seed%360} 78% ${light ? 39 : 67}%)`;
  const secondary = `hsl(${(seed+145)%360} 68% 57%)`;
  const colors = [ink,accent,secondary,bg];
  const visual = scene.visuals[0];
  const items = visual?.items?.slice(0,5) ?? [];
  const values = items.map(i=>i.value ?? 0);
  const max = Math.max(...values,1);
  const isChart = family === "chart" && visual?.type === "list" && items.every(i=>typeof i.value === "number") && values.some(v=>v>0) && values.every(v=>v>=0);
  const icon = items[0]?.icon || (visual?.type === "icon" ? visual.content : "");
  const art = <svg width="100%" height="100%" viewBox="0 0 900 760">
    <defs>
      {family === "paint" && <Rough id="brush" seed={seed%100} freq={.025} scale={12}/>}
      <clipPath id="panel"><rect width="900" height="760" rx={family==="pixel"?0:46}/></clipPath>
    </defs>
    <g clipPath="url(#panel)">
      <rect width="900" height="760" fill={bg}/>
      {family === "paint" && <Paper id="paper" opacity={.55}/>}
      {family === "grid" || family === "chart" ?
        Array.from({length:24},(_,i)=><path key={i} d={`M${40*i} 0v760 M0 ${40*i}h900`} stroke={accent} opacity=".22"/>) :
       family === "film" ? Array.from({length:16},(_,i)=><path key={i} d={`M${60*i-30+t*22%60} 25h30m-30 710h30`} stroke={ink} strokeWidth="19"/>) :
       Array.from({length:36},(_,i)=>{
         const x=rng()*900, y=rng()*760, size=5+rng()*36;
         return <rect key={i} x={x} y={y+Math.sin(t+i)*12} width={size} height={size} fill={accent}
           opacity=".14" rx={family==="pixel"?0:size/2}/>;
       })}
      {family==="chart" && !isChart && <g transform="translate(450 380)">
        {[345,320,295].map((r,i)=><circle key={r} r={r} fill="none" stroke={i%2?secondary:accent}
          strokeWidth={i===0?10:4} opacity={.8-i*.15} pathLength={1} strokeDasharray=".18 .07"
          transform={`rotate(${(i%2?1:-1)*t*(12+i*8)})`}/>)}
      </g>}
      {family==="route" && <g fill={accent}>
        <path d="M40 575Q200 350 430 410T845 135" fill="none" stroke={secondary} strokeWidth={9}
          pathLength={1} strokeDasharray="1" strokeDashoffset={1-eio(time)}/>
        <circle cx="40" cy="575" r="19"/><circle cx="845" cy="135" r={18+5*Math.sin(t*5)}/>
      </g>}
      {family==="facets" && <g transform={`translate(450 375) rotate(${6*Math.sin(t)}) scale(${enter})`} opacity=".55">
        <path fill={accent} d="M0 -295 L295 -120 0 50 -295 -120Z"/>
        <path fill={secondary} d="M0 50L295 -120V148L0 315Z"/>
        <path fill={ink} d="M0 50L-295 -120V148L0 315Z"/>
      </g>}
      {isChart ? items.map((item,i)=>{
        const w=740/items.length,h=440*values[i]/max*eio(time);
        return <g key={i} transform={`translate(${80+w*(i+.5)} 605)`}>
          <rect x={-w*.35} width={w*.7} y={-h} height={h} fill={i%2?accent:secondary} rx="12"/>
          <text y={-h-20} fill={ink} fontSize="44" textAnchor="middle">{item.value}</text>
          <text y="55" fill={ink} fontSize="26" textAnchor="middle">{item.label.slice(0,10)}</text>
        </g>;
      }) : <g transform={`translate(450 ${380+Math.sin(t*2)*13}) scale(${Math.max(.01,enter)*6}) translate(-50 -50)`}
          filter={family==="paint"?"url(#brush)":family==="paper"?"drop-shadow(2px 3px 0 #241d3455)":undefined}
          shapeRendering={family==="pixel"?"crispEdges":"auto"}>
        {scene.art?.length ? scene.art.map(({d,c},i)=>
          <path key={i} d={d} fill={family==="ink" && time<.8?"none":colors[c]}
            stroke={family==="ink"||family==="paper"?ink:colors[c]} strokeWidth={family==="ink"?1.2:.45}
            strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-clamp(time*1.6-i*.07)}/>
        ) : <>
          <circle cx="50" cy="50" r="43" stroke={accent} fill="none" strokeWidth="2" strokeDasharray="4 2" transform={`rotate(${t*15} 50 50)`}/>
          <text x="50" y="66" fontSize="47" textAnchor="middle" fill={ink}>{icon && icon.length<=7 ? icon : visual?.value ?? "✦"}</text>
        </>}
      </g>}
    </g>
  </svg>;
  return <div style={{position:"absolute",width:portrait?800:750,height:portrait?676:634,
    left:portrait?140:56,top:portrait?885:205}}>
    {skill.pack.includes("Madhav") || family==="film" ? <Finish fr={frame} bloom={0}>{art}</Finish> : art}
  </div>;
};
