import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {nationalProfiles} from '../src/lib/national-profiles.mjs';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:20*1024*1024});
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const r=JSON.parse(read('sources/editorial/archon-flagship-stage-c.json'));
const base='930bba654770dffda37117a531bc639e19c8a122',head='b0d83c49e95add080ddd530841e8547b54313ca2';
const acceptedTree='a5e01277725a023c7bfaef968bbc81da0b42368a',acceptedHead='b33a2d3454ca28d00af9da7b103210a2092b76e3';
const path='src/lib/national-profiles.mjs';
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const {nationalProfiles:previous}=await import('data:text/javascript;base64,'+Buffer.from(git('show',base+':'+path)).toString('base64'));
test('Flagship Stage C: seven approved source-led areas, all prior national facts preserved, no speculative statistics published',()=>{
 assert.equal(r.baseline,head);assert.equal(r.baselineTree,base);assert.equal(r.baselineCI,513);assert.equal(r.option,'C');assert.equal(r.stage,'C');
 const a=r.stageBAcceptance;
 assert.equal(a.head,head);assert.equal(a.ci,513);assert.equal(a.runId,50708713968);assert.equal(a.result,'success');assert.equal(a.artifactId,17398954833);assert.equal(a.artifactSHA256,'be8297f672604e2ec02edc8580267f0400ff22ab71e5734ae8f169ef0bf01156');assert.equal(a.archiveIntegrity,'passed');assert.equal(a.archiveEntries,1535);assert.equal(a.failures,0);assert.equal(a.canonicalCodices,498);assert.equal(a.publicRoutes,510);assert.equal(a.screenshots,1376);assert.equal(a.protectedBlobs,555);assert.equal(a.productionDeployment,'skipped');
 if(process.env.CI){assert.equal(git('rev-parse',head+'^{tree}').trim(),base);assert.equal(git('rev-parse',acceptedHead+'^{tree}').trim(),acceptedTree);}
 assert.equal(r.revisionAreas,7);assert.deepEqual(r.areas.map(x=>x.id),Array.from({length:7},(_,i)=>'C0'+(i+1)));
 assert.equal(r.canonicalCodices,498);assert.equal(r.publicRoutes,510);assert.equal(r.artworkPlacements,145);
 assert.deepEqual(Object.keys(nationalProfiles),Object.keys(previous));
 const old=previous['archon-sphere'],live=nationalProfiles['archon-sphere'];
 assert.equal(old.groups.flatMap(g=>g.rows).length,16);assert.equal(r.existingRowCount,16);
 assert.equal(r.addedRowCount,17);assert.equal(r.targetGroupCount,6);
 const additions=r.areas.slice(0,6);
 assert.deepEqual(additions.map(a=>a.rows.length),[3,3,3,2,4,2]);
 assert.equal(r.areas[6].publicRows,0);
 assert.deepEqual(additions.map(a=>a.rows.map(x=>x.label)),[
 ['Regional identities','Administrative levels','Capital status'],['Recognised communities','Citizenship framework','Civil registration'],['Archon’s term','Supreme Court judges','Supreme Court judicial term'],['Monetary authority','Fiscal administration'],['Service branches','Central coordination','Regular recruitment','Initial service bond'],['National flag adoption','National flag proportions']]);
 const titles=['Geography and language','People and citizenship','Government','Defence','Establishment','Economy'];
 const expected=titles.map(title=>({title,rows:[...(old.groups.find(g=>g.title===title)?.rows??[]),...(additions.find(a=>a.group===title)?.rows??[])]}));
 assert.deepEqual(live,{...old,groups:expected});
 const rows=live.groups.flatMap(g=>g.rows);
 assert.equal(rows.length,33);assert.equal(new Set(rows.map(x=>x.label)).size,33);
 for(const row of rows)assert.ok(read('src/content/articles/'+row.source+'.md').includes(row.evidence),row.label);
 const paths=[...new Set(additions.flatMap(a=>a.rows.map(row=>'src/content/articles/'+row.source+'.md')))].sort();
 assert.deepEqual(Object.keys(r.sourceBlobs).sort(),paths);
 for(const p of paths){assert.equal(blob(read(p)),r.sourceBlobs[p]);assert.equal(git('rev-parse',base+':'+p).trim(),r.sourceBlobs[p]);}
 assert.deepEqual(r.unestablishedStatistics.map(g=>g.id),['G01','G02','G03','G04','G05','G06']);
 for(const gap of r.unestablishedStatistics){assert.equal(gap.status,'requires separate author approval');assert.equal(gap.publication,'withheld');assert.ok(gap.withheld);}
 assert.ok(rows.every(row=>!['population','population density','area','GDP','total military strength'].includes(row.label)));
 const allowed=[path,'sources/editorial/archon-flagship-stage-c.json','tests/archon-flagship-stage-b.test.mjs','tests/archon-flagship-stage-c.test.mjs','tests/em02-national-profile.test.mjs','scripts/check-em02-browser.mjs','scripts/check-whole-site-browser.mjs'].sort();
 assert.deepEqual(r.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',base,acceptedTree,'--').trim().split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',base,acceptedTree,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','.github'),'');
});
