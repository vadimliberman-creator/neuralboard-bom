import React, { useState } from 'react';
import axios from 'axios';
import { FaGlobe, FaSearch, FaShieldAlt, FaShip, FaMap, FaExclamationTriangle, FaGlobeAmericas, FaCheckCircle, FaTimesCircle, FaArrowRight } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE } from '../../config';

const RISK_COLORS = {
    LOW:      { text: 'text-green-400',  border: 'border-green-500/40',  bg: 'bg-green-500/10',  bar: 'bg-green-500' },
    MODERATE: { text: 'text-yellow-400', border: 'border-yellow-500/40', bg: 'bg-yellow-500/10', bar: 'bg-yellow-500' },
    HIGH:     { text: 'text-orange-500', border: 'border-orange-500/40', bg: 'bg-orange-500/10', bar: 'bg-orange-500' },
    CRITICAL: { text: 'text-red-500',    border: 'border-red-500/40',    bg: 'bg-red-500/10',    bar: 'bg-red-500'   },
};

const RESTRICTION_ICONS = {
    'None': <FaCheckCircle className="text-green-400" />,
    'EAR99': <FaExclamationTriangle className="text-yellow-400" />,
    'ITAR': <FaExclamationTriangle className="text-orange-500" />,
    'CCL': <FaExclamationTriangle className="text-orange-500" />,
    'ENTITY_LIST': <FaTimesCircle className="text-red-500" />,
};

