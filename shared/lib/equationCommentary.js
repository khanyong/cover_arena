import index from './equationCommentaryIndex.js';

export const equationCommentaryIndex = index;
export const normalizeDisplayMath = text => String(text).replace(/^\$\$[ \t]+(.+?)[ \t]+\$\$[ \t]*$/gm, (_match, math) => `$$\n${math}\n$$`);
const plain = node => node?.value ?? (node?.children || []).map(plain).join('');
const text = value => ({ type: 'text', value });
const link = (url, value) => ({ type: 'link', url, children: [text(value)] });
export const equationTarget = (language, kind, number) => kind === 'detail'
  ? `equation-detail-${language}-${number}`
  : `paragraph-${index.equations.find(e => e.number === number)?.source[language].unit}`;

/** Exact approved headings distinguish commentary from ordinary quotations/dialogue.
 * Only display structure and navigation are added. Stored manuscript text is untouched.
 */
export function remarkEquationCommentary(options = {}) {
  const resolve = options.resolve || ((language, kind, number) => `/novel/quantum-vibration-novel${language === 'en' ? '/en' : ''}#${equationTarget(language, kind, number)}`);
  return tree => {
    for (const node of tree.children || []) {
      if (node.type === 'blockquote') {
        const heading = plain(node.children?.[0]);
        if (node.children?.[0]?.children?.[0]?.type === 'strong' && /^(?:과학 해설|가치평가 해설|Science Note|Valuation Note):/.test(heading)) {
          node.data = { ...node.data, hProperties: { className: ['equation-commentary', 'science-commentary'], 'data-science-note': 'true' } };
          continue;
        }
        const aliases = {
          '수식 해설 24–25: 다른 측정에서 겹치는 주파수': 24,
          '수식 해설 17: 모드 간격 비교하기': 17,
          '수식 해설 19–20: 각도가 거리가 되는 조건': 19,
          '수식 해설 15–16: 수개월 규모의 주기': 15,
          '수식 해설 98: 제어기가 무엇을 더 가치 있게 세도록 요청받는가': 98,
          '수식 해설 99–100: 상쇄 뒤에도 나머지가 남을 수 있다': 99,
        };
        if (node.children?.[0]?.children?.[0]?.type !== 'strong') continue;
        const group = index.groups.find(g => Object.values(g.titles).includes(heading) || aliases[heading] === g.number);
        if (group) {
          const language = heading === group.titles.en ? 'en' : 'ko';
          node.data = { ...node.data, hProperties: { className: ['equation-commentary'], 'data-equation-note': group.number } };
          node.children.push({ type: 'paragraph', data: { hProperties: { className: ['equation-commentary-links'] } }, children: [text(language === 'ko' ? '상세 해설: ' : 'Detailed notes: '), ...group.equations.flatMap((n, i) => [...(i ? [text(' · ')] : []), link(resolve(language, 'detail', n), String(n))])] });
          continue;
        }
        const noteMatch = heading.match(/^(수식 해설|Equation note)\s+(\d+)(?:[–-](\d+))?\s*:/);
        if (!noteMatch) continue;
        const startNum = Number(noteMatch[2]);
        const endNum = noteMatch[3] ? Number(noteMatch[3]) : startNum;
        if (!Number.isFinite(startNum) || startNum < 1 || endNum < startNum || endNum - startNum > 10) continue;
        const equations = Array.from({ length: endNum - startNum + 1 }, (_, k) => startNum + k);
        const language = noteMatch[1] === 'Equation note' ? 'en' : 'ko';
        node.data = { ...node.data, hProperties: { className: ['equation-commentary'], 'data-equation-note': startNum } };
        node.children.push({ type: 'paragraph', data: { hProperties: { className: ['equation-commentary-links'] } }, children: [text(language === 'ko' ? '상세 해설: ' : 'Detailed notes: '), ...equations.flatMap((n, i) => [...(i ? [text(' · ')] : []), link(resolve(language, 'detail', n), String(n))])] });
      }
      if (node.type === 'heading' && node.depth === 2) {
        const heading = plain(node);
        const equation = index.equations.find(e => ['en', 'ko'].some(l => heading === `${e.number}. ${e.titles[l]}`));
        if (!equation) continue;
        const language = heading === `${equation.number}. ${equation.titles.en}` ? 'en' : 'ko';
        node.data = { ...node.data, hProperties: { id: equationTarget(language, 'detail', equation.number), className: ['equation-detail-heading'] } };
        // Each companion entry is a complete stored block; append its return link after its conditions.
        tree.children.push({ type: 'paragraph', data: { hProperties: { className: ['equation-commentary-links'] } }, children: [link(resolve(language, 'source', equation.number), language === 'ko' ? '본문의 수식으로 돌아가기' : 'Return to the equation in the text')] });
      }
    }
  };
}
