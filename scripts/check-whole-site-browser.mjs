import { visualCaption, visualCaptionRegistry } from '../src/lib/visual-captions.mjs';
import { regionalMapCorrection } from '../src/lib/archon-regional-map.mjs';
// R09: visit every public route, including all articles, in the generated site.
import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { phaseVIIIProduction } from './phase-viii-approved-snapshot.mjs';

// ER11 preservation: compare exact Git blobs, not merely matching article counts.
const er11Baseline='9138887dce41a8b92d285e8c87891ddab3eb450b';
const protectedTree=ref=>execFileSync('git',['ls-tree','-r',ref,'src/content/articles/','public/','src/data/','sources/'],{encoding:'utf8'}).trim().split('\n').filter(line=>!line.split('\t')[1].startsWith('sources/editorial/phase-7-'));

export async function checkWholeSite(browser,origin,base) {
  const directory=resolve('qa-final');
  await mkdir(directory,{recursive:true});
  const sections=['','history/','peoples/','nations/','geography/','military/','magic-technology/','religion/','calendar/','organisations/','archives/','search/'];
  const articles=(await readdir(new URL('../src/content/articles/',import.meta.url))).filter(n=>n.endsWith('.md')).sort().map(n=>'articles/'+n.slice(0,-3)+'/');
  const routes=[...sections,...articles];
  const expansion = JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8')).articles;
  assert.equal(articles.length,145+Object.keys(expansion).length);
  assert.equal(routes.length,157+Object.keys(expansion).length);
  const inventory=JSON.parse(await readFile(new URL('../sources/editorial/phase-7-inventory.json',import.meta.url),'utf8')).articles;
  const authorised=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-1-foreign-policy.json',import.meta.url),'utf8'));
  const frozenRoutes=inventory.map(a=>'articles/'+a.id+'/').sort();
  const second=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-2-algonian-relations.json',import.meta.url),'utf8'));
  const third=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-3-loretician-rivalry.json',import.meta.url),'utf8'));
  const fourth=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-4-first-loretician-archon-war.json',import.meta.url),'utf8'));
  const fifth=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-5-second-loretician-archon-war.json',import.meta.url),'utf8'));
  const sixth=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-6-misan-gnomish-dwarven-relations.json',import.meta.url),'utf8'));
  const seventh=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-7-mesomaic-relations.json',import.meta.url),'utf8'));
  const eighth=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-8-contemporary-geopolitics.json',import.meta.url),'utf8'));
  const as081=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-1-military-doctrine.json',import.meta.url),'utf8'));
  const as082=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-2-recruitment-education.json',import.meta.url),'utf8'));
  const as083=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-3-land-forces-culture.json',import.meta.url),'utf8'));
  const as084=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-4-maritime-forces-culture.json',import.meta.url),'utf8'));
  const as085=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-5-aerial-forces-culture.json',import.meta.url),'utf8'));
  const as086=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-6-support-service-culture.json',import.meta.url),'utf8'));
  const as087=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-7-traditions-service-life.json',import.meta.url),'utf8'));
  const as088=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-8-veterans-civilian-relations.json',import.meta.url),'utf8'));
  const as089=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-consolidation.json',import.meta.url),'utf8'));
  const as092=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-2-national-flag.json',import.meta.url),'utf8'));
  const as093=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-3-institutional-heraldry.json',import.meta.url),'utf8'));
  const as094=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-4-documentary-identity.json',import.meta.url),'utf8'));
  const as095=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-5-civilian-visual-culture.json',import.meta.url),'utf8'));
  const as096=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-6-consolidation.json',import.meta.url),'utf8'));
  const removal=JSON.parse(await readFile(new URL('../sources/editorial/as09-post-release-removal.json',import.meta.url),'utf8'));
  const stageA=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-a.json',import.meta.url),'utf8'));
  const stageB=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-b.json',import.meta.url),'utf8'));
  const stageC=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-c.json',import.meta.url),'utf8'));
  const stageD=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-d.json',import.meta.url),'utf8'));
  const stageE=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-e.json',import.meta.url),'utf8'));
  const em091=JSON.parse(await readFile(new URL('../sources/editorial/em09-1-loretician-flagship.json',import.meta.url),'utf8'));
  const em092=JSON.parse(await readFile(new URL('../sources/editorial/em09-2-misan-flagship.json',import.meta.url),'utf8'));
  const em093=JSON.parse(await readFile(new URL('../sources/editorial/em09-3-cradle-flagship.json',import.meta.url),'utf8'));
  const em094=JSON.parse(await readFile(new URL('../sources/editorial/em09-4-algonian-flagship.json',import.meta.url),'utf8'));
  const em095=JSON.parse(await readFile(new URL('../sources/editorial/em09-5-league-flagship.json',import.meta.url),'utf8'));
  const em096=JSON.parse(await readFile(new URL('../sources/editorial/em09-6-dwarven-flagship.json',import.meta.url),'utf8'));
  const em097=JSON.parse(await readFile(new URL('../sources/editorial/em09-7-mesomaic-flagship.json',import.meta.url),'utf8'));
  const em098=JSON.parse(await readFile(new URL('../sources/editorial/em09-8-thalassian-flagship.json',import.meta.url),'utf8'));
  const em099=JSON.parse(await readFile(new URL('../sources/editorial/em09-9-consolidation.json',import.meta.url),'utf8'));
  const reconciliation=JSON.parse(await readFile(new URL('../sources/editorial/em09-production-reconciliation.json',import.meta.url),'utf8'));
  const removedPlacement=removal.removedPlacement;
  assert.equal(removedPlacement.id,'as094-d03-archon-sphere');

  const additions=[...authorised.newArticles,...second.newArticles,...third.newArticles,...fourth.newArticles,...fifth.newArticles,...sixth.newArticles,...seventh.newArticles,...eighth.newArticles,...as081.newArticles,...as082.newArticles,...as083.newArticles,...as084.newArticles,...as085.newArticles,...as086.newArticles,...as087.newArticles,...as088.newArticles,...as092.newArticles].map(id=>'articles/'+id+'/');
  const fullRoster=[...frozenRoutes,...additions].sort();
  assert.equal(frozenRoutes.length,434,'complete frozen ER11 article corpus');
  assert.equal(new Set(fullRoster).size,fullRoster.length,'no duplicate authorised routes');
  assert.deepEqual(articles,fullRoster,'complete frozen and explicitly authorised article roster');
  assert.ok(inventory.every(a=>['accepted','validated'].includes(a.reviewStatus)),'all substantive reviews accepted');
  // Preserve the complete ER11 historical comparison at the immutable Phase VIII release.
  // Live changes must independently pass the exact AS07 source/allowlist test.
  assert.equal(authorised.baseline,phaseVIIIProduction);
  const liveChanges=execFileSync('git',['diff','--name-only',phaseVIIIProduction,'HEAD','--'],{encoding:'utf8'}).trim().split('\n').sort();
  assert.deepEqual(liveChanges,[...new Set([...authorised.allowedPaths,...second.allowedPaths,...third.allowedPaths,...fourth.allowedPaths,...fifth.allowedPaths,...sixth.allowedPaths,...seventh.allowedPaths,...eighth.allowedPaths,...as081.allowedPaths,...as082.allowedPaths,...as083.allowedPaths,...as084.allowedPaths,...as085.allowedPaths,...as086.allowedPaths,...as087.allowedPaths,...as088.allowedPaths,...as089.allowedPaths,...as092.allowedPaths,...as093.allowedPaths,...as094.allowedPaths,...as095.allowedPaths,...as096.allowedPaths,...removal.allowedPaths,...visualCaptionRegistry.allowedPaths,...stageA.allowedPaths,...stageB.allowedPaths,...stageC.allowedPaths,...stageD.allowedPaths,...stageE.allowedPaths,...em091.allowedPaths,...em092.allowedPaths,...em093.allowedPaths,...em094.allowedPaths,...em095.allowedPaths,...em096.allowedPaths,...em097.allowedPaths,...em098.allowedPaths,...em099.allowedPaths,...regionalMapCorrection.allowedPaths,...reconciliation.allowedPaths])].sort(),'only explicitly authorised live changes');
  const protectedBlobs=protectedTree(phaseVIIIProduction);
  // Narrow EM03 exception: compare the archived byte-identical Archon source in its original slot.
  // All other protected paths and blobs must still match the ER11 baseline exactly.
  const em03Path='src/content/articles/archon-sphere.md';
  const em03OldBlob='69ac1653c78d21f6391c65212169817b7f7063c4';
  const em03NewBlob='73e6f0a116972ced3354b308f963811a6e7c2e2d';
  assert.equal(execFileSync('git',['rev-parse','HEAD:phase-viii/archon-sphere-reconstruction-draft.md'],{encoding:'utf8'}).trim(),em03NewBlob,'EM03 accepted source archived');
  const em04NewBlob='9be86adc2051b09f4cf4d4219be645361832c1d0';
  assert.equal(execFileSync('git',['rev-parse','HEAD:phase-viii/em04-approved-article.md'],{encoding:'utf8'}).trim(),em04NewBlob,'EM04 approved article archive');
  const em03ArchiveBlob=execFileSync('git',['rev-parse','HEAD:phase-viii/archon-sphere-baseline.md'],{encoding:'utf8'}).trim();
  assert.equal(em03ArchiveBlob,em03OldBlob,'EM03 original archived blob');
  const em03Entry=protectedBlobs.filter(l=>l.endsWith('\t'+em03Path));
  const em07NewBlob='1975bac6e4607192782ed5b48e20666131fd29d0';
  assert.equal(execFileSync('git',['rev-parse','HEAD:phase-viii/em07-approved-article.md'],{encoding:'utf8'}).trim(),em07NewBlob,'EM07 approved article archive');
  assert.deepEqual(em03Entry,['100644 blob '+em07NewBlob+'\t'+em03Path],'only the approved reconstruction blob');
  assert.deepEqual(protectedBlobs.map(l=>l.endsWith('\t'+em03Path)?'100644 blob '+em03ArchiveBlob+'\t'+em03Path:l),protectedTree(er11Baseline),'ER11 protected source, data, asset and original provenance blobs unchanged (Archon archival baseline substituted)');
  const known=new Set(routes.map(route=>base+route));
  const expandedResults=[],visualRows=[];
  const riskSamples=new Set(['archon-sphere','archon-armed-forces','misan-republic','cradle-parliament','algonian-tri-city-kingdom','league-of-principalities','dwarven-city-states','mesomaic-matriarchy','thalassian-concord','mermaids','fornstein','third-arkos-civil-war','lorraine-voltrune','aux-computer','ka12-rica','archonian-public-utilities','archonian-manufacturing-enterprises','fa-97-pattern-landship'].map(id=>'articles/'+id+'/').concat(additions,[...second.revisedArticles,...third.revisedArticles,...fourth.revisedArticles,...fifth.revisedArticles,...sixth.revisedArticles,...seventh.revisedArticles,...eighth.revisedArticles,...as081.revisedArticles,...as082.revisedArticles,...as083.revisedArticles,...as084.revisedArticles,...as085.revisedArticles,...as086.revisedArticles,...as087.revisedArticles,...as088.revisedArticles,...as092.revisedArticles,...as093.revisedArticles,...as094.revisedArticles,...as095.revisedArticles].map(id=>'articles/'+id+'/')));
  const visualDir=resolve(directory,'er11-representative');
  await mkdir(visualDir,{recursive:true});
  const anchors=new Map(),links=[],results=[],failures=[];
  for(const viewport of [{width:1440,height:1000},{width:390,height:844}]) {
    const context=await browser.newContext({viewport,colorScheme:'dark'});
    const page=await context.newPage();
    try {
      for(const route of routes) {
        const errors=[];
        const onError=e=>errors.push(e.message);
        const onResponse=r=>{
          if(r.url().startsWith(origin+'/') && r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url());
        };
        page.on('pageerror',onError);
        page.on('response',onResponse);
        try {
          const response=await page.goto(origin+base+route);
          assert.equal(response.status(),200);
          await page.locator('.theme').waitFor({state:'visible'});
          const isArticle=route.startsWith('articles/');
          if(isArticle) await page.locator('.article-layout[data-references-ready="true"]').waitFor();
          const state=await page.evaluate(()=>{
            const main=document.querySelector('main');
            const h1=document.querySelector('h1');
            const bounds=main.getBoundingClientRect();
            return {
              title:document.title,heading:h1?.textContent.trim(),h1Count:document.querySelectorAll('h1').length,
              mainCount:document.querySelectorAll('main').length,
              documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
              mainLeft:bounds.left,mainRight:bounds.right,
              navOpen:document.querySelector('#navigation').open,
              theme:document.documentElement.dataset.theme??'default',
              article:document.querySelector('.article-layout') ? {
                leadVisible:!!document.querySelector('.article-lead')?.getClientRects().length,
                headingCount:document.querySelectorAll('.prose h2').length,
                panels:[...document.querySelectorAll('.prose details.article-section')].map(panel=>({
                  open:panel.open,hasHeading:!!panel.querySelector(':scope > summary > h2'),hasContent:!!panel.querySelector(':scope > .article-section-content')
                })),
                references:[...document.querySelectorAll('.article-facts-more,.article-long-table')].map(panel=>panel.open),
                navigationReady:document.querySelector('.article-contents')?.dataset.navigationReady??null,
                hasContents:!!document.querySelector('.article-contents')
              }:null,
              ids:[...document.querySelectorAll('[id]')].map(n=>n.id),
              links:[...document.querySelectorAll('a[href]')].map(n=>n.href)
            };
          });
          assert.ok(state.title.trim()&&state.heading,'missing title or heading');
          assert.equal(state.h1Count,1,'single h1');
          assert.equal(state.mainCount,1,'single main landmark');
          assert.equal(state.theme,'default');
          assert.equal(state.navOpen,viewport.width>=900);
          assert.ok(state.documentWidth<=viewport.width+2&&state.bodyWidth<=viewport.width+2,'horizontal page overflow: '+state.documentWidth+'/'+state.bodyWidth);
          assert.ok(state.mainLeft>=0&&state.mainRight<=viewport.width+1,'reading sheet outside viewport');
          assert.deepEqual(errors,[],'browser or local resource errors');
          if(isArticle) {
            assert.ok(state.article?.leadVisible,'article lead must remain visible');
            assert.equal(state.article.panels.length,state.article.headingCount,'one disclosure for each major heading');
            assert.ok(state.article.panels.every(panel=>panel.hasHeading&&panel.hasContent),'semantic section structure');
            assert.ok(state.article.panels.every(panel=>panel.open===(viewport.width>=900)),'default section state');
            assert.ok(state.article.references.every(open=>open===(viewport.width>=900)),'default reference state');
            if(state.article.hasContents) assert.equal(state.article.navigationReady,'true','article contents enhancement');
            // Expand real reading content, then verify both themes without additional page loads.
            await page.evaluate(()=>document.querySelectorAll('details.article-section,details.article-long-table,details.article-facts-more').forEach(n=>n.open=true));
            for(const theme of ['light','dark']) {
              await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
              const expanded=await page.evaluate(()=>{
                const article=document.querySelector('.article-layout');
                const main=document.querySelector('main').getBoundingClientRect();
                const controls=[...article.querySelectorAll('.article-contents-jump,.article-contents-return')];
                const wrappers=[...article.querySelectorAll('.article-table-scroll')];
                const figures=[...article.querySelectorAll('.prose figure,.article-side figure')];
                const contained=n=>{const r=n.getBoundingClientRect();return r.width>0&&r.left>=main.left-1&&r.right<=main.right+1;};
                return {theme:document.documentElement.dataset.theme,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
                  controls:controls.length,nonOverlay:controls.every(n=>getComputedStyle(n).position==='static'&&contained(n)),
                  tables:wrappers.length,tablesContained:wrappers.every(contained),
                  naturalTableWrapping:wrappers.every(w=>Array.from(w.querySelectorAll('th,td')).every(c=>getComputedStyle(c).overflowWrap==='normal'&&getComputedStyle(c).wordBreak==='normal')),
                  figures:figures.length,figuresContained:figures.every(contained),
                  sectionCount:article.querySelectorAll('details.article-section').length,
                  allExpanded:[...article.querySelectorAll('details.article-section,details.article-long-table,details.article-facts-more')].every(n=>n.open)};
              });
              assert.equal(expanded.theme,theme);
              assert.ok(expanded.allExpanded,'all original article sections and reference panels available');
              assert.ok(expanded.documentWidth<=viewport.width+2&&expanded.bodyWidth<=viewport.width+2,'expanded article page overflow '+theme+' '+JSON.stringify(expanded));
              assert.ok(expanded.nonOverlay&&expanded.tablesContained&&expanded.figuresContained,'expanded reference content or navigation containment '+theme+' '+JSON.stringify(expanded));
              assert.ok(expanded.naturalTableWrapping,'natural reference table word wrapping at all tested widths '+theme);
              if(state.article.hasContents) assert.equal(expanded.controls,expanded.sectionCount+1,'section and article-end return controls');
              expandedResults.push({route,viewport:viewport.width,...expanded});
              if(riskSamples.has(route)) {
                await page.evaluate(()=>scrollTo(0,0));
                const name=viewport.width+'-'+theme+'-'+route.split('/')[1];
                await page.screenshot({path:resolve(visualDir,name+'-opening.png'),animations:'disabled'});
                const target=page.locator('.article-body .prose .article-section-content').first();
                if(await target.count()) {
                  await target.evaluate(n=>n.scrollIntoView({block:'start'}));
                  await page.screenshot({path:resolve(visualDir,name+'-reading.png'),animations:'disabled'});
                } else {
                  await page.locator('.article-body .prose').evaluate(n=>n.scrollIntoView({block:'start'}));
                  await page.screenshot({path:resolve(visualDir,name+'-reading.png'),animations:'disabled'});
                }
                visualRows.push({route,viewport:viewport.width,theme,opening:name+'-opening.png',reading:name+'-reading.png'});
              }
            }
          }
          if(viewport.width===1440) {
            anchors.set(base+route,new Set(state.ids));
            for(const href of state.links) {
              const url=new URL(href);
              if(url.origin===origin)links.push({source:base+route,target:url.pathname,hash:url.hash});
            }
          }
          results.push({route,viewport:viewport.width,heading:state.heading,documentWidth:state.documentWidth,bodyWidth:state.bodyWidth,sections:state.article?.panels.length??0,referencePanels:state.article?.references.length??0});
        } catch(error) {
          failures.push({route,viewport:viewport.width,message:error.message});
          const name=route.replace(/[^a-z0-9-]+/gi,'-')||'home';
          await page.screenshot({path:resolve(directory,viewport.width+'-'+name+'-failure.png'),animations:'disabled'}).catch(()=>{});
          console.error('Whole-site regression failed: '+viewport.width+' '+route+' '+error.message);
        } finally {
          page.off('pageerror',onError);
          page.off('response',onResponse);
        }
      }
    } finally {await context.close();}
  }
  const flagRows=[];
  const flagRoutes=as092.newArtworkPlacements.map(p=>'articles/'+p.article+'/');
  const flagPath=base+'images/archon-national-flag.png';
  const flagDir=resolve(directory,'as09-national-flag');
  await mkdir(flagDir,{recursive:true});
  for(const width of [390,1440])for(const theme of ['light','dark'])for(const javascript of [true,false]){
    const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,javaScriptEnabled:javascript});
    try{
      if(javascript)await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
      const page=await context.newPage();
      for(const route of flagRoutes){
        assert.equal((await page.goto(origin+base+route)).status(),200);
        const flag=page.locator('.article-side figure').filter({has:page.locator('img[src="'+flagPath+'"]')});
        assert.equal(await flag.count(),1,route+' exact flag infobox placement');
        assert.equal(await page.locator('img[src="'+flagPath+'"]').count(),1);
        const info=await flag.locator('img').evaluate(async image=>{await image.decode();const rect=image.getBoundingClientRect();return {src:image.getAttribute('src'),width:image.naturalWidth,height:image.naturalHeight,left:rect.left,right:rect.right,alt:image.alt};});
        assert.equal(info.src,flagPath);assert.equal(info.width,1800);assert.equal(info.height,1200);
        assert.equal(info.alt,'Midnight-blue and ivory horizontal bands with a central golden arch and keystone.');
        assert.ok(info.left>=-1&&info.right<=width+1,route+' flag containment');
        assert.equal(await flag.locator('figcaption').innerText(),'National flag of the Archon Sphere');
        const name=route.split('/')[1]+'-'+width+'-'+theme+'-'+(javascript?'js':'nojs')+'.png';
        await flag.screenshot({path:resolve(flagDir,name),animations:'disabled'});
        flagRows.push({route,width,theme,javascript,file:name,...info});
      }
    }finally{await context.close();}
  }
  assert.equal(flagRows.length,16,'both placements, both widths/themes, with and without JavaScript');
  await writeFile(resolve(flagDir,'manifest.json'),JSON.stringify({placements:2,protectedExistingPlacements:126,rows:flagRows},null,2)+'\n');

  // Exact AS09.3 placement checks retain the complete existing EM06 and flag checks.
  const heraldryDir=resolve(directory,'as09-institutional-heraldry');
  await mkdir(heraldryDir,{recursive:true});
  const heraldryRows=[];
  const heraldryRoutes=[...new Set(as093.newArtworkPlacements.map(p=>p.article))];
  for(const width of [390,1440])for(const theme of ['light','dark'])for(const javascript of [true,false]){
    const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,javaScriptEnabled:javascript});
    try{
      if(javascript)await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
      const page=await context.newPage();
      for(const article of heraldryRoutes){
        const route='articles/'+article+'/';
        assert.equal((await page.goto(origin+base+route)).status(),200);
        if(javascript)await page.locator('.article-layout[data-references-ready="true"]').waitFor();
        for(const item of as093.newArtworkPlacements.filter(p=>p.article===article)){
          const figure=page.locator('#'+item.id);
          assert.equal(await figure.count(),1,item.id);
          const img=figure.locator('img');
          const expectedPath=base+item.asset.replace(/^public\//,'');
          assert.equal(await page.locator('img[src="'+expectedPath+'"]').count(),1,item.id+' unique image');
          const outer=figure.locator('xpath=ancestor::details[contains(@class, "article-section")][1]');
          if(await outer.count()&&!(await outer.getAttribute('open')!==null))await outer.locator(':scope > summary').click();
          await figure.scrollIntoViewIfNeeded();
          const info=await img.evaluate(async n=>{await n.decode();const r=n.getBoundingClientRect();return {src:n.getAttribute('src'),width:n.naturalWidth,height:n.naturalHeight,left:r.left,right:r.right,alt:n.alt};});
          assert.equal(info.src,expectedPath);assert.equal(info.width,item.width);assert.equal(info.height,item.height);
          assert.equal(info.alt,item.alt);assert.equal(await figure.locator('figcaption').innerText(),visualCaption(item.src??base+item.asset.replace(/^public\//,''),item.caption));
          assert.ok(info.left>=-1&&info.right<=width+1,item.id+' image containment');
          const name=item.id+'-'+width+'-'+theme+'-'+(javascript?'js':'nojs')+'.png';
          await figure.screenshot({path:resolve(heraldryDir,name),animations:'disabled'});
          heraldryRows.push({article,proof:item.proof,viewport:width,theme,javascript,file:name,...info});
        }
      }
    }finally{await context.close();}
  }
  assert.equal(heraldryRows.length,56,'seven new placements at both widths, both themes, with and without JavaScript');
  await writeFile(resolve(heraldryDir,'manifest.json'),JSON.stringify({placements:7,protectedExistingPlacements:128,rows:heraldryRows},null,2)+'\n');
  // AS09.4 adds exact documentary masters; all previous checks above remain in force.
  const documentaryDir=resolve(directory,'as09-documentary-identity');
  await mkdir(documentaryDir,{recursive:true});
  const documentaryRows=[];
  for(const width of [390,1440])for(const theme of ['light','dark'])for(const javascript of [true,false]){
    const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,javaScriptEnabled:javascript});
    try{
      if(javascript)await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
      const page=await context.newPage();
      for(const item of as094.newArtworkPlacements){
        const route='articles/'+item.article+'/';
        assert.equal((await page.goto(origin+base+route)).status(),200);
        if(javascript)await page.locator('.article-layout[data-references-ready="true"]').waitFor();
        if(item.id===removedPlacement.id){
          assert.equal(await page.locator('#'+item.id).count(),0);
          assert.equal(await page.locator('img[src="'+base+item.asset.replace(/^public\//,'')+'"]').count(),0);
          assert.equal(await page.getByText(item.caption,{exact:true}).count(),0);
          continue;
        }
        const figure=page.locator('#'+item.id);
        assert.equal(await figure.count(),1,item.id);
        const img=figure.locator('img');
        const expectedPath=base+item.asset.replace(/^public\//,'');
        assert.equal(await page.locator('img[src="'+expectedPath+'"]').count(),1,item.id+' unique image');
        const outer=figure.locator('xpath=ancestor::details[contains(@class, "article-section")][1]');
        if(await outer.count()&&(await outer.getAttribute('open')===null))await outer.locator(':scope > summary').click();
        await figure.scrollIntoViewIfNeeded();
        const info=await img.evaluate(async n=>{await n.decode();const r=n.getBoundingClientRect();return {src:n.getAttribute('src'),width:n.naturalWidth,height:n.naturalHeight,left:r.left,right:r.right,alt:n.alt};});
        assert.equal(info.src,expectedPath);assert.equal(info.width,item.width);assert.equal(info.height,item.height);
        assert.equal(info.alt,item.alt);assert.equal(await figure.locator('figcaption').innerText(),visualCaption(item.src??base+item.asset.replace(/^public\//,''),item.caption));
        assert.equal(await figure.locator('a').getAttribute('href'),item.fullResolutionLink);
        assert.ok(info.left>=-1&&info.right<=width+1,item.id+' image containment');
        const target=await figure.evaluate(n=>[...document.querySelectorAll('.prose h2[id],.prose h3[id],.prose h4[id]')].filter(h=>h.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING).at(-1)?.id);
        assert.equal(target,item.target,item.id+' exact heading placement');
        const name=item.id+'-'+width+'-'+theme+'-'+(javascript?'js':'nojs')+'.png';
        await figure.screenshot({path:resolve(documentaryDir,name),animations:'disabled'});
        documentaryRows.push({article:item.article,proof:item.proof,viewport:width,theme,javascript,file:name,target,...info});
      }
    }finally{await context.close();}
  }
  assert.equal(documentaryRows.length,24,'three retained documentary placements at both widths, both themes, with and without JavaScript');
  await writeFile(resolve(documentaryDir,'manifest.json'),JSON.stringify({placements:3,withdrawnPlacement:removedPlacement.id,protectedExistingPlacements:135,rows:documentaryRows},null,2)+'\n');
  // AS09.5 adds exact civilian visual masters and approved reuse; all previous checks above remain in force.
  const civilianDir=resolve(directory,'as09-civilian-visual-culture');
  await mkdir(civilianDir,{recursive:true});
  const civilianRows=[];
  for(const width of [390,1440])for(const theme of ['light','dark'])for(const javascript of [true,false]){
    const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,javaScriptEnabled:javascript});
    try{
      if(javascript)await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
      const page=await context.newPage();
      for(const item of [...as095.newArtworkPlacements,...as095.reusePlacements]){
        const route='articles/'+item.article+'/';
        assert.equal((await page.goto(origin+base+route)).status(),200);
        if(javascript)await page.locator('.article-layout[data-references-ready="true"]').waitFor();
        const figure=page.locator('#'+item.id);
        assert.equal(await figure.count(),1,item.id);
        const img=figure.locator('img');
        const expectedPath=item.src;
        assert.equal(await page.locator('img[src="'+expectedPath+'"]').count(),1,item.id+' unique image');
        const outer=figure.locator('xpath=ancestor::details[contains(@class, "article-section")][1]');
        if(await outer.count()&&(await outer.getAttribute('open')===null))await outer.locator(':scope > summary').click();
        await figure.scrollIntoViewIfNeeded();
        const info=await img.evaluate(async n=>{await n.decode();const intrinsic=new Image();intrinsic.src=n.currentSrc;await intrinsic.decode();const r=n.getBoundingClientRect();return {src:n.getAttribute('src'),currentSrc:new URL(n.currentSrc).pathname,width:intrinsic.naturalWidth,height:intrinsic.naturalHeight,left:r.left,right:r.right,alt:n.alt};});
        assert.equal(info.src,expectedPath);if(item.asset){assert.equal(info.width,item.width);assert.equal(info.height,item.height);}else {assert.ok(Object.hasOwn(item.derivatives,info.currentSrc));assert.ok([720,1440].includes(info.width));assert.equal(info.height, item.height*info.width/1440);assert.equal(await img.getAttribute('srcset'),item.src+' 720w, '+item.fullResolutionLink+' 1440w');}
        assert.equal(info.alt,item.alt);assert.equal(await figure.locator('figcaption').innerText(),visualCaption(item.src??base+item.asset.replace(/^public\//,''),item.caption));
        assert.equal(await figure.locator('a').getAttribute('href'),item.fullResolutionLink);
        assert.ok(info.left>=-1&&info.right<=width+1,item.id+' image containment');
        const target=await figure.evaluate(n=>[...document.querySelectorAll('.prose h2[id],.prose h3[id],.prose h4[id]')].filter(h=>h.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING).at(-1)?.id);
        assert.equal(target,item.target,item.id+' exact heading placement');
        const name=item.id+'-'+width+'-'+theme+'-'+(javascript?'js':'nojs')+'.png';
        await figure.screenshot({path:resolve(civilianDir,name),animations:'disabled'});
        civilianRows.push({article:item.article,proof:item.proof,viewport:width,theme,javascript,file:name,target,...info});
      }
    }finally{await context.close();}
  }
  assert.equal(civilianRows.length,56,'seven civilian visual placements at both widths, both themes, with and without JavaScript');
  await writeFile(resolve(civilianDir,'manifest.json'),JSON.stringify({placements:7,protectedExistingPlacements:139,rows:civilianRows},null,2)+'\n');
  let checkedFragments=0;
  for(const link of links) {
    const path=link.target.replace(/index\.html$/,'');
    // Static checks already verify file/asset links; here check page routes and
    // fragment destinations against the actual browser-rendered DOM.
    if(!path.endsWith('/')&&!known.has(path))continue;
    if(!known.has(path)) {
      failures.push({...link,message:'unknown internal page route'});
    } else if(link.hash&&link.hash!=='#'&&anchors.has(path)) {
      checkedFragments++;
      if(!anchors.get(path).has(decodeURIComponent(link.hash.slice(1))))failures.push({...link,message:'missing rendered fragment target'});
    }
  }
  await writeFile(resolve(directory,'regression-report.json'),JSON.stringify({routeCount:routes.length,results,internalLinks:links.length,checkedFragments,failures},null,2)+'\n');
  await writeFile(resolve(directory,'er11-expanded-corpus.json'),JSON.stringify({baseline:er11Baseline,protectedBlobCount:protectedBlobs.length,protectedSnapshot:phaseVIIIProduction,frozenArticles:frozenRoutes.length,authorisedAdditions:additions.length,articles:articles.length,results:expandedResults,failures},null,2)+'\n');
  assert.equal(expandedResults.length,fullRoster.length*2*2,'both themes, both widths, every frozen and authorised expanded article');
  assert.equal(visualRows.length,riskSamples.size*2*2,'representative rendered evidence');
  await writeFile(resolve(visualDir,'manifest.json'),JSON.stringify({sampleArticles:riskSamples.size,configurations:visualRows.length,screenshots:visualRows.length*2,rows:visualRows},null,2)+'\n');
  assert.deepEqual(failures,[],'whole-site browser regression');
  assert.equal(results.length,routes.length*2);
  console.log('Verified all '+routes.length+' public routes at desktop and phone widths ('+results.length+' page visits), '+links.length+' internal links and '+checkedFragments+' rendered fragment targets.');
}
