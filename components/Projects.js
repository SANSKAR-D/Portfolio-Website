'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';
import { HiArrowRight, HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import Image from 'next/image';

const projects = [
  {
    index: '01',
    title: 'KnightCode',
    subtitle: 'COMPETITIVE CODING JUDGE',
    year: '2026',
    description: 'Full stack competitive programming judge with a custom isolated Docker execution engine supporting parallel evaluation.',
    tags: ['React', 'Node.js', 'Docker', 'MongoDB', 'Three.js'],
    github: 'https://github.com/SANSKAR-D/Web-Dev-Projects/tree/main/KnightCode',
    live: 'https://knightcode-xi.vercel.app/',
    image: '/knightcode.png'
  },
  {
    index: '02',
    title: 'YT RAG Assistant',
    subtitle: 'LOCAL AI PIPELINE',
    year: '2026',
    description: 'Local full stack AI app that ingests YouTube transcripts and enables semantic Q&A using Ollama, ChromaDB, and FastAPI.',
    tags: ['Python', 'FastAPI', 'Ollama', 'ChromaDB', 'LangChain'],
    github: 'https://github.com/SANSKAR-D/youtube-rag-assistant',
    image: '/rag_assistant.png'
  },
  {
    index: '03',
    title: 'Agentic AI ChatBot',
    subtitle: 'MULTI-AGENT AI SYSTEM',
    year: '2026',
    description: 'Full stack multi agent AI app with hybrid search (FAISS and BM25), LangGraph dual memory (PostgreSQL), self correcting guardrails, and parallel blog generation.',
    tags: ['Python', 'FastAPI', 'LangGraph', 'FAISS', 'PostgreSQL'],
    github: 'https://github.com/SANSKAR-D/chatbot-agent',
    image: '/chatbot_agent.jpg'
  }
];

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const touchStartRef = useRef(null);
  const count = projects.length;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + count) % count);
  }, [count]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % count);
  }, [count]);

  const getOffset = (index) => {
    let diff = (index - activeIndex + count) % count;
    if (diff > count / 2) diff -= count;
    return diff; // -1 (left), 0 (center), 1 (right)
  };

  return (
    <section className="section projects" id="projects">
      <motion.div
        className="editorial-section-header"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.55 }}
      >
        <h2 className="section__heading">SELECTED PROJECTS</h2>
        <a
          href="https://github.com/SANSKAR-D"
          target="_blank"
          rel="noopener noreferrer"
          className="editorial-header-link"
        >
          <span>VIEW ALL PROJECTS</span>
          <HiArrowRight size={16} />
        </a>
      </motion.div>

      <div className="projects-carousel__wrap">
        <motion.div
          className="projects-carousel__stage"
          drag={isMobile ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50 || info.velocity.x < -300) next();
            else if (info.offset.x > 50 || info.velocity.x > 300) prev();
          }}
          onTouchStart={(e) => {
            if (!isMobile || e.touches.length !== 1) return;
            touchStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            if (!isMobile || !touchStartRef.current) return;
            const touch = e.changedTouches[0];
            const dx = touch.clientX - touchStartRef.current.x;
            const dy = touch.clientY - touchStartRef.current.y;
            touchStartRef.current = null;
            if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) next();
              else prev();
            }
          }}
        >
          {projects.map((project, index) => {
            const offset = getOffset(index);
            const isCenter = offset === 0;

            return (
              <motion.div
                key={project.title}
                className={`projects-carousel__slot${isCenter ? ' is-center' : ''}`}
                initial={false}
                animate={{
                  x: `${offset * (isMobile ? 106 : 102)}%`,
                  scale: isCenter ? 1 : isMobile ? 0.94 : 0.86,
                  rotateY: isMobile ? 0 : offset * -24,
                  opacity: isCenter ? 1 : isMobile ? 0.45 : 0.65,
                  zIndex: isCenter ? 3 : 1,
                }}
                transition={{
                  duration: isMobile ? 0.28 : 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => {
                  if (!isCenter) setActiveIndex(index);
                }}
                style={{
                  ...(isMobile ? {} : { transformPerspective: 1200 }),
                  cursor: isCenter ? 'grab' : 'pointer',
                }}
              >
                <article className="projects__card">
                  {project.image && (
                    <div className="projects__image-container">
                      <Image src={project.image} alt={project.title} width={500} height={312} className="projects__image" />
                    </div>
                  )}

                  <div className="projects__footer-row">
                    <span className="projects__index">{project.index}</span>
                    <div className="projects__meta">
                      <h3 className="projects__title">{project.title}</h3>
                      <p className="projects__subtitle">{project.subtitle} • {project.year}</p>
                    </div>
                    <div className="projects__links" onClick={(e) => e.stopPropagation()}>
                      {project.github && (
                        <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} GitHub`} className="projects__link">
                          <FaGithub size={15} />
                        </a>
                      )}
                      <a
                        href={project.live || project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title}`}
                        className="projects__link"
                      >
                        <HiArrowRight size={17} />
                      </a>
                    </div>
                  </div>

                  <p className="projects__desc">{project.description}</p>

                  <div className="projects__tags">
                    {project.tags.map((tag) => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                </article>
              </motion.div>
            );
          })}
        </motion.div>

        <button type="button" className="projects-carousel__nav projects-carousel__prev" onClick={prev} aria-label="Previous project">
          <HiChevronLeft size={20} />
        </button>
        <button type="button" className="projects-carousel__nav projects-carousel__next" onClick={next} aria-label="Next project">
          <HiChevronRight size={20} />
        </button>

        <div className="projects-carousel__dots" role="tablist" aria-label="Project slides">
          {projects.map((project, index) => (
            <button
              key={project.title}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Show ${project.title}`}
              className={`projects-carousel__dot${index === activeIndex ? ' is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
