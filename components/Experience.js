'use client';

import { motion } from 'framer-motion';
import { HiSearch, HiLightBulb, HiCode, HiChip, HiPaperAirplane } from 'react-icons/hi';

const education = [
    {
        title: 'B.Tech in Computer Science & Engineering',
        org: 'MNNIT Allahabad (CGPA: 9.02/10)',
        date: '2025 / PRESENT',
    },
    {
        title: 'Higher Secondary (XII), 93%',
        org: 'Modern Public School',
        date: '2024 / 2025',
    },
    {
        title: 'Executive, Computer Coding Club',
        org: 'MNNIT Allahabad',
        date: '2026 / PRESENT',
    },
    {
        title: 'AI/ML Analytics Team',
        org: 'Business Strategy and Analytics Club, MNNIT',
        date: '2026 / PRESENT',
    },
];

const achievements = [
    {
        title: '1st Place, The Grand Overfit (ML Challenge)',
        org: "CyberQuest '26 (Culrav & Avishkar, MNNIT Allahabad)",
        date: '2026',
    },
    {
        title: '1st Place, Stack OverKill (Bug Finding)',
        org: "CyberQuest '26 (Culrav & Avishkar, MNNIT Allahabad)",
        date: '2026',
    },
    {
        title: '4th / 150+ Teams, Webster, CodeSangam',
        org: 'Computer Coding Club, MNNIT',
        date: '2026',
    },
    {
        title: "Best First Year Team, Turing's Playground",
        org: 'Computer Coding Club, MNNIT',
        date: '2025',
    },
    {
        title: '3rd Position, Softathalon (DSA & Interview)',
        org: 'Avishkar, MNNIT',
        date: '2025',
    },
    {
        title: '3rd Position, Trail Blitz (Line Follower Bot)',
        org: 'Robomania, Avishkar, Robotics Club, MNNIT',
        date: '2025',
    },
];

const skills = [
    'C++', 'PYTHON', 'SQL', 'HTML / CSS',
    'REACT.JS', 'NEXT.JS', 'EXPRESS.JS', 'FASTAPI',
    'LANGCHAIN', 'LANGGRAPH', 'FAISS', 'POSTGRESQL',
    'MONGODB', 'GIT / GITHUB', 'DOCKER', 'OLLAMA',
];

const workProcess = [
    {
        step: '01',
        icon: <HiSearch size={18} />,
        title: 'DISCOVER',
        desc: 'Understanding constraints, algorithmic complexity, and system requirements.',
    },
    {
        step: '02',
        icon: <HiLightBulb size={18} />,
        title: 'ARCHITECT',
        desc: 'Designing clean data models, retrieval pipelines, and API boundaries.',
    },
    {
        step: '03',
        icon: <HiCode size={18} />,
        title: 'BUILD',
        desc: 'Writing modular backend services, LLM agents, and responsive interfaces.',
    },
    {
        step: '04',
        icon: <HiChip size={18} />,
        title: 'OPTIMIZE',
        desc: 'Profiling latency, container isolation, and algorithmic efficiency.',
    },
    {
        step: '05',
        icon: <HiPaperAirplane size={18} />,
        title: 'DELIVER',
        desc: 'Testing edge cases and shipping reliable production software.',
    },
];

export default function Experience() {
    return (
        <section className="section editorial-band" id="experience">
            <div className="editorial-band__grid">
                {/* Column 1: Education & Skills */}
                <motion.div
                    className="editorial-band__col"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.55 }}
                >
                    <h2 className="editorial-band__heading">EDUCATION &amp; SKILLS</h2>

                    <div className="editorial-band__group">
                        <h3 className="editorial-band__label">EDUCATION &amp; EXPERIENCE</h3>
                        <div className="edu-list">
                            {education.map((item) => (
                                <div key={item.title} className="edu-list__item">
                                    <div className="edu-list__main">
                                        <p className="edu-list__title">{item.title}</p>
                                        <p className="edu-list__org">{item.org}</p>
                                    </div>
                                    <span className="edu-list__date">{item.date}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="editorial-band__group">
                        <h3 className="editorial-band__label">SKILLS</h3>
                        <div className="skills-pill-grid">
                            {skills.map((skill) => (
                                <span key={skill} className="skills-pill">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Column 2: Work Process */}
                <motion.div
                    className="editorial-band__col"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.55, delay: 0.1 }}
                >
                    <h2 className="editorial-band__heading">WORK PROCESS</h2>
                    <div className="process-list">
                        {workProcess.map((item) => (
                            <div key={item.step} className="process-list__item">
                                <span className="process-list__step">{item.step}</span>
                                <span className="process-list__icon" aria-hidden="true">
                                    {item.icon}
                                </span>
                                <div className="process-list__body">
                                    <h3 className="process-list__title">{item.title}</h3>
                                    <p className="process-list__desc">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Column 3: Crimson Editorial Quote Card */}
                <motion.aside
                    className="quote-card"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.55, delay: 0.2 }}
                >
                    <span className="quote-card__mark" aria-hidden="true">&ldquo;</span>
                    <div>
                        <p className="quote-card__text">
                            Great engineering is not just how smart the model is, but how reliably the whole system works.
                        </p>
                        <p className="quote-card__signature">Sanskar</p>
                    </div>
                    <div className="quote-card__footer">
                        <span>LET&apos;S CREATE SOMETHING GREAT TOGETHER.</span>
                        <svg className="editorial-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
                        </svg>
                    </div>
                </motion.aside>
            </div>

            <motion.div
                className="editorial-band__achievements"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.55 }}
            >
                <h2 className="editorial-band__heading">ACHIEVEMENTS</h2>
                <div className="achievements-grid">
                    {achievements.map((item) => (
                        <div key={item.title} className="edu-list__item">
                            <div className="edu-list__main">
                                <p className="edu-list__title">{item.title}</p>
                                <p className="edu-list__org">{item.org}</p>
                            </div>
                            <span className="edu-list__date">{item.date}</span>
                        </div>
                    ))}
                </div>
            </motion.div>
        </section>
    );
}
