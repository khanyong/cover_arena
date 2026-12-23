import Head from 'next/head'
import LandingPage from '../shared/components/landing/LandingPage'

export default function Home() {
  return (
    <>
      <Head>
        <title>PROJECTS | 프로젝트 모음</title>
        <meta name="description" content="프로젝트 소개와 서비스 바로가기를 한곳에서 확인하세요." />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <LandingPage />
    </>
  )
}
