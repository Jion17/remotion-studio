// Bundle with scripts/build-preview.cjs for the dashboard.
export {studio,library,loadLibrary,usagePage} from "./mascot-studio";
import type {Mascot} from "../src/components/character/Mascot";
import React from "react";
import {createRoot} from "react-dom/client";
import {CharacterComponent, CHARACTER_VIEWBOX} from "../src/components/Character";
import {DiagramRenderer} from "../src/components/diagram/DiagramRenderer";
import {brandPresets} from "../src/lib/colors";
import {motionAt} from "../src/templates/motion";
import {profiles} from "../src/templates/motion/profiles";

const labels = {trace:"Sapuan garis",scan:"Pemindaian",hop:"Lompatan",drift:"Melayang",orbit:"Orbit",fold:"Lipatan",pan:"Geser kamera",punch:"Aksen cepat",grow:"Pembesaran"};
const theme = Object.fromEntries(Object.entries(brandPresets.default).map(([k,v])=>["--brand-"+k,v]));
const words=[{word:"Pagi",start:.3,end:.9},{word:"Siang",start:1.2,end:1.6},{word:"Sore",start:2.1,end:2.6}];

export function mount(el:HTMLElement,pack:string,style:string,mascot?:Mascot){
  const profile=profiles.get(style);
  if(!profile&&!mascot)return;
  const root=createRoot(el),skill=profile?{pack,style}:undefined;
  let request=0, start=performance.now(),last=-1;
  const paused=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function draw(now:number){
    if(!el.isConnected)return;
    const frame=paused?84:Math.floor((now-start)*.03)%120;
    if(frame!==last){
      last=frame;
      const t=frame/30;
      const motion=motionAt(skill,t,4,t<1.1?.2:t<2?1.1:2);
      root.render(<>
        <svg role="img" aria-label="Pratinjau gerakan maskot dan diagram" viewBox="0 0 1280 580"
          style={{...theme,width:"100%",display:"block",borderRadius:12,background:"linear-gradient(135deg,#0F172A,#1E3A8A)"}}>
          <svg x={16} y={20} width={490} height={530} viewBox={CHARACTER_VIEWBOX}>
            <CharacterComponent mascot={mascot} character={{expression:"neutral",position:"center",scale:1,action:"point"}} motion={motion} frame={frame} fps={30} isTalking={t<3}/>
          </svg>
          <foreignObject x={500} y={0} width={780} height={580}>
            <div style={{height:580,display:"flex",alignItems:"center",fontFamily:"system-ui",color:"white",...motion?.visual}}>
              <DiagramRenderer skill={skill} frame={frame} fps={30} unit={.84} vertical={false} words={words} speechEnd={3}
                element={{type:"bars",animation:"pop",content:"",items:words.map(({word},i)=>({label:word,cue:word,value:[35,80,56][i]}))}}/>
            </div>
          </foreignObject>
        </svg>
        <small>{profile ? labels[profile.kind]+" · "+(profile.cadence ? profile.cadence+" langkah/detik" : "Gerak halus") : "Gerak bawaan"}</small>
      </>);
    }
    if(!paused) request=requestAnimationFrame(draw);
  }
  draw(start);
  return ()=>{cancelAnimationFrame(request);root.unmount()};
}
