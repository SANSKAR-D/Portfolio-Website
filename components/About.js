'use client';

import { useState, useEffect, useCallback } from 'react';
import { cachedFetchJson } from '@/lib/clientCache';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    HiX,
    HiChevronLeft,
    HiChevronRight,
    HiArrowsExpand,
    HiAcademicCap,
    HiLightningBolt,
    HiChip,
    HiCog,
} from 'react-icons/hi';

const formatRank = (rank) =>
    rank
        ? rank
              .split(' ')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(' ')
        : 'Specialist';

const buildAboutCards = (cpStats) => {
    const solvedLabel = cpStats.totalSolved > 0 ? `${cpStats.totalSolved}+` : '800+';
    const cfRankLabel = formatRank(cpStats.cfRank);
    const lcRatingText = cpStats.lcRating > 0 ? ` (${cpStats.lcRating} rating)` : '';
    const cfRatingText = cpStats.cfRating > 0 ? ` (${cpStats.cfRating} rating)` : '';

    return [
        {
            id: 'background',
            tag: '01 // MNNIT',
            icon: <HiAcademicCap size={22} />,
            title: 'CS & Engineering',
            summary: 'B.Tech CSE at MNNIT Allahabad (Class of 2029, 9.02 CGPA), building intelligent AI systems.',
            details:
                "Hi, I'm Sanskar Gupta, a Computer Science & Engineering student at Motilal Nehru National Institute of Technology (MNNIT) Allahabad (Class of 2029) with a 9.02 CGPA. I specialize in building intelligent AI systems, custom backend architectures, and solving complex algorithmic challenges.",
            highlights: ['MNNIT Allahabad', '9.02 CGPA', 'Class of 2029', 'Backend Architecture', 'Systems'],
        },
        {
            id: 'competitive',
            tag: '02 // CP & DSA',
            icon: <HiLightningBolt size={22} />,
            title: 'Competitive Programmer',
            summary: `LeetCode Knight (${solvedLabel} DSA), Codeforces ${cfRankLabel}, and 3 Star on CodeChef.`,
            details: `My engineering journey is driven by a deep passion for problem solving. As a competitive programmer, I have earned the Knight badge on LeetCode${lcRatingText}, solved ${solvedLabel} DSA questions, achieved a 3 Star rating on CodeChef, and rank as a ${cfRankLabel} on Codeforces${cfRatingText}. This rigorous training shapes my analytical mindset and helps me write highly optimized, clean code.`,
            highlights: ['LeetCode Knight', `${solvedLabel} DSA`, `Codeforces ${cfRankLabel}`, 'CodeChef 3 Star'],
        },
        {
            id: 'aiml',
            tag: '03 // AI & ML',
            icon: <HiChip size={22} />,
            title: 'Agentic AI & RAG',
            summary: 'Local RAG pipelines, LangChain agentic workflows, and ChromaDB vector stores.',
            details:
                'Currently, my primary focus lies in Artificial Intelligence and Machine Learning. I enjoy developing local RAG pipelines, working with agentic LLM structures using LangChain and LangGraph, and orchestrating vector databases like ChromaDB.',
            highlights: ['Local RAG', 'LangChain', 'LangGraph', 'ChromaDB', 'Ollama'],
        },
        {
            id: 'robotics',
            tag: '04 // HARDWARE',
            icon: <HiCog size={22} />,
            title: 'Robotics & Hardware',
            summary: '3rd Position in Robomania Trail Blitz robotics competition at MNNIT.',
            details:
                'Beyond software and AI, I enjoy hardware integration and embedded engineering, having secured 3rd Position in the Robomania Trail Blitz robotics competition at MNNIT Allahabad.',
            highlights: ['Robomania 3rd', 'Embedded Systems', 'Robotics', 'Hardware Integration'],
        },
    ];
};

