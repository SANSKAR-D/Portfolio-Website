'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect, useCallback } from 'react';
import { SiLeetcode, SiCodeforces } from 'react-icons/si';
import { FaGithub } from 'react-icons/fa';
import { HiRefresh } from 'react-icons/hi';
import ActivityTerrain from '@/components/ActivityTerrain';
import { cachedFetchJson } from '@/lib/clientCache';

/* Animated counter hook */
function useCounter(target, initial = 0, inView, duration = 2000) {
    const [count, setCount] = useState(initial);

    useEffect(() => {
        if (!inView) return;

        let start = count;
        const distance = target - start;
        if (distance === 0) return;

        const step = distance / (duration / 16);
        const id = setInterval(() => {
            start += step;
            if ((step > 0 && start >= target) || (step < 0 && start <= target)) {
                setCount(target);
                clearInterval(id);
            } else {
                setCount(Math.floor(start));
            }
        }, 16);
        return () => clearInterval(id);
    }, [inView, target, duration]);

    return count;
}

const platformConfig = {
    'LeetCode': {
        icon: <SiLeetcode size={20} color="#ffffff" style={{ color: '#ffffff', fill: '#ffffff' }} />,
        handle: '@sanskarguptadsa',
        url: 'https://leetcode.com/u/sanskarguptadsa/',
    },
    'Codeforces': {
        icon: <SiCodeforces size={20} color="#ffffff" style={{ color: '#ffffff', fill: '#ffffff' }} />,
        handle: '@Sanskar__g',
        url: 'https://codeforces.com/profile/Sanskar__g',
    },
    'AtCoder': {
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 3L4 21h3.5l1.6-4h5.8l1.6 4H20L12 3zm-1.9 10.5L12 8.8l1.9 4.7h-3.8z" fill="#ffffff" />
            </svg>
        ),
        handle: '@sanskar__g',
        url: 'https://atcoder.jp/users/sanskar__g',
    }
};

const initialProfileStats = [
    {
        platform: 'LeetCode',
        stats: [
            { id: 'lc-solved', label: 'Problems Solved', value: 0 },
            { id: 'lc-rating', label: 'Contest Rating', value: 0 },
            { id: 'lc-contests', label: 'Contests', value: 0 },
        ]
    },
    {
        platform: 'Codeforces',
        stats: [
            { id: 'cf-rating', label: 'Rating', value: 0 },
            { id: 'cf-max', label: 'Max Rating', value: 0 },
            { id: 'cf-contests', label: 'Contests', value: 0 },
        ]
    },
    {
        platform: 'AtCoder',
        stats: [
            { id: 'ac-rating', label: 'Rating', value: 0 },
            { id: 'ac-max', label: 'Max Rating', value: 0 },
            { id: 'ac-contests', label: 'Contests', value: 0 },
        ]
    },
];

function StatCard({ stat, inView }) {
    const count = useCounter(stat.value, 0, inView);
    return (
        <div className="profiles__stat">
            <span className="profiles__stat-value">{count.toLocaleString()}</span>
            <span className="profiles__stat-label">{stat.label}</span>
        </div>
    );
}

/* GitHub-style 3D contribution terrain (real data) */
function ContributionGraph() {
    const [counts, setCounts] = useState([]);
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        cachedFetchJson('https://github-contributions-api.jogruber.de/v4/SANSKAR-D?y=last')
            .then((json) => {
                const contributions = json?.contributions || [];
                const recent = contributions.slice(-182);
                setCounts(recent.map((c) => c.count || 0));
                const last = recent.at(-1);
                if (last?.date) setEndDate(last.date);
            })
            .catch(() => {
                setCounts([]);
            });
    }, []);

    return (
        <ActivityTerrain
            data={counts}
            endDate={endDate || undefined}
            title="GitHub Activity"
            handle="@SANSKAR-D"
            url="https://github.com/SANSKAR-D"
            icon={<FaGithub size={20} color="#ffffff" />}
        />
    );
}

