import {build} from 'esbuild';
import {mkdir,readFile,writeFile,cp,readdir,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist/admin',{recursive:true});
const files=await readdir('.', {withFileTypes:true});
for(const f of files)if(f.isFile()&&/\.(webp|jpg|jpeg|png|svg|ico|css|txt|xml)$/.test(f.name)&&!f.name.startsWith('.'))await cp(f.name,'dist/'+f.name);
await cp('journey','dist/journey',{recursive:true});
await cp('admin/index.html','dist/admin/index.html');
for(const route of ['overview','students','payments','website-editor','storage','login']){await mkdir('dist/admin/'+route,{recursive:true});await cp('admin/index.html','dist/admin/'+route+'/index.html');}
await cp('admin/admin.css','dist/admin/admin.css');
await cp('application-success','dist/application-success',{recursive:true});
const source=await Promise.all(['src/legacy/content.ts','src/legacy/stories.ts','src/legacy/admission.ts','src/legacy/app.ts'].map(f=>readFile(f,'utf8')));
await build({stdin:{contents:source.join('\n;\n'),loader:'ts'},outfile:'dist/site.js',target:'es2022',minify:true,legalComments:'none'});
await build({entryPoints:['src/public.ts','src/admin.ts','src/success.ts'],bundle:true,splitting:true,format:'esm',outdir:'dist',entryNames:'[name]',target:'es2022',minify:true});
await cp('dist/admin.js','dist/admin/admin.js');
let html=await readFile('index.html','utf8');
await writeFile('dist/index.html',html);
await writeFile('dist/_headers','/admin/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' blob:; frame-ancestors \'none\'\n');