const GeopoliticalStatus = () => {
    const [query, setQuery] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        setLoading(true);
        setResult(null);
        setError('');

        try {
            const resp = await axios.post(
                `${API_BASE}/mouser/geopolitical/analyze`,
                { query: query.trim() }
            );
            setResult(resp.data);
        } catch (err) {
            console.error(err);
            setError('Analysis failed. Check backend connection.');
        } finally {
            setLoading(false);
        }
    };

    const colors = result ? (RISK_COLORS[result.risk_level] || RISK_COLORS.LOW) : null;

    return (
        <div className="w-full h-full flex flex-col bg-slate-900 overflow-y-auto custom-scrollbar relative">
            {/* Dot-grid background */}
            <div className="absolute inset-0 z-0 opacity-10 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(circle at center, #06b6d4 1px, transparent 1px)', backgroundSize: '36px 36px' }} />

            <div className="relative z-10 w-full flex flex-col pt-8 items-center px-4 pb-8">

                {/* Header */}
                <div className="w-full max-w-3xl flex items-center mb-6">
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                        <FaGlobe className="text-cyan-400" /> Geopolitical Risk Analysis
                    </h2>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="w-full max-w-3xl relative group z-20 mb-2">
                    <div className="absolute inset-0 bg-cyan-500/15 blur-xl rounded-2xl group-hover:bg-cyan-500/25 transition-all" />
                    <div className="relative flex items-center bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Enter manufacturer or part number (e.g. Texas Instruments, TSMC, LM358)"
                            className="flex-1 bg-transparent text-white text-lg placeholder-slate-500 focus:outline-none px-4"
                        />
                        <button type="submit" disabled={loading}
                            className="p-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl transition-all disabled:opacity-50">
                            {loading
                                ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                : <FaSearch />}
                        </button>
                    </div>
                    {error && (
                        <div className="mt-2 text-red-400 text-sm flex items-center gap-2 px-2">
                            <FaExclamationTriangle /> {error}
                        </div>
                    )}
                </form>

                <p className="text-xs text-slate-500 mb-6 w-full max-w-3xl px-2">
                    Powered by Claude AI — real-time geopolitical risk assessment based on trade policy, tariffs, export controls, and supply chain intelligence.
                </p>

                {/* Result */}
                <AnimatePresence>
                    {result && colors && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="w-full max-w-3xl flex flex-col gap-4"
                        >
                            {/* Top header card */}
                            <div className={`bg-black/50 backdrop-blur-md border ${colors.border} p-6 rounded-2xl shadow-2xl`}>
                                <div className="flex justify-between items-start flex-wrap gap-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-white">{result.manufacturer}</h3>
                                        <p className="text-cyan-400 mt-1 flex items-center gap-2">
                                            <FaMap className="text-xs" />
                                            HQ / Primary Fab: <span className="font-bold">{result.country_of_origin}</span>
                                        </p>
                                        {result.fab_countries?.length > 0 && (
                                            <p className="text-slate-400 text-sm mt-1">
                                                Fab countries: {result.fab_countries.join(' · ')}
                                            </p>
                                        )}
                                    </div>
                                    <div className={`flex flex-col items-center px-5 py-3 rounded-xl border ${colors.border} ${colors.bg}`}>
                                        <span className="text-xs text-slate-400 uppercase tracking-widest mb-1">Risk Level</span>
                                        <span className={`text-2xl font-black ${colors.text}`}>{result.risk_level}</span>
                                        <span className="text-xs text-slate-400 mt-1">Score: {result.risk_score}/100</span>
                                    </div>
                                </div>

                                {/* Risk Score Bar */}
                                <div className="mt-4">
                                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${result.risk_score}%` }}
                                            transition={{ duration: 0.8, ease: 'easeOut' }}
                                            className={`h-full rounded-full ${colors.bar}`}
                                        />
                                    </div>
                                    <div className="flex justify-between text-xs text-slate-600 mt-1">
                                        <span>0 — LOW</span><span>25 — MODERATE</span><span>50 — HIGH</span><span>75 — CRITICAL — 100</span>
                                    </div>
                                </div>
                            </div>

                            {/* Details grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-black/40 backdrop-blur-md border border-white/5 p-4 rounded-xl">
                                    <div className="text-xs text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <FaExclamationTriangle className="text-yellow-400" /> US Tariff Rate
                                    </div>
                                    <div className="text-xl font-bold text-white">{result.tariff_rate_usa}</div>
                                </div>
                                <div className="bg-black/40 backdrop-blur-md border border-white/5 p-4 rounded-xl">
                                    <div className="text-xs text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <FaShieldAlt className="text-cyan-400" /> Export Restrictions
                                    </div>
                                    <div className="text-xl font-bold text-white flex items-center gap-2">
                                        {RESTRICTION_ICONS[result.export_restrictions] || <FaExclamationTriangle className="text-slate-400" />}
                                        {result.export_restrictions}
                                    </div>
                                </div>
                                <div className="bg-black/40 backdrop-blur-md border border-white/5 p-4 rounded-xl col-span-2">
                                    <div className="text-xs text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <FaShip className="text-blue-400" /> Supply Chain Risk
                                    </div>
                                    <div className="text-slate-200 text-sm">{result.supply_chain_risk}</div>
                                </div>
                            </div>

                            {/* Geopolitical Notes */}
                            <div className="bg-black/40 backdrop-blur-md border border-cyan-500/20 p-5 rounded-xl">
                                <div className="text-xs text-cyan-400 uppercase tracking-widest mb-3 font-bold">Geopolitical Analysis</div>
                                <p className="text-slate-300 text-sm leading-relaxed">{result.geopolitical_notes}</p>
                            </div>

                            {/* Risk Factors + Alternative Sources */}
                            <div className="grid grid-cols-2 gap-4">
                                {result.risk_factors?.length > 0 && (
                                    <div className="bg-black/40 backdrop-blur-md border border-white/5 p-4 rounded-xl">
                                        <div className="text-xs text-slate-400 uppercase tracking-widest mb-3 font-bold">Risk Factors</div>
                                        <ul className="space-y-2">
                                            {result.risk_factors.map((f, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                                    <span className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${colors.bar}`} />
                                                    {f}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {result.alternative_sources?.length > 0 && (
                                    <div className="bg-black/40 backdrop-blur-md border border-white/5 p-4 rounded-xl">
                                        <div className="text-xs text-slate-400 uppercase tracking-widest mb-3 font-bold">Alternative Sources</div>
                                        <ul className="space-y-2">
                                            {result.alternative_sources.map((s, i) => (
                                                <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                                                    <FaCheckCircle className="text-green-400 text-xs flex-shrink-0" /> {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default GeopoliticalStatus;
