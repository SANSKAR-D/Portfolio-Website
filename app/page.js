import dynamic from 'next/dynamic';
import Hero from '@/components/Hero';
import Projects from '@/components/Projects';
import Experience from '@/components/Experience';
import About from '@/components/About';
import Scroll3DWrapper from '@/components/Scroll3DWrapper';
import HalftoneBackground from '@/components/HalftoneBackground';

const PunchCardBoard = dynamic(() => import('@/components/PunchCardBoard'), { ssr: true });
const CodingProfiles = dynamic(() => import('@/components/CodingProfiles'), { ssr: true });
const Contact = dynamic(() => import('@/components/Contact'), { ssr: true });

export default function Home() {
  return (
    <main>
      <Hero />
      <HalftoneBackground cell={11} angle={45} loupe>
        <Scroll3DWrapper>
          <About />
        </Scroll3DWrapper>
        <Scroll3DWrapper>
          <Projects />
        </Scroll3DWrapper>
        <Scroll3DWrapper>
          <Experience />
        </Scroll3DWrapper>
      </HalftoneBackground>
      <Scroll3DWrapper>
        <PunchCardBoard />
      </Scroll3DWrapper>
      <HalftoneBackground cell={11} angle={45} loupe>
        <Scroll3DWrapper>
          <CodingProfiles />
        </Scroll3DWrapper>
        <Scroll3DWrapper>
          <Contact />
        </Scroll3DWrapper>
      </HalftoneBackground>
    </main>
  );
}
