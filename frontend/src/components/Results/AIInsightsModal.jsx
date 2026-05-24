import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaRobot, FaTimes, FaCheck, FaExclamationTriangle } from 'react-icons/fa';

const AIInsightsModal = ({ isOpen, onClose, item }) => {
    // Mocking finding an alternative
    const [loading, setLoading] = useState(true);
    const [alternatives, setAlternatives] = useState([]);
    const [selectedAlt, setSelectedAlt] = useState(null);

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            // Simulate AI Search Delay
            setTimeout(() => {
                setAlternatives([
                    { mpn: item.mpn + '-NEW', mfr: item.mfr, grade: 'A', desc: 'Direct Replacement', note: 'Pin-compatible, higher Temp.' },
                    { mpn: 'ALT-GEN-55', mfr: 'Generic', grade: 'B', desc: 'Similar Spec', note: 'Different Package (SOIC instead of TO-220)' }
                ]);
                setLoading(false);
            }, 1500);
        }
    }, [isOpen, item]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    onClick={onClose}
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative bg-slate-900 border border-purple-500/30 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden"
                >
                    {/* Header */}
                    <div className="p-6 bg-gradient-to-r from-purple-900/50 to-slate-900 border-b border-white/10 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400">
                                <FaRobot className="text-2xl" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">Antigravity AI Insights</h2>
                                <p className="text-sm text-slate-400">Parsing PDN & Finding Alternatives for <span className="text-white font-mono">{item.mpn}</span></p>
                            </div>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                            <FaTimes />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                                <p className="text-purple-300 animate-pulse">Analyzing Datasheets & Searching Mouser Database...</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Alert Section */}
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                                    <FaExclamationTriangle className="text-red-400 mt-1" />
                                    <div>
                                        <h4 className="text-white font-bold text-sm">Critical Status: {item.status}</h4>
                                        <p className="text-xs text-slate-300 mt-1">
                                            This component has an LTB Date of {item.ltbDate || 'Unknown'}. Immediate action required.
                                        </p>
                                    </div>
                                </div>

                                {/* Alternatives Table */}
                                <div>
                                    <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                                        Recommended Replacements <span className="bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded-full">AI Sourced</span>
                                    </h3>
                                    <table className="w-full text-left text-sm text-slate-300">
                                        <thead className="bg-white/5 text-xs text-slate-400 uppercase">
                                            <tr>
                                                <th className="px-4 py-2">Rank</th>
                                                <th className="px-4 py-2">Part Number</th>
                                                <th className="px-4 py-2">Grade (FFF)</th>
                                                <th className="px-4 py-2">Notes</th>
                                                <th className="px-4 py-2">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {alternatives.map((alt, idx) => {
                                                const isSelected = selectedAlt === idx;
                                                return (
                                                    <tr
                                                        key={idx}
                                                        onClick={() => setSelectedAlt(isSelected ? null : idx)}
                                                        className={`cursor-pointer transition-all border-l-2 ${isSelected
                                                            ? 'bg-purple-900/40 border-purple-500 shadow-inner'
                                                            : 'hover:bg-white/5 border-transparent'
                                                            }`}
                                                    >
                                                        <td className="px-4 py-3">
                                                            <span className="font-bold text-purple-400">#{idx + 1}</span>
                                                        </td>
                                                        <td className="px-4 py-3 font-mono text-white">{alt.mpn}</td>
                                                        <td className="px-4 py-3">
                                                            <span className={`px-2 py-1 rounded text-xs font-bold ${alt.grade === 'A' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                                                }`}>
                                                                Grade {alt.grade}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-xs">{alt.note}</td>
                                                        <td className="px-4 py-3">
                                                            {/* Square Checkbox */}
                                                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isSelected
                                                                ? 'bg-purple-500 border-purple-500 text-white'
                                                                : 'border-slate-500 text-transparent hover:border-purple-400'
                                                                }`}>
                                                                <FaCheck className="text-xs" />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-4 bg-slate-800/50 border-t border-white/5 flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-slate-300 hover:text-white transition-colors">Close</button>
                        <button
                            disabled={selectedAlt === null}
                            className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors ${selectedAlt !== null
                                    ? 'bg-purple-600 hover:bg-purple-500 text-white cursor-pointer'
                                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                }`}
                        >
                            <FaCheck /> Add to BOM
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AIInsightsModal;
