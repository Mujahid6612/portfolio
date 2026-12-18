import Head from 'next/head'
import About from '../components/About'
import AgentFlow from '../components/AgentFlow'
import Contact from '../components/Contact'
import Experience from '../components/Experience'
import Footer from '../components/Footer'
import Main from '../components/Main'
import MotionBackground from '../components/MotionBackground'
import Projects from '../components/Projects'
import ScrollProgress from '../components/ScrollProgress'
import Skills from '../components/Skills'
import Stats from '../components/Stats'
import WebShowcase from '../components/WebShowcase'

export default function Home() {
  return (
    <>
      <Head>
        <title>Mujahid Ali | Senior Software Engineer</title>
        <meta name="description" content="Senior Software Engineer and Team Lead with 5+ years building web and mobile apps with React, Next.js, React Native, and Playwright." />
        <link rel="icon" href="/fav.png" />
      </Head>
      <MotionBackground />
      <ScrollProgress />
      <main className="overflow-x-clip">
        <Main />
        <Stats />
        <WebShowcase />
        <AgentFlow />
        <Projects />
        <div className="border-t border-line">
          <About />
          <Skills />
        </div>
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
