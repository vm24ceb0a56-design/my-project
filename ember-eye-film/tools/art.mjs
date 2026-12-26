// Makes the site pictures in img/ from scenes/wall-art*.js. Run: NODE_PATH=$(npm root -g) node tools/art.mjs [name,name] (no names = all)
import { fileURLToPath } from 'node:url';
const ALL='arora,arora0,mirea,mirea2,mirea-nav,ember,ember-mask,night,off,bond,bond2,still,day,burger,burger2,map';
import { createRequire } from 'node:module';import { writeFileSync,mkdirSync } from 'node:fs';import { createServer } from 'node:http';import { readFile } from 'node:fs/promises';import { join, extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), here=fileURLToPath(new URL('..',import.meta.url)),out=join(here,'img');mkdirSync(out,{recursive:true});
const T={'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg','.png':'image/png'};
const s=createServer(async(q,r)=>{const p=q.url.split('?')[0];try{r.setHeader('content-type',T[extname(p)]||'text/html');r.end(p==='/'?'<canvas></canvas>':await readFile(join(here,p)))}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch(),pg=await b.newPage();pg.on('console',m=>m.type()==='error'&&console.error(m.text().slice(0,3000)));pg.setDefaultTimeout(0);await pg.goto(`http://localhost:${s.address().port}/`);
for(const n of (process.argv[2]||ALL).split(',')){const t=Date.now();const d=await pg.evaluate(async n=>{const m=await import('/scenes/wall-art.js');await m.FONT();await document.fonts.load('600 40px "Inter Tight"');const c=await m.make(n);return c.toDataURL('image/jpeg',.93)},n);writeFileSync(join(out,n+'.jpg'),Buffer.from(d.split(',')[1],'base64'));console.log(n,((Date.now()-t)/1000).toFixed(1),'s',(d.length*.75/1024|0)+' KB')}
await b.close();s.close();
