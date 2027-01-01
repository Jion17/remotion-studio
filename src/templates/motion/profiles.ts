// Each entry specifies the gesture, entrance in hundredths of a second, excursion
// in design pixels, and optional stop-motion cadence. Never changes brand or content.
export const groups = {
  trace: "whiteboard:68:15 chalkboard:72:20:15 blueprint:62:10 colored-pencil:74:14:12 crayon-book:65:21:12 engraving:80:10 ipad-sketch:52:13 marker-paper:48:16 one-line:91:14 pen-plotter:84:8 sketchnote:55:19 telestrator:49:10 urban-sketch:78:17:15 woodcut:56:18:10 notepad-doodle:50:15:12 hand-drawn:76:14:12 cel-line-boil:44:19:10 crosshatch:78:13:12 sketchbook:57:16:12 board-explainer:58:12 canvas-explainer:73:15",
  scan: "ascii-crt:41:8:15 circuit-board:52:17 hologram-hud:55:12 lidar-survey:70:11 microscope:66:13 oscilloscope-math:56:10 security-xray:62:19 thermal-camera:58:17 spreadsheet:43:12 living-screencast:54:15 decode-explainer:47:15 ai-demo-reel:40:12",
  hop: "brick-toy:42:22:12 crayon-world:48:25:12 game-show:35:26 microgame:36:22:10 one-bit-dither:39:14:8 pixel-rpg:44:23:10 pop-art:31:21:15 rubber-hose:46:28 paper-popup:58:25 pixel-art-rpg:41:21:10 paper-pop-up:54:26 sticker-explainer:38:24 claymation:50:23:12 minecraft:44:20:10 roblox:39:26:15 stick-figure:37:22 pixel:36:24:12 pixel-arcade:37:21:10",
  drift: "backrooms:78:14 city-symphony:72:17 dark-documentary:80:12 double-exposure:82:16 firefly-pointillism:74:21 flow-field:62:24 impasto:71:14:15 ink-wash:82:18 paper-lantern:76:19 satellite-briefing:76:12 tilt-shift:61:16 ukiyoe:88:13 watercolor:86:20 watercolour:83:21 ukiyo-e:87:16 liquid-motion:65:25 anthropic:80:14 sims:53:14 luminous-cosmos-3d:87:19",
  orbit: "data-physical:63:15 flat-space-explainer:73:22 glass-product:67:18 iso-infographic:58:17 isometric-picture-book:66:18 lowpoly-island:62:22 precise-mechanism:56:13 white-model:70:17 low-poly-island:67:21 generative-abstract:73:26 kurzgesagt:61:25 low-poly:55:16:15 isometric:57:18 glass-bubble-3d:76:22 iso-diorama-3d:65:20 title-sequence-3d:74:15",
  fold: "art-deco:61:14 comic-history:52:20:12 gilded-illumination:72:12 halftone-dossier:59:16:15 instruction-manual:61:15 manga-panels:39:23:12 papercut-red:54:21:12 risograph:48:13:12 shadow-puppet:68:23 silkscreen-poster:46:20:12 stained-glass:72:16 vintage-collage:56:21:15 cut-out:50:24:12 red-papercut:57:21:12 cut-paper:55:20:12 riso:45:14:12 paper-lab-reel:54:20 retro-space-poster:57:18",
  pan: "archive-lighttable:75:18 assembly-line-diagram:57:22 briefing-board:53:16 desktop-flythrough:62:24 kino-montage:43:22 map-explainer:72:26 news-package:46:20 newsreel:57:17:15 printed-long-take:82:18 silent-film:66:15:12 transit-map:64:25 visual-investigation:71:20 map-route:69:28 vox:63:22 case-file-explainer:68:16 declassified-dossier:74:14 news-qa-reel:42:19 vox-explainer:65:20 model-showdown:49:24 reference-to-motion:58:18",
  punch: "caption-news:34:17 cel-anime-80s:37:23:12 countdown:33:25 hardcore-info:32:22 hd-2d:41:19:15 midcentury-toon:42:26 neon-tubes:37:14 pictogram-motion:39:18 pip-simulation:51:17 scifi-toon:39:22 scratch-film:38:15:12 silhouette-rhythm:40:20 spy-titles:44:20 stick-explainer:36:21 teardown:44:24 text-flash-cuts:28:20 flat-vector:43:18 breakdown:46:23 ps2:41:22:15 zach-3d-films:35:25 zach-d-films:33:26 large-presenter-teaching-reels:46:16 madhav-split-reels:42:21 launch-video:39:23 milestone-reveal:40:24 motion-effects:37:19 reel-export:34:20",
  grow: "bauhaus-shapes:49:19 dark-keynote:68:12 dataviz:63:16 memphis-diorama:47:22 swiss-motion:45:17 math-diagram:64:14 dan-koe:60:16 graph:65:16 minimalistic-graphics:50:18 math:62:14 vector-world-explainer:55:19 animated-chart:70:15 apple-launch-film:77:12 brand-intake:64:12 loop-cover:58:20 motion-brief-writer:57:14 motion-prompt-writer:53:16 newsletter-promo:44:17",
};
type Kind=keyof typeof groups;
export type Profile={kind:Kind; seconds:number; px:number; cadence:number};
export const profiles=new Map<string,Profile>();
for(const kind of Object.keys(groups) as Kind[]){
  for(const row of groups[kind].split(" ")){
    const [name,cs,px,fps]=row.split(":");
    if(profiles.has(name)) throw Error("Duplicate motion "+name);
    profiles.set(name,{kind,seconds:Number(cs)/100,px:Number(px),cadence:Number(fps||0)});
  }
}
