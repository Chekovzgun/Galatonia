// Enumerate the complete built site, not merely the affected articles. Keep
// quotation attributions separate and check every image caption and placement.
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
import {parse} from 'parse5';
import {publicVisualCaptionRegistry as registry} from '../src/lib/archon-regional-map.mjs';

export async function checkInWorldCaptions(root=resolve('dist')){
 const images=new Map(), quotes=[];
 const walk=(node,fn)=>{fn(node);for(const child of node.childNodes??[])walk(child,fn)};
 const text=node=>node.nodeName==='#text'?node.value:(node.childNodes??[]).map(text).join('');
 const attr=(node,key)=>node.attrs?.find(a=>a.name===key)?.value;
 const forbidden=/\b(?:illustrative|canon|canonical|canonisation|artist[’']s interpretation|representative rather than|not independent evidence)\b/i;
 async function scan(directory){
  for(const file of await readdir(directory,{withFileTypes:true})){
   const path=resolve(directory,file.name);
   if(file.isDirectory()){await scan(path);continue;}
   if(!file.name.endsWith('.html'))continue;
   const route=relative(root,path).replaceAll('\\','/');
   const doc=parse(await readFile(path,'utf8'));
   walk(doc,node=>{
    if(node.tagName!=='figure')return;
    const children=[];walk(node,child=>children.push(child));
    const caption=children.find(child=>child.tagName==='figcaption');
    const img=children.find(child=>child.tagName==='img');
    if(!img){if(caption)quotes.push({route,caption:text(caption).trim()});return;}
    assert.ok(caption,'Uncaptioned visual '+route);
    const src=attr(img,'src');
    assert.ok(attr(img,'alt')?.trim(),'Missing alt '+src);
    // The navigation affordance is not part of the artwork caption.
    const value=(caption.childNodes??[]).filter(child=>!(attr(child,'class')??'').split(' ').includes('contextual-artwork-context')).map(text).join('').trim();
    assert.ok(!forbidden.test(value),route+' contains out-of-world caption: '+value);
    const record=registry.entries.find(r=>r.src===src);
    assert.ok(record,route+' unregistered visual '+src);
    assert.equal(value,record.caption,route+' '+src+' exact public caption');
    (images.get(src)??(images.set(src,[]),images.get(src))).push(route);
   });
  }
 }
 await scan(root);
 assert.equal(images.size,registry.distinctVisuals);
 assert.equal([...images.values()].flat().length,registry.captionedVisualPlacements);
 for(const record of registry.entries)assert.deepEqual(images.get(record.src)?.sort(),[...record.routes].sort(),record.src+' exact placement roster');
 assert.equal(quotes.length,2,'historical quotations remain outside the visual caption register');
 assert.ok(quotes.every(q=>q.caption.startsWith('— Grand Marshal Lorraine Voltrune')));
 console.log('Verified '+registry.captionedVisualPlacements+' in-world visual captions for '+registry.distinctVisuals+' distinct visuals, with complete placement roster and two unchanged quotation attributions.');
}
