'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import heroImg from '../public/hero.png';
import { motion, AnimatePresence } from 'framer-motion';
import { HiDownload, HiArrowRight, HiGlobeAlt } from 'react-icons/hi';
import SplashCursor from './SplashCursor';
import { cachedFetchJson } from '@/lib/clientCache';

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } }
};

const roles = ['SOFTWARE & AI DEVELOPER', 'LLM & RAG BUILDER', 'COMPETITIVE PROGRAMMER'];

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [solvedTotal, setSolvedTotal] = useState(null);
  const [githubTotal, setGithubTotal] = useState(null);
  const [enableSplash, setEnableSplash] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (min-width: 769px)');
    const update = () => setEnableSplash(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      cachedFetchJson('/api/profiles?platform=leetcode&handle=sanskarguptadsa'),
      cachedFetchJson('/api/profiles?platform=codeforces&handle=Sanskar__g'),
      cachedFetchJson('https://github-contributions-api.jogruber.de/v4/SANSKAR-D?y=last'),
    ]).then(([lc, cf, gh]) => {
      if (!active) return;
      const totalSolved = (lc?.solved || 0) + (cf?.solved || 0);
      if (totalSolved > 0) setSolvedTotal(totalSolved);
      const ghCount = gh?.total?.lastYear || 0;
      if (ghCount > 0) setGithubTotal(ghCount);
    });
    return () => { active = false; };
  }, []);

  const heroStats = [
    { value: solvedTotal !== null ? `${solvedTotal}+` : '800+', label: 'PROBLEMS\nSOLVED' },
    { value: '10+', label: 'PROJECTS\nBUILT' },
    { value: githubTotal !== null ? `${githubTotal}+` : '—', label: 'GITHUB\nCONTRIBUTIONS' },
  ];

  return (
    <section className="hero" id="hero">
      {enableSplash && (
        <SplashCursor
          contained
          rainbow={false}
          colors={['#d91e26', '#ef2b33', '#8b0c12', '#fca5a5']}
          theme="dark"
          zIndex={1}
        />
      )}
      {/* Giant Crimson Display Watermark */}
      <svg
        className="hero__watermark"
        viewBox="0 0 1200 420"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="portfolioCrimson" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e02424" />
            <stop offset="55%" stopColor="#990e15" />
            <stop offset="100%" stopColor="#1c0406" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <text
          x="0"
          y="375"
          textLength="1200"
          lengthAdjust="spacingAndGlyphs"
          fill="url(#portfolioCrimson)"
          className="hero__watermark-text"
        >
          PORTFOLIO
        </text>
      </svg>

      <div className="hero__grid">
        {/* Left: Intro & Actions */}
        <motion.div
          className="hero__content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.p className="hero__script-eyebrow" variants={itemVariants}>
            Hello, I&apos;m
          </motion.p>

          <motion.h1 className="hero__name" variants={itemVariants}>
            SANSKAR
            <br />
            GUPTA
          </motion.h1>

          <motion.div className="hero__tagline-container" variants={itemVariants}>
            <AnimatePresence mode="wait">
              <motion.p
                key={roleIndex}
                className="hero__tagline"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
                {roles[roleIndex]}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          <motion.p className="hero__description" variants={itemVariants}>
            I design and build intelligent AI systems, local RAG pipelines, and custom backend architectures. Passionate about LLMs, clean algorithms, and systems that scale.
          </motion.p>

          <motion.div className="hero__ctas" variants={itemVariants}>
            <a href="#projects" className="btn btn--primary btn--compact">
              View Projects
              <HiArrowRight size={14} />
            </a>
            <a href="/NIT_Allahabad_Resume.pdf" className="btn btn--secondary btn--compact" download="Sanskar_Gupta_Resume.pdf">
              <HiDownload size={14} />
              Resume
            </a>
          </motion.div>

          <motion.div className="hero__location" variants={itemVariants}>
            <HiGlobeAlt size={16} className="hero__location-icon" />
            <span>MNNIT ALLAHABAD • INDIA</span>
          </motion.div>
        </motion.div>

        {/* Center: Portrait */}
        <motion.div
          className="hero__image-container"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
        >
          <Image
            src={heroImg}
            alt="Sanskar Gupta"
            className="hero__image"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            priority
          />
        </motion.div>

        {/* Right: Editorial Callout & Metrics */}
        <motion.div
          className="hero__aside"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
        >
          <div className="hero__callout">
            <span className="hero__callout-star" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
              </svg>
            </span>
            <p className="hero__callout-text">
              Turning ideas into intelligent digital systems.
            </p>
          </div>

          <div className="hero__stats">
            {heroStats.map((stat) => (
              <div key={stat.label} className="hero__stat-item">
                <span className="hero__stat-value">{stat.value}</span>
                <span className="hero__stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
