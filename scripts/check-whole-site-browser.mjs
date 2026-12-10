// R09: visit every public route, including all articles, in the generated site.
import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
export async function checkWholeSite(browser,origin,base) {
  const directory=resolve('qa-final');
  await mkdir(directory,{recursive:true});
  const sections=['','history/','peoples/','nations/','geography/','military/','magic-technology/','religion/','calendar/','organisations/','archives/','search/'];
  const articles=(await readdir(new URL('../src/content/articles/',import.meta.url))).filter(n=>n.endsWith('.md')).sort().map(n=>'articles/'+n.slice(0,-3)+'/');
  const routes=[...sections,...articles];
  const expansion = JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8')).articles;
  assert.equal(articles.length,145+Object.keys(expansion).length);
  assert.equal(routes.length,157+Object.keys(expansion).length);
  const known=new Set(routes.map(route=>base+route));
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
  assert.deepEqual(failures,[],'whole-site browser regression');
  assert.equal(results.length,routes.length*2);
  console.log('Verified all '+routes.length+' public routes at desktop and phone widths ('+results.length+' page visits), '+links.length+' internal links and '+checkedFragments+' rendered fragment targets.');
}
