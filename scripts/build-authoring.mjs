import {build,transform} from 'esbuild';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync,brotliCompressSync} from 'node:zlib';
import {packsSource} from './build-packs.mjs';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2);
if(args.some(arg=>arg!=='--check'))throw new Error('Usage: node scripts/build-authoring.mjs [--check]');
const check=args.includes('--check');

// Card pack data of the page: generated from data/card-packs.json before bundling.
const packsPath=path.join(projectRoot,'packs.js'),packs=packsSource();
if(!check)await writeFile(packsPath,packs);
else if((await readFile(packsPath,'utf8')).replaceAll('\r\n','\n')!==packs)throw new Error('packs.js is stale. Run npm run build:authoring.');

// Query versions are cache keys for the unbundled browser modules. Resolve the
// same local source once when two legacy importers use different cache keys.
const localVersionImports={
  name:'local-version-imports',
  setup(build){
    build.onResolve({filter:/\?v=/},args=>{
      const match=/^(\.{1,2}\/[^?#]+)\?v=[^&#]*$/.exec(args.path);
      if(match)return {path:path.resolve(args.resolveDir,match[1])};
    });
  }
};

const result=await build({
  absWorkingDir:projectRoot,
  entryPoints:['app.js'],
  outfile:'assets/authoring/app.js',
  bundle:true,
  format:'esm',
  platform:'browser',
  target:['es2022'],
  minify:true,
  legalComments:'eof',
  banner:{js:'/*! Includes @supabase/supabase-js 2.117.2. MIT license: SUPABASE-LICENSE. */'},
  plugins:[localVersionImports],
  metafile:true,
  write:false
});
if(Object.values(result.metafile.outputs).some(output=>output.imports.length))throw new Error('The authoring bundle must not request additional JavaScript modules.');

// (307) index.html loads one stylesheet. This list is the cascade: later files
// override earlier ones, so a new file goes where its <link> would have gone.
// authoring039.css is also loaded by the old redirect pages; the sources stay.
const stylesheets=['authoring039.css','authoring066.css','authoring067.css','authoring068.css','authoring071.css','authoring083.css',
  'authoring091.css','authoring170.css','authoring203.css','authoring276.css','authoring276-encounter.css','authoring276-compare.css'];
const cssPath='assets/authoring/app.css',sources=[];
for(const file of stylesheets){
  const source=await readFile(path.join(projectRoot,file),'utf8');
  // The joined file lives in another folder and must not start more requests.
  if(/@import|@charset|url\(/i.test(source))throw new Error(`${file} uses @import, @charset or url(), which the joined stylesheet does not support.`);
  sources.push(source);
}
const css=await transform(sources.join('\n'),{loader:'css',minify:true,legalComments:'none',sourcefile:cssPath});
if(css.warnings.length)throw new Error(`The authoring stylesheets have invalid CSS: ${css.warnings.map(w=>w.text).join(' / ')}`);
const styles=Buffer.from(css.code);

// The keys follow the content, so a changed bundle or stylesheet always gets a new address.
const pagePath=path.join(projectRoot,'index.html'),page=await readFile(pagePath,'utf8');
const cssLink=/(<link rel="stylesheet" href="assets\/authoring\/app\.css\?v=)[\w-]*(">)/g;
if(page.match(/<link rel="stylesheet"/g)?.length!==1||page.match(cssLink)?.length!==1)throw new Error(`index.html must load ${cssPath} as its only stylesheet.`);
const jsLink=/(<script type="module" src="assets\/authoring\/app\.js\?v=)[\w-]*("><\/script>)/g;
if(page.match(/<script/g)?.length!==1||page.match(jsLink)?.length!==1)throw new Error('index.html must load assets/authoring/app.js as its only script.');
const contentKey=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12);
const keyedPage=page.replace(cssLink,`$1${contentKey(styles)}$2`).replace(jsLink,`$1${contentKey(result.outputFiles[0].contents)}$2`);

const license=await readFile(path.join(projectRoot,'assets/cloud/SUPABASE-LICENSE'));
const outputs=[...result.outputFiles,{path:path.join(projectRoot,cssPath),contents:styles},{path:pagePath,contents:Buffer.from(keyedPage)},
  {path:path.join(projectRoot,'assets/authoring/SUPABASE-LICENSE'),contents:license}];
for(const output of outputs){
  if(check){
    let current;
    try{current=await readFile(output.path);}catch(error){if(error.code!=='ENOENT')throw error;}
    if(!current?.equals(Buffer.from(output.contents)))throw new Error(`${path.relative(projectRoot,output.path)} is missing or stale. Run npm run build:authoring.`);
  }else{
    await mkdir(path.dirname(output.path),{recursive:true});
    await writeFile(output.path,output.contents);
  }
}
const bundle=result.outputFiles[0].contents;
console.log(JSON.stringify({mode:check?'verified':'built',modules:Object.keys(result.metafile.inputs).length,javascriptRequests:1,bytes:bundle.length,gzipBytes:gzipSync(bundle).length,brotliBytes:brotliCompressSync(bundle).length,
  stylesheets:stylesheets.length,cssBytes:styles.length,cssGzipBytes:gzipSync(styles).length}));
