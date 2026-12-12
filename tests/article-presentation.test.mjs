import test from 'node:test';
import assert from 'node:assert/strict';
import { planArticleLead, presentationPilots } from '../src/lib/article-presentation.mjs';
test('ER03 simple openings move without dropping distinct summary or bold text',()=>{
 const a=planArticleLead('Summary detail.','**Example** opens here.\n\n## History');
 assert.equal(a.mode,'relocated');
 assert.equal(a.summary,'Summary detail.');
 assert.equal(a.parts.map(p=>p.raw).join(''),'Example opens here.');
 assert.equal(a.parts.find(p=>p.bold).raw,'Example');
 assert.equal(planArticleLead('Example opens here.','**Example** opens here.').mode,'exact-repeat');
});
test('ER03 complex opening remains in its original source location',()=>{
 for(const s of ['[Example](/link/) begins.','# Heading','Example <em>text</em>','Example &amp; text','- List','Example *italics*','Example **unbalanced','Example\n    code'])assert.equal(planArticleLead('Summary',s).mode,'summary',s);
 assert.equal(planArticleLead('Summary','Example sentence.',false).mode,'summary');
 assert.equal(presentationPilots.length,10);
});