export default function CodingProfiles() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-100px' });
    const [stats, setStats] = useState(initialProfileStats);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const [hasLoaded, setHasLoaded] = useState(false);

    const fetchStats = useCallback(async (force = false) => {
        setIsRefreshing(true);
        try {
            const [lcData, cfData, acData] = await Promise.all([
                cachedFetchJson('/api/profiles?platform=leetcode&handle=sanskarguptadsa', { force }),
                cachedFetchJson('/api/profiles?platform=codeforces&handle=Sanskar__g', { force }),
                cachedFetchJson('/api/profiles?platform=atcoder&handle=sanskar__g', { force }),
            ]);

            const newStats = [
                {
                    ...initialProfileStats[0],
                    stats: [
                        { id: 'lc-solved', label: 'Problems Solved', value: lcData?.solved || 0 },
                        { id: 'lc-rating', label: 'Contest Rating', value: lcData?.rating || 0 },
                        { id: 'lc-contests', label: 'Contests', value: lcData?.contests || 0 },
                    ]
                },
                {
                    ...initialProfileStats[1],
                    stats: [
                        { id: 'cf-rating', label: 'Rating', value: cfData?.rating || 0 },
                        { id: 'cf-max', label: 'Max Rating', value: cfData?.maxRating || 0 },
                        { id: 'cf-contests', label: 'Contests', value: cfData?.contests || 0 },
                    ]
                },
                {
                    ...initialProfileStats[2],
                    stats: [
                        { id: 'ac-rating', label: 'Rating', value: acData?.rating || 0 },
                        { id: 'ac-max', label: 'Max Rating', value: acData?.maxRating || 0 },
                        { id: 'ac-contests', label: 'Contests', value: acData?.contests || 0 },
                    ]
                }
            ];

            setStats(newStats);
            localStorage.setItem('codingProfileStats', JSON.stringify(newStats));
            setCooldown(15 * 60);
            localStorage.setItem('codingProfileCooldown', Date.now().toString());
        } catch (error) {
            console.error('Failed to fetch coding profile stats:', error);
        } finally {
            setIsRefreshing(false);
        }
    }, []);

    // Initialize from local storage, then auto-fetch if no real data cached
    useEffect(() => {
        const savedStats = localStorage.getItem('codingProfileStats');
        const parsedStats = savedStats ? JSON.parse(savedStats) : null;
        const hasAtCoder = parsedStats?.some(p => p.platform === 'AtCoder' && p.stats.some(s => s.id === 'ac-max'));

        if (parsedStats && hasAtCoder) {
            setStats(parsedStats);
        }

        const savedCooldown = localStorage.getItem('codingProfileCooldown');
        let remaining = 0;
        if (savedCooldown) {
            const timePassed = Math.floor((Date.now() - parseInt(savedCooldown, 10)) / 1000);
            remaining = 15 * 60 - timePassed;
            if (remaining > 0) {
                setCooldown(remaining);
            }
        }

        setHasLoaded(true);

        // Auto-fetch on load if no cached data exists (or if AtCoder wasn't cached yet)
        const hasData = parsedStats && hasAtCoder && parsedStats.some(p => p.stats.some(s => s.value > 0));
        if (!hasData) {
            fetchStats();
        }
    }, [fetchStats]);

    // Countdown timer for cooldown
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    const handleRefresh = () => {
        if (cooldown > 0 || isRefreshing) return;
        fetchStats(true);
    };

    // Format cooldown seconds to MM:SS
    const formatCooldown = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    return (
        <section className="section profiles" id="profiles" ref={ref}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6 }}
                className="profiles__header-container"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}
            >
                <div>
                    <h2 className="section__heading">Coding Profiles</h2>
                    <p className="section__subheading" style={{ marginBottom: '1rem' }}>
                        Competitive programming stats and contribution activity.
                    </p>
                </div>

                <button
                    onClick={handleRefresh}
                    disabled={cooldown > 0 || isRefreshing}
                    className={`btn profiles__refresh-btn ${cooldown > 0 ? 'btn--secondary' : 'btn--primary'}`}
                    style={{ opacity: cooldown > 0 ? 0.6 : 1, cursor: cooldown > 0 ? 'not-allowed' : 'pointer' }}
                >
                    <HiRefresh size={14} className={isRefreshing ? 'spin' : ''} />
                    {isRefreshing ? 'Refreshing...' : cooldown > 0 ? `Refresh in ${formatCooldown(cooldown)}` : 'Sync Live Data'}
                </button>
            </motion.div>

            <div className="profiles__cards" style={{ marginTop: '2rem' }}>
                {stats.map((profile, i) => {
                    const meta = platformConfig[profile.platform];
                    return (
                        <motion.div
                            key={profile.platform}
                            className="profiles__card glass-card"
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1, duration: 0.45 }}
                        >
                            <div className="profiles__card-header">
                                <div className="profiles__card-identity">
                                    <span className="profiles__card-icon">{meta.icon}</span>
                                    <div className="profiles__card-titles">
                                        <h3>{profile.platform}</h3>
                                        <span className="profiles__card-handle">{meta.handle}</span>
                                    </div>
                                </div>
                                <a
                                    href={meta.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="profiles__card-link"
                                    aria-label={`Open ${profile.platform} profile`}
                                >
                                    ↗
                                </a>
                            </div>
                            <div className="profiles__stats">
                                {profile.stats.map((stat) => (
                                    <StatCard
                                        key={stat.id || stat.label}
                                        stat={hasLoaded ? stat : { ...stat, value: 0 }}
                                        inView={inView}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.5 }}
            >
                <ContributionGraph />
            </motion.div>
        </section>
    );
}
