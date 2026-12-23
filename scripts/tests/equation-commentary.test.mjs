import test from 'node:test';
import assert from 'node:assert/strict';
import { renderBookParagraph, buildBookHtml } from '../../lib/novel-book/bookHtml.mjs';
import { equationCommentaryIndex as index, normalizeDisplayMath } from '../../shared/lib/equationCommentary.js';
test('all approved note headings render distinct boxes and complete forward links',()=>{
 for(const g of index.groups) for(const language of ['en','ko']) {
  const html=renderBookParagraph(`Before.\n\n> **${g.titles[language]}**\n>\n> Exact commentary.\n\nAfter.`);
  assert.match(html,/class="equation-commentary"/);
  for(const n of g.equations) assert.ok(html.includes(`href="#equation-detail-${language}-${n}"`));
  assert.ok(html.indexOf('Before.')<html.indexOf('<blockquote'));assert.ok(html.indexOf('</blockquote>')<html.indexOf('After.'));
 }
 assert.equal(index.groups.length,61);assert.equal(new Set(index.groups.flatMap(g=>g.equations)).size,110);
});
test('ordinary quotations are unchanged and cannot acquire note navigation',()=>{
 const h=renderBookParagraph('> **Ordinary dialogue**\n>\n> A quotation.');assert.ok(!h.includes('equation-commentary'));assert.ok(!h.includes('Detailed notes'));
});
test('all companion entries have language-specific anchors and occurrence-specific returns',()=>{
 for(const e of index.equations) for(const l of ['en','ko']) {
  const h=renderBookParagraph(`## ${e.number}. ${e.titles[l]}\n\n$$\\alpha^2$$\n\nDetails.\n\nConditions.`);
  assert.ok(h.includes(`id="equation-detail-${l}-${e.number}"`));assert.ok(h.includes(`href="#paragraph-${e.source[l].unit}"`));assert.ok(h.indexOf('Conditions.')<h.indexOf('href='));
 }
});
test('inline-on-a-line display delimiters render display math without changing source',()=>{
 const source='$$ V_{\\epsilon}(r) \\sim \\frac{1}{r^2+\\epsilon^2} $$';assert.match(renderBookParagraph(source),/katex-display/);assert.equal(normalizeDisplayMath(source),'$$\nV_{\\epsilon}(r) \\sim \\frac{1}{r^2+\\epsilon^2}\n$$');
});
test('reordered Act 3 and refined Korean equation commentary headings render styled boxes',()=>{
 for(const [heading,expectedNote] of [
  ['수식 해설 93: 대기 상대속도가 정하는 압력의 척도',93],
  ['Equation note 93: Speed through the air sets the pressure scale',93],
  ['수식 해설 94: 기울어진 가속도의 횡방향 성분',94],
  ['Equation note 94: A tilted acceleration has a sideways component',94],
  ['수식 해설 95–96: 기준계를 기술하는 것은 힘을 만들어 내는 것이 아니다',95],
  ['Equation note 95–96: Describing a frame is not creating a force',95],
  ['수식 해설 15–16: 수개월 규모의 주기',15],
  ['수식 해설 98: 제어기가 무엇을 더 가치 있게 세도록 요청받는가',98],
  ['수식 해설 99–100: 상쇄 뒤에도 나머지가 남을 수 있다',99],
 ]){
  const h=renderBookParagraph(`> **${heading}**\n>\n> Commentary body.`);
  assert.match(h,/class="equation-commentary"/);
  assert.ok(h.includes(`data-equation-note="${expectedNote}"`));
 }
});
test('EPUB destinations accept only generated chapter targets; unsafe links remain blocked',()=>{
 const h=renderBookParagraph(`> **${index.groups[0].titles.en}**\n>\n> Body.`,'mathml',{resolve:()=> 'chapter-56.xhtml#equation-detail-en-1'});assert.ok(h.includes('href="chapter-56.xhtml#equation-detail-en-1"'));
 assert.ok(!renderBookParagraph('[x](javascript:alert%281%29)').includes('href="javascript:'));
});
