import Link from 'next/link';
import { APPENDIX_ORDER, StaticAppendixItem } from '../../lib/novel-reader/book1-appendices';
import { BilingualBlockText } from './NovelBilingualReader';
import styles from './BookAppendix.module.css';

interface BookAppendixProps {
  item: StaticAppendixItem;
  mode: 'ko' | 'en' | 'both';
  theme: string;
  font: number;
  spacing: number | string;
  buildSceneHref: (sceneId: string) => string;
}

function stripLeadingEqHeading(text: string): string {
  return text.replace(/^\s*---\s*\n+#\s+[^\n]+\n+/, '').trim();
}

function isHeadingLead(text: string): boolean {
  const t = text.trimStart();
  return t.startsWith('## ') || t.startsWith('### ');
}

function isGlossaryLead(text: string): boolean {
  return /^\*\*[^*\n]{2,120}\*\*\s*$/.test(text.trim());
}

export default function BookAppendix({
  item,
  mode,
  theme,
  font,
  spacing,
  buildSceneHref,
}: BookAppendixProps) {
  const isEn = mode === 'en';
  const isBoth = mode === 'both';
  const language: 'ko' | 'en' = isEn ? 'en' : 'ko';
  const isEqNotes = item.id === 'EQ-NOTES';
  const isGlossary = item.id === 'APP-A';

  const normalize = (raw: string, idx: number) =>
    isEqNotes && idx === 0 ? stripLeadingEqHeading(raw) : raw;

  const koParas = item.koParagraphs.map(normalize);
  const enParas = item.enParagraphs.map(normalize);
  const count = Math.max(koParas.length, enParas.length);
  const colClass = `${styles.bodyCol} ${theme === 'light' ? styles.lightTheme : ''}`;

  return (
    <section
      className={`${styles.wrap} ${isBoth ? '' : styles.wrapSingle}`}
      aria-label={isEn ? item.title.en : item.title.ko}
    >
      <header className={styles.header}>
        <p className={styles.kicker}>
          {isEn
            ? `Appendix ${item.code} · Book I Reference (${count} blocks)`
            : `부록 ${item.code} · 제1권 참고 자료 (${count}개 항목)`}
        </p>
        <h1 className={styles.title}>{isEn ? item.title.en : item.title.ko}</h1>
        {isBoth && (
          <p
            style={{
              fontFamily: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
              fontSize: '1.1rem',
              opacity: 0.72,
              margin: '0 0 0.55rem',
            }}
          >
            {item.title.en}
          </p>
        )}
        <p className={styles.subtitle}>{isEn ? item.subtitle.en : item.subtitle.ko}</p>

        <nav className={styles.navStrip} aria-label={isEn ? 'Appendix sections' : '부록 항목 이동'}>
          {APPENDIX_ORDER.map((entry) => {
            const active = entry.id === item.id;
            return (
              <Link
                key={entry.id}
                href={buildSceneHref(entry.id)}
                className={`${styles.navPill} ${active ? styles.navPillActive : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <span className={styles.navCode}>{entry.code}</span>
                <span>{entry.label[language]}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      {isBoth ? (
        <>
          <div className={styles.bilingualHead}>
            <span>한국어 · Korean</span>
            <span>English</span>
          </div>
          <div className={styles.bilingualList} style={{ fontSize: font, lineHeight: spacing }}>
            {Array.from({ length: count }, (_, idx) => (
              <div key={idx} className={styles.bilingualRow}>
                <div lang="ko" className={colClass}>
                  <BilingualBlockText readerOnly body={koParas[idx] || ''} />
                </div>
                <div lang="en" className={`${colClass} ${styles.bilingualEn}`}>
                  <BilingualBlockText readerOnly body={enParas[idx] || ''} />
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div
          lang={language}
          className={styles.singleList}
          style={{ fontSize: font, lineHeight: spacing }}
        >
          {(isEn ? enParas : koParas).map((para, idx) => {
            const cardStyle =
              isEqNotes && isHeadingLead(para)
                ? styles.singleBlockEquation
                : isGlossary && idx > 0 && isGlossaryLead(para)
                  ? styles.singleBlockTerm
                  : styles.singleBlock;
            return (
              <div key={idx} className={`${colClass} ${cardStyle}`}>
                <BilingualBlockText readerOnly body={para} />
              </div>
            );
          })}
        </div>
      )}

      <aside className={styles.metaNote}>
        {isEn
          ? 'Source: Verbatim synchronized copy of Book I Appendix (public.novel_documents act-9 KO/EN). Restricted to authorized readers and excluded from external magic-link previews.'
          : '출처: 제1권 부록 정본(public.novel_documents act-9 한·영 원문 그대로 수록). 인가된 독자·작가 전용이며 외부 에이전트 매직링크 미리보기에서는 자동 차단됩니다.'}
      </aside>
    </section>
  );
}
