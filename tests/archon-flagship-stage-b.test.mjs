import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
import {verifyStageBHeadings} from '../scripts/archon-flagship-stage-b-render.mjs';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:20*1024*1024});
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const r=JSON.parse(read('sources/editorial/archon-flagship-stage-b.json'));
const base='40216af9862628bb841ac591070e5a41564dc45e',head='80d4d927ed4ca1b1dcef5d233581640cdbe9f6d1';
const acceptedTree='930bba654770dffda37117a531bc639e19c8a122',acceptedHead='b0d83c49e95add080ddd530841e8547b54313ca2';
const linkDestinations=s=>[...s.matchAll(/\]\(([^)]+)\)/g)].map(x=>x[1]);
const unique=xs=>[...new Set(xs)].sort();
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const lines=(s,re)=>s.split('\n').filter(l=>re.test(l));
test('Flagship Stage B: exact eight author-approved consolidation areas, unique links, headings, specialist canon and all artwork protected',()=>{
 assert.equal(r.baseline,head);assert.equal(r.baselineTree,base);assert.equal(r.baselineCI,512);assert.equal(r.option,'C');
 const acceptance=r.stageAAcceptance;
 assert.equal(acceptance.head,head);assert.equal(acceptance.ci,512);assert.equal(acceptance.runId,50707419422);assert.equal(acceptance.result,'success');assert.equal(acceptance.artifactId,17399356007);assert.equal(acceptance.artifactSHA256,'630b981ee40e24c369c077227af0fd1d9b06a7f1c310dc5c6459a5dccd8c7893');assert.equal(acceptance.archiveIntegrity,'passed');assert.equal(acceptance.failures,0);assert.equal(acceptance.canonicalCodices,498);assert.equal(acceptance.publicRoutes,510);assert.equal(acceptance.screenshots,1376);assert.equal(acceptance.protectedBlobs,555);assert.equal(acceptance.productionDeployment,'skipped');

 if(process.env.CI){assert.equal(git('rev-parse',head+'^{tree}').trim(),base);assert.equal(git('rev-parse',acceptedHead+'^{tree}').trim(),acceptedTree);}
 const path='src/content/articles/archon-sphere.md',before=git('show',base+':'+path),after=read(path);
 assert.equal(r.sourcePath,path);assert.equal(blob(before),r.baselineBlob);assert.equal(blob(after),r.targetBlob);
 assert.equal(r.revisionAreas,8);
 assert.deepEqual(r.edits.map(x=>x.id),Array.from({length:8},(_,i)=>'B0'+(i+1)));
 let expected=before;
 for(const e of r.edits){
   assert.ok(e.changes.length>0);
   for(const c of e.changes){assert.notEqual(c.before,c.after);assert.equal(expected.split(c.before).length,2,e.id);expected=expected.replace(c.before,c.after);}
 }
 assert.equal(after,expected,'exact only authorised passage consolidation');
 assert.equal(after.split('\n---\n')[0],before.split('\n---\n')[0],'frontmatter untouched');
 const oldLinks=linkDestinations(before),newLinks=linkDestinations(after);
 assert.equal(oldLinks.length,241);assert.equal(newLinks.length,238);assert.equal(unique(oldLinks).length,211);
 assert.equal(r.beforeLinkOccurrences,oldLinks.length);assert.equal(r.afterLinkOccurrences,newLinks.length);assert.equal(r.uniqueLinkDestinations,unique(oldLinks).length);
 assert.deepEqual(unique(newLinks),unique(oldLinks),'every unique reference destination preserved');
 const headingBefore=lines(before,/^#{2,6} /),headingAfter=lines(after,/^#{2,6} /);
 assert.equal(r.addedHeading,'Mesomaic Matriarchy');assert.equal(r.addedAnchor,'mesomaic-matriarchy');
 assert.deepEqual(headingAfter,headingBefore.flatMap(x=>x==='### Misan Republic and Gnomish civilisation'?[x,'### Mesomaic Matriarchy']:[x]));
 const slugger=new GithubSlugger(),anchors=headingAfter.map(h=>slugger.slug(h.replace(/^#+ /,'')));
 for(const f of artworkByArticle['archon-sphere'])assert.ok(anchors.includes(f.target),'approved artwork target '+f.target);
 assert.equal(artworkByArticle['archon-sphere'].length,49);
 assert.deepEqual(lines(after,/<figure|<img|<figcaption|^\|/),lines(before,/<figure|<img|<figcaption|^\|/),'existing artwork and tables exactly preserved');
 for(const [p,sha] of Object.entries(r.specialistSourceBlobs)){
   assert.equal(blob(read(p)),sha);assert.equal(git('rev-parse',base+':'+p).trim(),sha);
 }
 for(const [id,evidence] of Object.entries(r.specialistEvidence)){
   const p='src/content/articles/'+id+'.md';assert.ok(r.specialistSourceBlobs[p]);for(const passage of evidence)assert.ok(read(p).includes(passage),id+': '+passage);
 }
 assert.match(after,/### Mesomaic Matriarchy\n\nPragmatic coexistence/);
 assert.match(after,/### Misan Republic and Gnomish civilisation\n\nThe Sphere shares/);
 assert.equal(after.split('*Further information: [Economy of the Archon Sphere](/Galatonia/articles/archonian-economy/).*').length,2);
 assert.equal(after.split('*Further information: [Archonian Cultural Traditions](/Galatonia/articles/archonian-cultural-traditions/).*').length,2);
 const rd=r.renderedDelta;
 assert.equal(rd.beforeParagraphCount,129);assert.equal(rd.afterParagraphCount,128);
 assert.equal(rd.headingsBefore.length,58);assert.equal(rd.headingsAfter.length,59);
 assert.deepEqual(rd.headingsAfter.map(x=>x[0]),anchors);
 verifyStageBHeadings(rd.headingsAfter,rd.tocAfter,r);
 assert.equal((rd.reverseSplices.reduce((n,x)=>n+x.before.length-x.after.length,rd.afterParagraphCount)),rd.beforeParagraphCount);
 assert.equal(r.canonicalCodices,498);assert.equal(r.publicRoutes,510);assert.equal(r.artworkPlacements,145);
 const allowed=[path,'sources/editorial/archon-flagship-stage-b.json','tests/archon-flagship-stage-a.test.mjs','tests/archon-flagship-stage-b.test.mjs','scripts/check-site.mjs','scripts/check-whole-site-browser.mjs','scripts/check-er03-browser.mjs','scripts/check-em05-browser.mjs','scripts/archon-flagship-stage-b-render.mjs'].sort();
 assert.deepEqual(r.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',base,acceptedTree,'--').trim().split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',base,acceptedTree,'--','public','src/data','phase-viii','sources/master-timeline','.github'),'');
 assert.deepEqual(git('diff','--name-only',base,acceptedTree,'--','src/content/articles').trim().split('\n'),[path]);
});
