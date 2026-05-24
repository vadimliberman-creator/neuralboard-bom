import React, { useState } from 'react';
import axios from 'axios';
import { FaSearch, FaBarcode, FaExclamationTriangle, FaRobot, FaBoxOpen, FaDollarSign, FaFileAlt } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import NerveModelScene from '../3D/ComponentView/NerveModelScene';
import StatusBadge from '../Visuals/StatusBadge';
import { API_BASE } from '../../config';

const ComponentStatusSearch = () => {
    const [sku, setSku] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!sku.trim()) return;

        setLoading(true);
        setResult(null);
        setError('');

        try {
            // Live Mouser API Call
            const backendUrl = `${API_BASE}/mouser/search`;
            const response = await axios.post(backendUrl, {
                part_number: sku
            });

            const data = response.data;
            const parts = data.SearchResults?.Parts || [];

            if (parts.length > 0) {
                // EXACT MATCH LOGIC
                const normalizedSku = sku.trim().toLowerCase();

                // 1. Try to find exact match ignoring case
                const exactMatch = parts.find(p =>
                    p.ManufacturerPartNumber &&
                    p.ManufacturerPartNumber.toLowerCase() === normalizedSku
                );

                // 2. Fallback to first result if no exact match
                const part = exactMatch || parts[0];
                const isExact = !!exactMatch;

                // Map Mouser Lifecycle to our Status System
                const rawStatus = part.LifecycleStatus || "Unknown";
                let mappedStatus = "ACTIVE"; // Default

                if (rawStatus.toLowerCase().includes('obsolete')) mappedStatus = "OBSOLETE";
                else if (rawStatus.toLowerCase().includes('not recommended')) mappedStatus = "NRND";
                else if (rawStatus.toLowerCase().includes('end of life')) mappedStatus = "EOL";
                else if (rawStatus.toLowerCase().includes('unconfirmed')) mappedStatus = "NRND";
                else mappedStatus = "ACTIVE";

                const priceBreaks = part.PriceBreaks || [];
                const unitPrice = priceBreaks.length > 0 ? priceBreaks[priceBreaks.length - 1]?.Price : null;
                const availNum = parseInt(String(part.Availability || '0').replace(/[^0-9]/g, '')) || 0;

                setResult({
                    sku: part.ManufacturerPartNumber,
                    desc: part.Description,
                    mfr: part.Manufacturer,
                    status: mappedStatus,
                    rawStatus: rawStatus,
                    link: part.ProductDetailUrl,
                    datasheet: part.DataSheetUrl,
                    availability: availNum,
                    unitPrice: unitPrice,
                    isExact: isExact,
                    searchedSku: sku,
                    ai_analysis: part.AI_Risk_Assessment
                });
            } else {
                setError('Component not found in Mouser Global Database.');
            }

        } catch (err) {
            console.error("Search Error", err);
            setError('Connection failed. Please check backend.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full h-full flex flex-col relative overflow-hidden">
            {/* Background 4D Model - Always present but changes state */}
            <div className="absolute inset-0 z-0">
                <NerveModelScene status={result?.status || "ACTIVE"} />
            </div>

            {/* Overlay UI */}
            <div className="relative z-10 w-full h-full flex flex-col pointer-events-none">

                {/* Search Bar - Centered initially, moves to top on result */}
                <div className={`flex-1 flex flex-col items-center transition-all duration-700 ${result ? 'justify-start pt-8' : 'justify-center'}`}>
                    <div className="pointer-events-auto w-full max-w-2xl px-4">
                        <form onSubmit={handleSearch} className="relative group">
                            <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-2xl group-hover:bg-cyan-500/30 transition-all" />
                            <div className="relative flex items-center bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
                                <div className="p-4 text-cyan-400 text-xl">
                                    <FaBarcode />
                                </div>
                                <input
                                    type="text"
                                    value={sku}
                                    onChange={(e) => setSku(e.target.value)}
                                    placeholder="Enter Part Number"
                                    className="flex-1 bg-transparent text-white text-lg placeholder-slate-500 focus:outline-none px-4"
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="p-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl transition-all disabled:opacity-50"
                                >
                                    {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FaSearch />}
                                </button>
                            </div>
                            {error && (
                                <div className="absolute -bottom-8 left-0 text-red-500 text-sm flex items-center gap-2 bg-black/50 px-2 py-1 rounded">
                                    <FaExclamationTriangle /> {error}
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Result Card */}
                    <AnimatePresence>
                        {result && (
                            <motion.div
                                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="mt-8 pointer-events-auto bg-black/40 backdrop-blur-md border border-white/10 p-6 rounded-2xl max-w-xl w-full text-center shadow-2xl"
                            >
                                <div className="flex flex-col items-center gap-2 mb-2">
                                    <h2 className="text-3xl font-bold text-white tracking-wider">{result.sku}</h2>

                                    {/* Exact Match Indicator */}
                                    {result.isExact ? (
                                        <div className="flex items-center gap-1 text-green-400 text-xs font-bold uppercase tracking-widest bg-green-400/10 px-2 py-1 rounded-full border border-green-400/20">
                                            <span>✓ Exact Match</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold uppercase tracking-widest bg-yellow-400/10 px-2 py-1 rounded-full border border-yellow-400/20">
                                            <span>⚠️ Closest Match</span>
                                        </div>
                                    )}
                                </div>

                                <p className="text-cyan-400 mb-4">{result.mfr}</p>
                                <p className="text-slate-300 text-sm mb-6">{result.desc}</p>

                                <div className="flex justify-center items-center gap-4 border-t border-b border-white/10 py-6 mb-4">
                                    <div className="text-right">
                                        <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">Normalized Status</div>
                                        <div className="scale-110"><StatusBadge status={result.status} /></div>
                                    </div>
                                    <div className="w-px h-12 bg-white/10 mx-4"></div>
                                    <div className="text-left">
                                        <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">Mouser Lifecycle</div>
                                        <div className="text-white font-mono font-bold tracking-tight">{result.rawStatus}</div>
                                    </div>
                                </div>

                                {/* Claude 4.6 AI Analysis Box */}
                                {result.ai_analysis && (
                                    <div className="mb-6 p-4 bg-cyan-950/30 border border-cyan-500/30 rounded-xl text-left relative overflow-hidden group">
                                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-cyan-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                                        <h3 className="flex items-center gap-2 text-cyan-400 font-bold mb-2 uppercase tracking-widest text-xs">
                                            <FaRobot className="text-sm" /> Supply Chain Intelligence (Claude 4.6)
                                        </h3>
                                        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                                            {result.ai_analysis}
                                        </p>
                                    </div>
                                )}

                                {/* Stock / Price / Datasheet row */}
                                <div className="grid grid-cols-3 gap-3 mb-4">
                                    <div className="bg-white/5 rounded-xl p-3 border border-white/5 flex flex-col items-center gap-1">
                                        <FaBoxOpen className={result.availability > 0 ? 'text-green-400' : 'text-red-400'} />
                                        <span className="text-xs text-slate-400 uppercase tracking-widest">Stock</span>
                                        <span className={`text-sm font-bold font-mono ${result.availability > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {result.availability.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-3 border border-white/5 flex flex-col items-center gap-1">
                                        <FaDollarSign className="text-cyan-400" />
                                        <span className="text-xs text-slate-400 uppercase tracking-widest">Unit Price</span>
                                        <span className="text-sm font-bold font-mono text-cyan-400">{result.unitPrice || 'N/A'}</span>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-3 border border-white/5 flex flex-col items-center gap-1">
                                        <FaFileAlt className="text-slate-400" />
                                        <span className="text-xs text-slate-400 uppercase tracking-widest">Datasheet</span>
                                        {result.datasheet ? (
                                            <a href={result.datasheet} target="_blank" rel="noreferrer" className="text-sm font-bold text-cyan-400 hover:text-cyan-300">PDF ↗</a>
                                        ) : <span className="text-sm text-slate-600">N/A</span>}
                                    </div>
                                </div>

                                <a
                                    href={result.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block w-full py-3 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 text-sm transition-colors"
                                >
                                    View on Mouser.com
                                </a>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default ComponentStatusSearch;
