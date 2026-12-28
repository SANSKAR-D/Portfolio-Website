'use client';

import { motion } from 'framer-motion';
import { useState, useRef, useEffect, Suspense } from 'react';
import { HiPaperAirplane, HiOutlineMail, HiOutlineGlobeAlt, HiOutlineLocationMarker, HiArrowRight } from 'react-icons/hi';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { Canvas } from '@react-three/fiber';
import { useGLTF, OrbitControls } from '@react-three/drei';

const contactRows = [
    {
        icon: <HiOutlineMail size={16} />,
        text: 'sethsanskar@gmail.com',
        href: 'mailto:sethsanskar@gmail.com',
    },
    {
        icon: <FaGithub size={16} />,
        text: 'github.com/SANSKAR-D',
        href: 'https://github.com/SANSKAR-D',
    },
    {
        icon: <FaLinkedinIn size={16} />,
        text: 'linkedin.com/in/sanskargupta-',
        href: 'https://www.linkedin.com/in/sanskargupta-',
    },
    {
        icon: <HiOutlineLocationMarker size={16} />,
        text: 'Prayagraj, India',
        href: null,
    },
];

function PlanetModel() {
    const { scene } = useGLTF('/stylized_planet.glb', true);
    return (
        <primitive
            object={scene}
            scale={1.8}
            position={[0, 0.3, 0]}
        />
    );
}

function RotatingPlanet() {
    return (
        <Canvas
            camera={{ fov: 45, position: [0, 0, 5] }}
            style={{ width: '100%', height: '100%' }}
            dpr={[1, 1.5]}
            gl={{ antialias: false, powerPreference: 'high-performance' }}
        >
            <ambientLight intensity={0.75} />
            <directionalLight position={[4, 6, 4]} intensity={2.0} color="#d91e26" />
            <pointLight position={[-4, -2, -4]} intensity={0.8} color="#f5f5f5" />
            <Suspense fallback={null}>
                <PlanetModel />
            </Suspense>
            <OrbitControls
                enableZoom={false}
                enablePan={false}
                autoRotate
                autoRotateSpeed={1.6}
            />
        </Canvas>
    );
}

function LazyPlanet() {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    obs.disconnect();
                }
            },
            { rootMargin: '200px' }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <div ref={ref} style={{ width: '100%', height: '100%' }}>
            {visible && <RotatingPlanet />}
        </div>
    );
}

export default function Contact() {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [status, setStatus] = useState('idle');

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('sending');
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });

            if (res.ok) {
                setStatus('sent');
                setForm({ name: '', email: '', message: '' });
                setTimeout(() => setStatus('idle'), 3000);
            } else {
                const data = await res.json().catch(() => ({}));
                alert(data.error || 'Failed to send message. Please ensure environment variables are configured.');
                setStatus('idle');
            }
        } catch (error) {
            console.error('Failed to submit contact form:', error);
            alert('Something went wrong. Please check your network and try again.');
            setStatus('idle');
        }
    };

    return (
        <section className="section contact" id="contact">
            <div className="contact__editorial-grid">
                {/* Left: Heading + Availability */}
                <motion.div
                    className="contact__intro"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.55 }}
                >
                    <h2 className="contact__heading">
                        LET&apos;S WORK
                        <br />
                        TOGETHER
                        <svg className="editorial-star editorial-star--inline" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
                        </svg>
                    </h2>
                    <p className="contact__lead">
                        I&apos;m currently open for internships, AI engineering roles, and collaborations. Let&apos;s build something impactful together.
                    </p>
                    <a href="mailto:sethsanskar@gmail.com" className="contact__availability-btn">
                        <span className="contact__availability-arrow">
                            <HiArrowRight size={14} />
                        </span>
                        <span>AVAILABLE FOR OPPORTUNITIES</span>
                    </a>

                    <div className="contact__rows">
                        {contactRows.map((row) => (
                            <div key={row.text} className="contact__row">
                                <span className="contact__row-icon" aria-hidden="true">{row.icon}</span>
                                {row.href ? (
                                    <a
                                        href={row.href}
                                        target={row.href.startsWith('http') ? '_blank' : undefined}
                                        rel={row.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                                        className="contact__row-link"
                                    >
                                        {row.text}
                                    </a>
                                ) : (
                                    <span className="contact__row-text">{row.text}</span>
                                )}
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Center: Direct Message Form */}
                <motion.div
                    className="contact__left"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.1 }}
                >
                    <form className="contact__form glass-card" onSubmit={handleSubmit}>
                        <div className="contact__field">
                            <label htmlFor="name">Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                placeholder="Your name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="contact__field">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="your@email.com"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="contact__field">
                            <label htmlFor="message">Message</label>
                            <textarea
                                id="message"
                                name="message"
                                rows="4"
                                placeholder="Tell me about your project or role..."
                                value={form.message}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <motion.button
                            type="submit"
                            className="btn btn--primary contact__submit"
                            disabled={status === 'sending'}
                            whileTap={{ scale: 0.97 }}
                        >
                            {status === 'sending' ? (
                                <span className="contact__spinner" />
                            ) : status === 'sent' ? (
                                'Message Sent'
                            ) : (
                                <>
                                    <HiPaperAirplane size={16} />
                                    Send Message
                                </>
                            )}
                        </motion.button>
                    </form>
                </motion.div>

                {/* Right: 3D Planet Showcase */}
                <motion.div
                    className="contact__planet"
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                >
                    <div className="contact__planet-glow" />
                    <LazyPlanet />
                    <p className="contact__planet-label">
                        <HiOutlineGlobeAlt size={14} />
                        <span>INTERACTIVE 3D • DRAG TO ORBIT</span>
                    </p>
                </motion.div>
            </div>
        </section>
    );
}
