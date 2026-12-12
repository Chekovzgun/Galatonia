// ER11.5: additive checks of the original palette, contrast and theme persistence.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const routes=[['home',''],['search','search/'],['flagship','articles/archon-armed-forces/']];
const viewports=[{width:320,height:720},{width:390,height:844},{width:768,height:1024},{width:1440,height:1000}];
const palettes={
  light:{paper:'#ecdcba',surface:'#fcf3dc',ink:'#33271e',muted:'#65513d',accent:'#74402e','on-accent':'#fff4de',line:'#bda57b',tint:'#e9d6b0',binding:'#4e3627','binding-ink':'#fbefd5','binding-line':'#b79a69',rule:'#94764e'},
  dark:{paper:'#211a15',surface:'#30251d',ink:'#f0e2c8',muted:'#cbb99a',accent:'#e6bc8b','on-accent':'#30251d',line:'#786348',tint:'#3b2d22',binding:'#251c15','binding-ink':'#f0e2c8','binding-line':'#9c805d',rule:'#a88d66'}
};
function luminance(color) {
  const channels=color.startsWith('#')?color.slice(1).match(/../g).map(v=>parseInt(v,16)):color.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number);
  const linear=channels.map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});
  return .2126*linear[0]+.7152*linear[1]+.0722*linear[2];
}
function contrast(a,b) {
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
export async function checkER11Themes(browser,origin,base) {
  const directory=resolve('qa-reading','er11-themes');
  await mkdir(directory,{recursive:true});
  const results=[];
  for(const viewport of viewports) for(const theme of ['light','dark']) {
    const context=await browser.newContext({viewport,colorScheme:theme,deviceScaleFactor:1});
    await context.addInitScript(t=>{if(!localStorage.getItem('galatonia-theme'))localStorage.setItem('galatonia-theme',t);},theme);
    try {
      const page=await context.newPage();
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      for(const [name,path] of routes) {
        const prefix=viewport.width+'-'+theme+'-'+name;errors.length=0;
        assert.equal((await page.goto(origin+base+path)).status(),200);
        await page.locator('.theme').waitFor();
        await page.evaluate(()=>document.fonts.ready);
        const palette=await page.evaluate(keys=>{
          const s=getComputedStyle(document.documentElement);
          return Object.fromEntries(keys.map(k=>[k,s.getPropertyValue('--'+k).trim().toLowerCase()]));
        },[...Object.keys(palettes[theme]),'control-line']);
        for(const [key,value] of Object.entries(palettes[theme])) assert.equal(palette[key],value,prefix+' original '+key);
        assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),theme);
        const ratios={};
        for(const fg of ['ink','muted','accent']) for(const bg of ['paper','surface','tint']) {
          const ratio=contrast(palette[fg],palette[bg]);ratios[fg+'/'+bg]=ratio;
          assert.ok(ratio>=4.5,prefix+' text contrast '+fg+'/'+bg);
        }
        for(const bg of ['paper','surface','tint']) {
          const ratio=contrast(palette['control-line'],palette[bg]);ratios['control-line/'+bg]=ratio;
          assert.ok(ratio>=3,prefix+' interactive boundary contrast '+bg);
        }
        assert.ok(contrast(palette['binding-ink'],palette.binding)>=4.5,prefix+' binding text');
        assert.ok(contrast(palette['binding-line'],palette.binding)>=3,prefix+' binding control boundary');
        const actual=await page.locator('main').evaluate(n=>({bg:getComputedStyle(n).backgroundColor,color:getComputedStyle(n).color}));
        assert.ok(contrast(actual.bg,actual.color)>=4.5,prefix+' rendered reading surface contrast');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2&&document.body.scrollWidth<=innerWidth+2),prefix+' no page overflow');
        if(name==='search') {
          const input=page.locator('#search .pagefind-ui__search-input');await input.waitFor();
          const computed=await input.evaluate(n=>{
            const s=getComputedStyle(n),p=getComputedStyle(n,'::placeholder');
            return {border:s.borderTopColor,background:s.backgroundColor,placeholder:p.color,opacity:p.opacity};
          });
          assert.ok(contrast(computed.border,palette.surface)>=3,prefix+' rendered search boundary');
          assert.ok(contrast(computed.placeholder,palette.surface)>=4.5&&computed.opacity==='1',prefix+' readable placeholder');
          await input.focus();
          await page.screenshot({path:resolve(directory,prefix+'-search-focus.png'),animations:'disabled'});
        }
        if(name==='flagship') {
          await page.locator('.article-layout[data-references-ready="true"]').waitFor();
          await page.locator('details.article-section,details.article-long-table').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
          const nav=page.locator('.article-contents');
          const border=await nav.evaluate(n=>getComputedStyle(n).borderTopColor);
          assert.ok(contrast(border,palette.tint)>=3,prefix+' contents boundary');
          const figure=page.locator('#figure-archon-national-defence');
          await figure.scrollIntoViewIfNeeded();
          const image=figure.locator('img');await image.evaluate(n=>n.decode());
          assert.equal(await image.getAttribute('src'),'/Galatonia/images/diagrams/archon-national-defence.svg');
          assert.equal(await image.evaluate(n=>getComputedStyle(n).filter),'none',prefix+' original artwork not recoloured');
          await figure.screenshot({path:resolve(directory,prefix+'-original-art.png'),animations:'disabled'});
          await page.evaluate(()=>scrollTo(0,0));
        }
        await page.screenshot({path:resolve(directory,prefix+'-page.png'),animations:'disabled'});
        const toggle=page.locator('.theme');
        await toggle.click();
        const other=theme==='dark'?'light':'dark';
        assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),other);
        assert.equal(await toggle.getAttribute('aria-pressed'),String(other==='dark'));
        await page.reload();await toggle.waitFor();
        assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),other,prefix+' theme persists across reload');
        await toggle.click();
        assert.equal(await page.evaluate(()=>localStorage.getItem('galatonia-theme')),theme);
        assert.deepEqual(errors,[],prefix+' browser errors');
        results.push({name,viewport,theme,palette,ratios,actual,themePersistence:true});
      }
    } finally {await context.close();}
  }
  await writeFile(resolve(directory,'report.json'),JSON.stringify({results,contrastChecks:'passed'},null,2)+'\n');
  console.log('ER11.5: 24 theme configurations; original palette, text and interactive contrast, image preservation and theme persistence passed.');
}
