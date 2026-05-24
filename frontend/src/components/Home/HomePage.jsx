import React from 'react';
import { motion } from 'framer-motion';
import {
    FaFilePdf, FaUpload, FaFlask, FaRobot, FaSearch,
    FaChartLine, FaShieldAlt, FaGlobeAmericas, FaExchangeAlt, FaIndustry,
} from 'react-icons/fa';

const FEATURES = [
    {
        icon: FaFilePdf,
        title: 'PCN/PDN PDF → Structured Data',
        desc: 'AI reads any manufacturer notice — TI, Microchip, ST, ADI — and extracts dates, affected parts and replacements in seconds.',
    },
    {
        icon: FaExchangeAlt,
        title: 'BOM × PCN Matching',
        desc: 'Cross-reference every PCN against your loaded BOM. Surface only the parts that actually affect your product.',
    },
    {
        icon: FaSearch,
        title: 'EOL & Lifecycle Status',
        desc: 'Real-time Active / NRND / EOL / Obsolete classification per part, from live supplier data.',
    },
    {
        icon: FaChartLine,
        title: 'Time-to-LTB Timeline',
        desc: 'Ranked view of which parts you must buy or redesign — and when.',
    },
    {
        icon: FaShieldAlt,
        title: 'BOM Health Score',
        desc: 'Single score 0–100 capturing portfolio-level obsolescence risk across the entire board.',
    },
    {
        icon: FaGlobeAmericas,
        title: 'Geopolitical Exposure',
        desc: 'Country of origin, tariff rates, export restrictions, and alternative sources.',
    },
];

const HomePage = ({ onNavigate, onTriggerPdnSample, onTriggerBomSample }) => {
    return (
        <div className="relative w-full h-full overflow-y-auto custom-scrollbar bg-[#050B14]">
            {/* Background */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#0ea5e915_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e915_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-60"></div>
                <div className="absolute inset-x-0 top-0 h-[700px] w-full bg-[radial-gradient(ellipse_80%_60%_at_50%_30%,rgba(6,182,212,0.15),transparent)]"></div>
            </div>

            <div className="relative z-10 max-w-5xl mx-auto px-8 py-16">

                {/* Hero */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-12 bg-cyan-500/60"></div>
                        <span className="text-cyan-400 font-mono text-[10px] tracking-[0.3em] uppercase">
                            PCN/PDN Analyzer · BOM Intelligence · Supply Chain
                        </span>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.05] mb-6 text-white">
                        AI reads your supplier{' '}
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                            PCN PDFs
                        </span>
                        {' '}— and tells you which of your parts are affected.
                    </h1>

                    <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-3xl mb-8">
                        A components engineer reads each PCN/PDN manually — dates, affected parts, replacement tables.
                        Twenty to forty minutes per notice. This dashboard does it in seconds, then cross-references
                        against your BOM so you only see what actually matters.
                    </p>

                    {/* Two equal-weight demo CTAs */}
                    <div className="flex flex-wrap gap-4">
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onTriggerPdnSample}
                            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all flex items-center gap-3"
                        >
                            <FaRobot /> Try with real TI PCN
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onTriggerBomSample}
                            className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 font-bold rounded-xl transition-all flex items-center gap-3"
                        >
                            <FaFlask /> Try with sample BOM
                        </motion.button>
                    </div>
                    {/* Upload links — secondary */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 ml-1 text-sm text-slate-500">
                        <button
                            onClick={() => onNavigate('pdn_analyze')}
                            className="hover:text-cyan-300 transition-colors flex items-center gap-2"
                        >
                            <FaUpload className="text-xs" /> Upload your PCN
                        </button>
                        <span className="text-slate-700">·</span>
                        <button
                            onClick={() => onNavigate('ai-obs')}
                            className="hover:text-cyan-300 transition-colors flex items-center gap-2"
                        >
                            <FaUpload className="text-xs" /> Upload your BOM
                        </button>
                    </div>
                </motion.div>

                {/* What it analyzes */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25, duration: 0.6 }}
                    className="mt-20"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-12 bg-slate-700"></div>
                        <span className="text-slate-500 font-mono text-[10px] tracking-[0.3em] uppercase">
                            What it analyzes
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {FEATURES.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.35 + i * 0.05 }}
                                className="p-5 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-cyan-500/40 transition-all"
                            >
                                <f.icon className="text-cyan-400 text-2xl mb-3" />
                                <h3 className="text-white font-bold mb-2">{f.title}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="mt-20 pt-8 border-t border-slate-800 text-slate-500 text-sm"
                >
                    Part of <span className="text-cyan-400 font-semibold">NeuralBoard</span> — AI tooling for hardware engineering.
                    {' · '}Built by{' '}
                    <a
                        href="https://www.linkedin.com/in/vadim-liberman-hw-ai"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:underline"
                    >
                        Vadim Liberman
                    </a>.
                </motion.div>
            </div>
        </div>
    );
};

export default HomePage;
