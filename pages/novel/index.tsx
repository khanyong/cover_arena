import Head from 'next/head';
import Link from 'next/link';
const books = [
  { number: 1, title: '공간의 공명', english: 'The Resonance of Space: Architects of Spacetime', description: '우주의 신호를 읽는 사람들. 그들이 발견한 세계와 선택의 이야기.' },
  { number: 2, title: 'Vibrations of Space Vol 2', english: 'Geometry of Power', description: '제2권을 집필하고 있습니다.' },
  { number: 3, title: 'Vibrations of Space Vol 3', english: 'The Severed World', description: '제3권을 집필하고 있습니다.' },
  { number: 4, title: 'Vibrations of Space Vol 4', english: 'Architects of Genesis', description: '제4권을 집필하고 있습니다.' },
];
export default function NovelHome() {
  return (
    <main className="min-h-screen bg-[#11131a] text-stone-100 font-sans px-6 py-12">
      <Head><title>공간의 공명 · 소설 서재</title></Head>
      <div className="max-w-6xl mx-auto">
        <nav className="flex justify-between flex-wrap gap-4 text-sm text-stone-400">
          <Link href="/">Kwang Yong Yoo</Link>
          <Link href="/novel/studio" className="hover:text-amber-200">작가 작업실 · 전체 작품</Link>
        </nav>
        <header className="py-16 max-w-3xl">
          <p className="tracking-[.25em] text-amber-300 mb-5">VIBRATIONS OF SPACE</p>
          <h1 className="text-4xl sm:text-6xl font-sans mb-6">공간의 공명</h1>
          <p className="text-stone-300 text-lg leading-8">이야기를 읽는 서재, 이야기를 만드는 작업실.</p>
        </header>
        <section aria-label="제1권부터 제4권" className="grid md:grid-cols-2 gap-6">
          {books.map(book => (
            <article key={book.number} className="flex flex-col rounded-2xl border border-amber-400/20 bg-zinc-900 p-7 sm:p-9">
              <div className="flex justify-between items-center text-xs mb-8">
                <span className="tracking-widest text-amber-200">BOOK {book.number} · 제{book.number}권</span>
                <span className="rounded-full border border-stone-600 px-3 py-1 text-stone-300">{book.number === 1 ? '프롤로그·제0막 공개' : '작업 중'}</span>
              </div>
              <h2 className="font-sans text-3xl mb-3">{book.title}</h2>
              <p className="text-amber-200/90 text-lg leading-7 mb-7">{book.english}</p>
              <p className="text-stone-400 leading-8 mb-10 flex-1">{book.description}</p>
              <p className="text-sm text-stone-500 pb-5 mb-5 border-b border-stone-700">유광용 · Kwang Yong Yoo</p>
              {book.number === 1 ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  <Link href="/read/quantum-vibration-novel?lang=ko" className="text-center rounded-xl bg-amber-300 text-zinc-950 font-semibold px-4 py-4">독자로 읽기</Link>
                  <Link href="/novel/quantum-vibration-novel" className="text-center rounded-xl border border-stone-600 px-4 py-4">작가 작업실</Link>
                </div>
              ) : <p className="text-center rounded-xl bg-zinc-800 text-stone-400 px-4 py-4">작업 중 · 독자 공개 준비 중</p>}
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
