const esbuild=require('esbuild');
const path=require('node:path');
const outfile=path.resolve(process.argv[2]||'../youtube-autopilot/dashboard/assets/js/motion-preview.js');
esbuild.buildSync({
  entryPoints:['scripts/motion-preview.tsx'],bundle:true,platform:'browser',
  globalName:'MotionPreview',minify:true,legalComments:'inline',outfile,
  define:{'process.env.NODE_ENV':'"production"'},
  alias:{'@':path.resolve('src')},
});
