import { publicVisualCaption as visualCaption, regionalMapCorrection } from '../src/lib/archon-regional-map.mjs';
// EM06 exact rendered image coverage, including no-script fallback.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { publicArtworkByArticle as artworkByArticle, publicArtworkAssets as artworkAssets } from '../src/lib/archon-regional-map.mjs';
const root=resolve('dist'),out=resolve('qa-em06'),base='/Galatonia/';
await mkdir(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith(base))return res.writeHead(404).end();
  let file=resolve(root,decodeURIComponent(u.pathname.slice(base.length)));
  if(file!==root&&!file.startsWith(root+sep))return res.writeHead(403).end();
  if((await stat(file)).isDirectory())file=resolve(file,'index.html');
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port+base;
const browser=await chromium.launch({headless:true});
const rows=[];
const mapOut=resolve('qa-regional-map');
await mkdir(mapOut,{recursive:true});
const mapRows=[];
try{
 for(const name of Object.keys(artworkAssets)){
  const response=await fetch(origin+'em06/'+name);assert.equal(response.status,200);
  const bytes=Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.length,artworkAssets[name].bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),artworkAssets[name].sha256);
 }
 for(const width of [1440,390])for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,deviceScaleFactor:1});
  await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [id,figures] of Object.entries(artworkByArticle)){
   errors.length=0;await page.goto(origin+'articles/'+id+'/');
   await page.locator('.article-layout[data-artwork-ready="true"]').waitFor();
   assert.equal(await page.locator('[data-artwork-id]').count(),figures.length);
   for(const item of figures){
    const figure=page.locator('[data-artwork-id="'+item.id+'"]');
    await figure.evaluate(f=>{const panel=f.closest('details.article-section');if(panel)panel.open=true;});
    await figure.scrollIntoViewIfNeeded();
    await figure.locator('img').evaluate(async img=>{await img.decode();});
    const info=await figure.evaluate(f=>{
     const heading=document.getElementById(f.dataset.artworkTarget),panel=f.closest('details.article-section'),img=f.querySelector('img'),r=f.getBoundingClientRect();
     const body=panel?.querySelector(':scope > .article-section-content');
     const previous=[...body?.children??[]].slice(0,[...body?.children??[]].indexOf(f)).filter(n=>/^H[3-6]$/.test(n.tagName)).at(-1);
     const correctSubsection=heading?.tagName==='H2'?!previous:previous===heading;
     return {target:!!heading&&heading.closest('details.article-section')===panel&&!!panel&&correctSubsection,caption:f.querySelector('figcaption').textContent.trim(),alt:img.alt,width:img.naturalWidth,left:r.left,right:r.right,doc:document.documentElement.scrollWidth};
    });
    assert(info.target&&info.caption.includes(visualCaption(base+'em06/'+item.derivatives[0].path.split('/').at(-1),item.caption))&&info.alt===item.alt&&info.width>0,id+' '+item.id);
    assert(info.left>=-1&&info.right<=width+1&&info.doc<=width+2,'Artwork containment '+id+' '+width);
    const file=id+'-'+item.id+'-'+width+'-'+theme+'.png';
    await figure.screenshot({path:resolve(out,file),animations:'disabled'});
    rows.push({id,asset:item.id,width,theme,file,target:item.target});
    if(item.id===regionalMapCorrection.asset.id){
     assert.equal(await figure.locator(':scope > a').getAttribute('href'),base+'em06/'+regionalMapCorrection.asset.derivatives[1].path.split('/').at(-1));
     // Stabilise map geometry after all preceding visible images decode.
     await figure.evaluate(async f=>{await Promise.all([...f.closest('details.article-section').querySelectorAll('img')].filter(img=>img.getClientRects().length).map(img=>img.decode()));});
     await figure.scrollIntoViewIfNeeded();
     await figure.screenshot({path:resolve(mapOut,file),animations:'disabled'});
     mapRows.push({id,target:item.target,width,theme,file,mode:'enhanced'});
    }
   }
   assert.deepEqual(errors,[]);
  }
  await page.goto(origin+'articles/galatonia/');assert.equal(await page.locator('[data-artwork-id]').count(),0);
  await context.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 const p=await nojs.newPage();
 for(const [id,figures] of Object.entries(artworkByArticle)){
  await p.goto(origin+'articles/'+id+'/');
  assert.equal(await p.locator('.contextual-artwork-collection [data-artwork-id]').count(),figures.length);
  for(const item of figures){
   const f=p.locator('[data-artwork-id="'+item.id+'"]');
   await f.scrollIntoViewIfNeeded();await f.locator('img').evaluate(img=>img.decode());
   assert.equal(await f.locator('.contextual-artwork-context a').getAttribute('href'),'#'+item.target);
  }
 }
 await nojs.close();
 assert.equal(rows.length,512);
 assert.equal(mapRows.length,8);
 // Narrow viewport and no-JavaScript fallback must retain a readable, linked map.
 for(const javascriptEnabled of [true,false]){
  const c=await browser.newContext({javaScriptEnabled:javascriptEnabled,viewport:{width:320,height:720},colorScheme:'light',deviceScaleFactor:1});
  try{
   const p=await c.newPage();
   for(const {article:id,target} of regionalMapCorrection.placements){
    await p.goto(origin+'articles/'+id+'/');
    const figure=p.locator('[data-artwork-id="'+regionalMapCorrection.asset.id+'"]');
    assert.equal(await figure.count(),1);
    if(javascriptEnabled){
     await p.locator('.article-layout[data-artwork-ready="true"]').waitFor();
     await figure.evaluate(f=>{const panel=f.closest('details.article-section');if(panel)panel.open=true;});
    }else{
     assert.equal(await p.locator('.contextual-artwork-collection [data-artwork-id="'+regionalMapCorrection.asset.id+'"]').count(),1);
     assert.equal(await figure.locator('.contextual-artwork-context a').getAttribute('href'),'#'+target);
    }
    await figure.scrollIntoViewIfNeeded();
    await figure.locator('img').evaluate(img=>img.decode());
    const info=await figure.evaluate(f=>({width:f.getBoundingClientRect().width,left:f.getBoundingClientRect().left,right:f.getBoundingClientRect().right,documentWidth:document.documentElement.scrollWidth,alt:f.querySelector('img').alt,caption:f.querySelector('figcaption').childNodes[0].textContent.trim()}));
    assert(info.width>0&&info.left>=-1&&info.right<=321&&info.documentWidth<=322,id+' 320px containment');
    assert.equal(info.alt,regionalMapCorrection.asset.alt);assert.equal(info.caption,regionalMapCorrection.asset.caption);
    const mode=javascriptEnabled?'enhanced':'no-js';
    const file=id+'-'+mode+'-320-light.png';
    await figure.screenshot({path:resolve(mapOut,file),animations:'disabled'});
    mapRows.push({id,target,width:320,theme:'light',file,mode});
   }
  }finally{await c.close();}
 }
 assert.equal(mapRows.length,12);
 await writeFile(resolve(mapOut,'manifest.json'),JSON.stringify({asset:regionalMapCorrection.asset.id,masterSha256:regionalMapCorrection.asset.master.sha256,placements:2,screenshots:mapRows.length,noJavaScript:'passed',rows:mapRows},null,2)+'\n');
 await writeFile(resolve(out,'manifest.json'),JSON.stringify({placements:128,articles:52,derivatives:126,screenshots:rows.length,noJavaScript:'passed',rows},null,2)+'\n');
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
