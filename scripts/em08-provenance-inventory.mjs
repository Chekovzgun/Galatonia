import {phaseVIIIProduction,historicalSource,historicalBlob} from './phase-viii-approved-snapshot.mjs';
// EM08: read-only provenance inventory; no edits or inferred primary-document attributions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {artworkByArticle,artworkAssets} from '../src/lib/em06-artwork.mjs';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024}).trimEnd();
const read=p=>p.startsWith('src/content/articles/')?historicalSource(p):readFileSync(p,'utf8');
export const guide=JSON.parse(read('phase-viii/em08-historical-reference-guide.json'));
const baseline='1eb5b2276a50fbc9589d5b5b37ea67d79d6b78ba';
const text=s=>s.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
export function provenanceInventory(){
 // EM08 is additive presentation only. This gate is stricter than the earlier authorised single-article exception.
 assert.equal(git('diff','--name-only',baseline,phaseVIIIProduction,'--','src/content/articles/','src/data/','public/','sources/','src/lib/em06-artwork.mjs','src/components/ContextualArtwork.astro'),'');
 const assetRoute='src/pages/em06/[asset].webp.ts';
 assert.equal(read(assetRoute).trimEnd(),git('show',baseline+':'+assetRoute).replace('em06-artwork.mjs','em06-public-artwork.mjs'));
 const frozenArchives=['Galatonia_EM06_Phone_1.zip','Galatonia_EM06_Phone_2.zip','Galatonia_EM06_Phone_3_retry.zip','Galatonia_EM06_Final_Display.zip'].map(n=>'phase-viii/'+n);
 for(const path of frozenArchives)assert.equal(git('hash-object',path),git('rev-parse',baseline+':'+path));
 const articlePaths=git('ls-tree','-r','--name-only',phaseVIIIProduction,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).sort();
 assert.equal(articlePaths.length,434);
 const articleIds=articlePaths.map(p=>p.split('/').at(-1).replace(/\.md$/,''));
 const source=read(guide.source.path),history=source.slice(source.indexOf('## History\n'),source.indexOf('## Geography\n'));
 assert.equal(historicalBlob(guide.source.path),guide.source.blob);
 const historyLinks=[...new Set([...history.matchAll(/\/Galatonia\/articles\/[^/]+\//g)].map(m=>m[0]))].sort();
 const eventIds=[...new Set([...history.matchAll(/\/Galatonia\/history\/#(event-\d+)/g)].map(m=>m[1]))];
 const guideLinks=guide.groups.flatMap(g=>g.links);
 assert.equal(guide.groups.length,4);assert.equal(guideLinks.length,18);assert.equal(new Set(guideLinks.map(l=>l.href)).size,18);
 assert.deepEqual(guideLinks.filter(l=>l.id!=='chronology').map(l=>l.href).sort(),historyLinks);
 assert.equal(historyLinks.length,17);assert.equal(eventIds.length,24);
 for(const l of guideLinks){
  assert.equal(historicalBlob(l.path),l.blob,l.id+' source');
  if(l.id==='chronology'){
   assert.deepEqual(l.eventIds,eventIds);
   const timeline=JSON.parse(read(l.path));assert.equal(timeline.events.length,200);assert.equal(timeline.eras.length,15);
   for(const id of eventIds)assert.ok(timeline.events.some(e=>e.id===id),id);
  }else{assert.ok(history.includes(l.passage));assert.ok(articleIds.includes(l.id));}
 }
 const quotations=[],otherCandidates=[];
 for(const path of articlePaths){
  const raw=read(path),id=path.split('/').at(-1).replace(/\.md$/,'');
  const figures=[...raw.matchAll(/<figure\b[^>]*class=["'][^"']*\bhistorical-quotation\b[^"']*["'][^>]*>[\s\S]*?<\/figure>/gi)];
  for(const m of figures){
   const quote=m[0].match(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/i)?.[1]??'';
   const caption=m[0].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1]??'';
   quotations.push({id,path,line:raw.slice(0,m.index).split('\n').length,quote:text(quote),attribution:text(caption),links:[...caption.matchAll(/href=["']([^"']+)["']/g)].map(x=>x[1]),markup:m[0],review:quote&&caption?'inventory; provenance review required':'incomplete markup; review required'});
  }
  const remaining=raw.replace(/<figure\b[^>]*class=["'][^"']*\bhistorical-quotation\b[^"']*["'][^>]*>[\s\S]*?<\/figure>/gi,m=>m.replace(/[^\n]/g,' '));
  for(const m of remaining.matchAll(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>|(?:^>[ \t]?.*(?:\n>[ \t]?.*)*)/gmi))otherCandidates.push({id,path,line:remaining.slice(0,m.index).split('\n').length,markup:m[0],review:'unclassified blockquote candidate; manual review required'});
 }
 const maxim='The uniform belongs to the Sphere, not to the blood of the one who wears it.';
 for(const id of ['lorraine-voltrune','archon-armed-forces']){
  const q=quotations.find(q=>q.id===id&&q.quote===maxim);assert.ok(q,id+' original maxim');
  assert.ok(q.attribution.includes('Grand Marshal Lorraine Voltrune, first Grand Marshal of the Archon Sphere.'));
  q.review='verified wording and named attribution; primary document and exact occasion/date not established';
 }
 const flagshipQuote=quotations.find(q=>q.id==='archon-armed-forces'&&q.quote===maxim);
 assert.ok(flagshipQuote.links.includes('/Galatonia/articles/lorraine-voltrune/#doctrine-of-common-service'));
 const artwork=Object.entries(artworkByArticle).flatMap(([article,items])=>items.map(item=>({article,...item,provenance:item.id==='EM06-M002'||item.id==='EM06-M003'?'cartographic reference with explicit limitations':'approved illustrative representation, not authenticated primary evidence'})));
 assert.equal(artwork.length,39);assert.equal(new Set(artwork.map(a=>a.id)).size,33);assert.equal(Object.keys(artworkAssets).length,66);assert.equal(Object.keys(artworkByArticle).length,30);
 for(const a of artwork){assert.ok(a.caption&&a.alt);for(const d of a.derivatives)assert.equal(artworkAssets[d.path.split('/').at(-1)].sha256,d.sha256);}
 return {schema:1,baseline,articleCount:articleIds.length,articleIds,guideLinkCount:18,historyEventIds:eventIds,quotationCount:quotations.length,quotations,otherCandidates,artwork,artworkPlacementCount:39,uniqueArtworkCount:33,derivativeCount:66,archiveHashes:frozenArchives.map(path=>({path,blob:git('hash-object',path)})),scope:'Historical Phase VIII production snapshot inventory of marked-up quotations and blockquote candidates; not certification of every inline quotation or historical attribution. Artwork record preservation checked against frozen EM06 sources.'};
}