export default function About() {
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [mounted, setMounted] = useState(false);
    const [cpStats, setCpStats] = useState({
        totalSolved: 0,
        lcRating: 0,
        cfRating: 0,
        cfRank: '',
    });

    const aboutCards = buildAboutCards(cpStats);

    useEffect(() => {
        setMounted(true);
        let active = true;
        Promise.all([
            cachedFetchJson('/api/profiles?platform=leetcode&handle=sanskarguptadsa'),
            cachedFetchJson('/api/profiles?platform=codeforces&handle=Sanskar__g'),
        ]).then(([lc, cf]) => {
            if (!active) return;
            setCpStats({
                totalSolved: (lc?.solved || 0) + (cf?.solved || 0),
                lcRating: lc?.rating || 0,
                cfRating: cf?.rating || 0,
                cfRank: cf?.rank || '',
            });
        });
        return () => {
            active = false;
        };
    }, []);

    const close = useCallback(() => setSelectedIndex(null), []);
    const prev = useCallback(
        () => setSelectedIndex((i) => (i === null ? null : (i - 1 + aboutCards.length) % aboutCards.length)),
        [aboutCards.length]
    );
    const next = useCallback(
        () => setSelectedIndex((i) => (i === null ? null : (i + 1) % aboutCards.length)),
        [aboutCards.length]
    );

    useEffect(() => {
        if (selectedIndex === null) return;
        const onKey = (e) => {
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowLeft') prev();
            else if (e.key === 'ArrowRight') next();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [selectedIndex, close, prev, next]);

    const activeCard = selectedIndex !== null ? aboutCards[selectedIndex] : null;

    return (
        <section className="section about-lightbox-section" id="about">
            <motion.div
                className="editorial-section-header"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.55 }}
            >
                <h2 className="section__heading">ABOUT ME</h2>
                <span className="about-lightbox__hint">CLICK ANY CARD TO READ</span>
            </motion.div>

            <div className="about-lightbox__grid">
                {aboutCards.map((card, index) => (
                    <motion.button
                        key={card.id}
                        type="button"
                        className="about-lightbox__card"
                        onClick={() => setSelectedIndex(index)}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-60px' }}
                        transition={{ duration: 0.45, delay: index * 0.06 }}
                    >
                        <div className="about-lightbox__card-top">
                            <span className="about-lightbox__icon" aria-hidden="true">
                                {card.icon}
                            </span>
                            <span className="about-lightbox__expand" aria-hidden="true">
                                <HiArrowsExpand size={14} />
                            </span>
                        </div>
                        <span className="about-lightbox__tag">{card.tag}</span>
                        <h3 className="about-lightbox__title">{card.title}</h3>
                        <p className="about-lightbox__summary">{card.summary}</p>
                    </motion.button>
                ))}
            </div>

            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {activeCard && (
                            <motion.div
                                className="about-lightbox__backdrop"
                                role="dialog"
                                aria-modal="true"
                                aria-label={activeCard.title}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={close}
                            >
                                <motion.div
                                    className="about-lightbox__modal"
                                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.96, y: 12 }}
                                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <button
                                        type="button"
                                        className="about-lightbox__close"
                                        onClick={close}
                                        aria-label="Close lightbox"
                                    >
                                        <HiX size={20} />
                                    </button>

                                    <div className="about-lightbox__modal-content">
                                        <div className="about-lightbox__modal-head">
                                            <span className="about-lightbox__icon" aria-hidden="true">
                                                {activeCard.icon}
                                            </span>
                                            <span className="about-lightbox__tag">{activeCard.tag}</span>
                                        </div>
                                        <h3 className="about-lightbox__modal-title">{activeCard.title}</h3>
                                        <p className="about-lightbox__modal-text">{activeCard.details}</p>

                                        <div className="about-lightbox__chips">
                                            {activeCard.highlights.map((item) => (
                                                <span key={item} className="tag">
                                                    {item}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="about-lightbox__nav">
                                            <button type="button" className="about-lightbox__nav-btn" onClick={prev} aria-label="Previous card">
                                                <HiChevronLeft size={18} />
                                                <span>Prev</span>
                                            </button>
                                            <span className="about-lightbox__counter">
                                                {selectedIndex + 1} / {aboutCards.length}
                                            </span>
                                            <button type="button" className="about-lightbox__nav-btn" onClick={next} aria-label="Next card">
                                                <span>Next</span>
                                                <HiChevronRight size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </section>
    );
}
