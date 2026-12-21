import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

// Verify the actual entire rendered Stage B paragraph sequence before restoring
// the exact Stage A paragraphs in a comparison copy. Historical assertions
// remain mandatory; no content is normalised or disregarded.
export function verifyAndRestoreStageBParagraphs(actual,record){
 const r=record.renderedDelta;
 assert.equal(actual.length,r.afterParagraphCount,'Stage B rendered paragraph count');
 assert.equal(digest(actual),r.afterSHA256,'exact Stage B rendered paragraphs, order, text and links');
 const restored=structuredClone(actual);
 for(const patch of [...r.reverseSplices].reverse()){
  assert.deepEqual(restored.slice(patch.afterIndex,patch.afterIndex+patch.after.length),patch.after,'exact changed rendered block at '+patch.afterIndex);
  restored.splice(patch.afterIndex,patch.after.length,...patch.before);
 }
 assert.equal(restored.length,r.beforeParagraphCount);
 assert.equal(digest(restored),r.beforeSHA256,'exact Stage A rendered paragraph and link inventory');
 return restored;
}
export function verifyStageBHeadings(headings,toc,record){
 const r=record.renderedDelta;
 assert.deepEqual(headings,r.headingsAfter,'exact 59 rendered headings in order');
 assert.deepEqual(toc,r.tocAfter,'exact 59 rendered contents destinations');
 const heading=[record.addedAnchor,record.addedHeading],anchor='#'+record.addedAnchor;
 assert.deepEqual(headings.filter(h=>h[0]!==record.addedAnchor),r.headingsBefore,'all original headings and anchors in order');
 assert.deepEqual(toc.filter(h=>h!==anchor),r.tocBefore,'all original contents destinations');
 assert.equal(headings.filter(h=>h[0]===record.addedAnchor).length,1);
 assert.deepEqual(headings.find(h=>h[0]===record.addedAnchor),heading);
}
