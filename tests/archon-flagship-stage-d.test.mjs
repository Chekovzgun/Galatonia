import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {historicalReferenceNote,historicalReferenceGroups,exhibitReferencePresentation} from '../src/lib/archon-reference-presentation.mjs';
import {nationalExhibits} from '../src/lib/national-exhibits.mjs';
import historicalGuide from '../phase-viii/em08-historical-reference-guide.json' with {type:'json'};
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:20*1024*1024});
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const r=JSON.parse(read('sources/editorial/archon-flagship-stage-d.json'));
const base='a5e01277725a023c7bfaef968bbc81da0b42368a',head='b33a2d3454ca28d00af9da7b103210a2092b76e3';
const acceptedTree='41b80eca42568460689d98226b545031944b9897',acceptedHead='ac0ac611d11b81afce62ff52aff37feb7088ac90';
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const article=id=>'src/content/articles/'+id+'.md';
const title=p=>JSON.parse(read(p).match(/^title:\s*(.*)$/m)[1]);
const unique=x=>[...new Set(x)];
const stageC=JSON.parse(read('sources/editorial/archon-flagship-stage-c.json'));
test('Flagship Stage D prerequisite: exact-head Stage C acceptance with immutable final rendered evidence',()=>{
 assert.equal(r.baseline,head);assert.equal(r.baselineTree,base);assert.equal(r.baselineCI,514);assert.equal(r.option,'C');
 if(process.env.CI){assert.equal(git('rev-parse',head+'^{tree}').trim(),base);assert.equal(git('rev-parse',acceptedHead+'^{tree}').trim(),acceptedTree);}
 const a=r.stageCAcceptance;assert.ok(a,'Stage C final regression must be accepted before consolidation');
 assert.equal(a.head,head);assert.equal(a.ci,514);assert.equal(a.runId,50711089294);assert.equal(a.result,'success');
 assert.equal(a.artifactId,17400103719);assert.equal(a.artifactSHA256,'89f2bf9d713b148bc4826d8908a8af472998200c1ad1aa2ed62a4b6be5a7f8de');assert.equal(a.archiveEntries,1535);
 assert.equal(a.profileArtifactId,17400602168);assert.equal(a.profileArtifactSHA256,'14624dd1198514be7f5cb1e859859cb56dd0bcc5571ed4f90ad34e4fe17da1b7');assert.equal(a.profileArchiveEntries,21);
 assert.equal(a.archiveIntegrity,'passed');assert.equal(a.failures,0);assert.equal(a.canonicalCodices,498);assert.equal(a.publicRoutes,510);assert.equal(a.protectedBlobs,555);
 assert.equal(a.screenshots,1376);assert.equal(a.pageVisits,1020);assert.equal(a.artworkPlacements,145);assert.equal(a.internalLinks,24175);assert.equal(a.checkedFragments,5167);assert.equal(a.expandedConfigurations,1992);
 assert.equal(a.profileGroups,6);assert.equal(a.profileRows,33);assert.equal(a.profileConfigurations,10);assert.equal(a.profileScreenshots,20);assert.equal(a.profileNoJavaScript,'passed');assert.equal(a.productionDeployment,'skipped');
});
test('Flagship Stage D: seven exact authorised reference and presentation revisions, no source or visual asset changes',()=>{
 assert.equal(r.stage,'D');assert.equal(r.revisionAreas,7);assert.deepEqual(r.areas.map(x=>x.id),Array.from({length:7},(_,i)=>'D0'+(i+1)));
 assert.equal(r.canonicalCodices,498);assert.equal(r.publicRoutes,510);assert.equal(r.artworkPlacements,145);
 const [d1,d2,d3,d4,d5,d6,d7]=r.areas;
 const original=historicalGuide.groups.map(g=>({title:g.title,links:g.links.map(l=>({label:l.label,href:l.href}))}));
 assert.deepEqual(r.historicalGroupsBefore,original);
 assert.equal(d1.groupsBefore,4);assert.equal(d1.groupsAfter,5);
 assert.deepEqual(historicalReferenceGroups,r.historicalGroupsAfter);
 assert.equal(historicalReferenceGroups.length,5);
 assert.equal(historicalReferenceNote,d1.noteAfter);
 assert.ok(git('show',base+':src/components/HistoricalReferenceGuide.astro').includes(d1.noteBefore));
 const oldLinks=original.flatMap(g=>g.links),links=historicalReferenceGroups.flatMap(g=>g.links),oldHrefs=oldLinks.map(l=>l.href),hrefs=links.map(l=>l.href);
 assert.equal(oldLinks.length,18);assert.equal(links.length,32);assert.equal(unique(hrefs).length,32);
 assert.deepEqual(hrefs.filter(h=>oldHrefs.includes(h)),oldHrefs,'all eighteen previous references retained in original relative order');
 assert.deepEqual(hrefs.filter(h=>!oldHrefs.includes(h)).map(h=>h.split('/').at(-2)).sort(),d2.additionalArticleIds.slice().sort());
 assert.equal(d2.additionalArticleIds.length,14);assert.equal(d2.previousLinks,18);assert.equal(d2.targetLinks,32);
 const source=read(article('archon-sphere')),history=source.split('## History\n')[1].split('## Geography\n')[0];
 const historyLinks=unique([...history.matchAll(/\]\((\/Galatonia\/articles\/[^/]+\/)\)/g)].map(m=>m[1])).sort();
 assert.equal(historyLinks.length,31);assert.deepEqual(historyLinks,d2.historyArticleDestinations);assert.deepEqual(hrefs.filter(h=>h!=='/Galatonia/history/').sort(),historyLinks);
 for(const l of links)assert.equal(l.label,l.href==='/Galatonia/history/'?'History and Chronology':title(article(l.href.split('/').at(-2))));
 const events=JSON.parse(read('src/data/timeline.json')).events;
 const eventIds=unique([...history.matchAll(/\/Galatonia\/history\/#(event-\d+)/g)].map(m=>m[1]));
 assert.equal(eventIds.length,24);assert.deepEqual(eventIds,d5.historyEventIds);for(const id of eventIds)assert.ok(events.some(e=>e.id===id));
 const exhibits=nationalExhibits['archon-sphere'];assert.equal(exhibits.length,7);assert.deepEqual(exhibitReferencePresentation,r.exhibits);
 assert.deepEqual(Object.keys(exhibitReferencePresentation),exhibits.map(e=>e.id));
 const beforeComponent=git('show',base+':src/components/NationalExhibits.astro');
 for(const e of exhibits){
  const detail=exhibitReferencePresentation[e.id],note=d3.changes.find(x=>x.id===e.id),ref=d4.exhibitSources.find(x=>x.id===e.id);
  assert.ok(beforeComponent.includes(note.before));assert.equal(detail.note,note.after);assert.notEqual(note.before,note.after);
  assert.deepEqual(ref,{id:e.id,target:detail.target,context:detail.context,sources:detail.sources});
  assert.equal(detail.target,e.target);assert.ok(source.split('\n').some(l=>/^#{2,3} /.test(l)&&l.replace(/^#+ /,'')===detail.context));
  assert.deepEqual(detail.sources.map(s=>s.href),e.sourceLinks);
  for(const s of detail.sources)assert.equal(s.label,s.href==='/Galatonia/history/'?'History and Chronology':title(article(s.href.split('/').at(-2))));
 }
 assert.equal(d3.changes.length,7);assert.equal(d4.exhibitSources.length,7);
 assert.equal(d5.chronologyLabelBefore,'Master chronology');assert.equal(d5.chronologyLabelAfter,'History and Chronology');assert.deepEqual(exhibits[3].events.map(e=>e.id),d5.exhibitEventIds);
 assert.equal(d5.exhibitEventIds.length,16);for(const e of exhibits[3].events){const s=events.find(x=>x.id===e.id);assert.equal(e.title,s.title);assert.equal(e.date,s.date.label);}
 assert.equal(d6.quotations.length,2);
 for(const quote of d6.quotations){assert.equal(blob(read(quote.path)),quote.blob);assert.ok(read(quote.path).includes(quote.markup));assert.ok(quote.markup.includes('The uniform belongs to the Sphere, not to the blood of the one who wears it.'));assert.ok(quote.markup.includes('Grand Marshal Lorraine Voltrune, first Grand Marshal of the Archon Sphere.'));}
 assert.ok(d6.quotations.find(q=>q.path===article('archon-armed-forces')).markup.includes('/Galatonia/articles/lorraine-voltrune/#doctrine-of-common-service'));
 const publicText=[historicalReferenceNote,...links.map(l=>l.label),...Object.values(exhibitReferencePresentation).flatMap(e=>[e.note,e.context,...e.sources.map(s=>s.label)])].join(' ');
 assert.doesNotMatch(publicText,/master chronology|established record|canonical|author.approved|source-led|editorial|worldbuilding|placeholder|illustrative/i);
 for(const [p,sha] of Object.entries({...r.sourceBlobs,...r.protectedPresentationBlobs})){assert.equal(blob(read(p)),sha,p);assert.equal(git('rev-parse',base+':'+p).trim(),sha,p);}
 for(const p of [article('archon-sphere'),article('archon-armed-forces'),article('lorraine-voltrune'),'src/data/timeline.json',...links.filter(l=>l.href.startsWith('/Galatonia/articles/')).map(l=>article(l.href.split('/').at(-2)))])assert.ok(r.sourceBlobs[p],p);
 assert.equal(stageC.addedRowCount+stageC.existingRowCount,33);
 const allowed=['src/lib/archon-reference-presentation.mjs','src/components/HistoricalReferenceGuide.astro','src/components/NationalExhibits.astro','sources/editorial/archon-flagship-stage-d.json','tests/archon-flagship-stage-c.test.mjs','tests/archon-flagship-stage-d.test.mjs','scripts/check-er03-browser.mjs','scripts/check-em05-browser.mjs','scripts/check-whole-site-browser.mjs'].sort();
 assert.deepEqual(r.allowedPaths,allowed);assert.deepEqual(git('diff','--name-only',base,acceptedTree,'--').trim().split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',base,acceptedTree,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','.github'),'');
});
