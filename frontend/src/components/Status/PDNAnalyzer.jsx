import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaFilePdf, FaUpload, FaRobot, FaFlask, FaCalendarAlt,
    FaSearchDollar, FaMicrochip, FaExchangeAlt, FaCheckCircle,
    FaExclamationTriangle,
} from 'react-icons/fa';
import { API_BASE } from '../../config';

/**
 * AI PDN/PCN Analyzer — the AI core of the dashboard.
 *
 * Drops a PCN/PDN PDF (or one click on the bundled TI sample), runs it through
 * pdfplumber + Claude on the backend, and renders the structured result:
 * issue / LTB / EOL dates and the affected-parts → replacement table.
 *
 * After a result is shown, the user can cross-reference against the currently
 * loaded BOM in the AI OBS System to see which of *their* parts the PCN actually
 * affects — turning a generic supplier notice into personalized intelligence.
 */
const PDNAnalyzer = ({ autoLoadSample = false, onAutoLoadConsumed = () => { } }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingLabel, setLoadingLabel] = useState('');
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // BOM matching state
    const [match, setMatch] = useState(null); // { bomName, affectedMatches, totalBomItems } | null
    const [matchLoading, setMatchLoading] = useState(false);
    const [matchError, setMatchError] = useState('');

    const autoTriggeredRef = useRef(false);

    const runSample = async () => {
        setLoading(true);
        setLoadingLabel('Running Claude on bundled Texas Instruments PCN…');
        setError('');
        setResult(null);
        setMatch(null);
        try {
            const resp = await axios.post(`${API_BASE}/api/pdn/analyze/sample`);
            setResult(resp.data);
        } catch (err) {
            console.error('Sample PCN analysis failed', err);
            setError(err.response?.data?.detail || 'Sample analysis failed.');
        } finally {
            setLoading(false);
        }
    };

    // Auto-load the sample on first mount when HomePage's CTA brought us here.
    useEffect(() => {
        if (autoLoadSample && !autoTriggeredRef.current) {
            autoTriggeredRef.current = true;
            runSample();
            onAutoLoadConsumed();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoLoadSample]);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected && selected.type === 'application/pdf') {
            setFile(selected);
            setError('');
        } else {
            setError('Please upload a valid PDF document.');
            setFile(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setLoading(true);
        setLoadingLabel('Extracting text and running Claude on your PCN…');
        setError('');
        setResult(null);
        setMatch(null);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const resp = await axios.post(`${API_BASE}/api/pdn/analyze`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResult(resp.data);
        } catch (err) {
            console.error('Upload error', err);
            setError(err.response?.data?.detail || 'Failed to analyze PDF.');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckBom = async () => {
        if (!result || !Array.isArray(result.affected_parts)) return;
        setMatchLoading(true);
        setMatchError('');
        setMatch(null);
        try {
            const listResp = await axios.get(`${API_BASE}/engineering/bom/list`);
            const boms = listResp.data || [];
            if (boms.length === 0) {
                setMatchError('No BOM loaded. Go to AI OBS System → Upload to load a demo or your own BOM first.');
                return;
            }
            const targetBom = boms[0];
            const bomResp = await axios.get(`${API_BASE}/engineering/bom/${targetBom.id}`);
            const items = bomResp.data.items || [];

            // Normalize part numbers for matching: uppercase, strip whitespace + suffix wildcards.
            const norm = (s) => (s || '').toUpperCase().trim();
            const affectedSet = new Set(
                (result.affected_parts || []).map((p) => norm(p.original_part))
                    .filter(Boolean)
            );

            const matches = items
                .filter((it) => {
                    const mpn = norm(it.mpn);
                    // Match if any affected part appears as substring of BOM mpn, or vice-versa.
                    return [...affectedSet].some((ap) => ap && (mpn.includes(ap) || ap.includes(mpn)));
                })
                .map((it) => ({
                    mpn: it.mpn,
                    mfr: it.mfr,
                    status: it.status,
                    riskScore: it.riskScore,
                }));

            setMatch({
                bomName: bomResp.data.name || targetBom.name,
                totalBomItems: items.length,
                affectedMatches: matches,
            });
        } catch (err) {
            console.error('BOM match failed', err);
            setMatchError(err.response?.data?.detail || 'Failed to load BOM for matching.');
        } finally {
            setMatchLoading(false);
        }
    };

    return (
        <div className="h-full flex flex-col p-6 overflow-y-auto custom-scrollbar relative">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 tracking-tight flex items-center gap-3">
                    <FaFilePdf className="text-blue-500" />
                    PCN / PDN Analyzer
                </h1>
                <p className="text-slate-400 font-mono mt-2 flex items-center gap-2 text-sm">
                    <FaRobot className="text-cyan-400" />
                    Anthropic Claude · pdfplumber · structured extraction from any manufacturer notice
                </p>
            </div>

            {/* Action zone — two paths: sample (one click) or upload */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* Sample */}
                <div className="bg-gradient-to-br from-cyan-950/40 to-blue-950/20 border border-cyan-500/30 rounded-xl p-6 flex flex-col">
                    <div className="flex items-center gap-3 mb-3">
                        <FaFlask className="text-cyan-400 text-xl" />
                        <h3 className="text-white font-bold">One-click demo</h3>
                    </div>
                    <p className="text-sm text-slate-400 mb-5 flex-1">
                        Run the analyzer on a real Texas Instruments PCN (#20191218000) bundled with the dashboard.
                        Takes ~10 seconds.
                    </p>
                    <button
                        onClick={runSample}
                        disabled={loading}
                        className={`py-3 px-6 rounded-lg font-bold text-sm tracking-wide transition-all
                            ${loading
                                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40'
                            }`}
                    >
                        {loading ? 'ANALYZING…' : '▶ TRY SAMPLE TI PCN'}
                    </button>
                </div>

                {/* Upload your own */}
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 flex flex-col">
                    <div className="flex items-center gap-3 mb-3">
                        <FaUpload className="text-slate-400 text-xl" />
                        <h3 className="text-white font-bold">Upload your PCN</h3>
                    </div>
                    <p className="text-sm text-slate-400 mb-4">
                        Any manufacturer, any format — PCN, PDN, EOL notice, last-time-buy letter.
                    </p>
                    <div className="flex items-center gap-3 mb-3">
                        <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 py-2 px-4 rounded-md border border-slate-600 transition text-sm text-white">
                            Choose PDF
                            <input
                                type="file"
                                accept="application/pdf"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </label>
                        {file && (
                            <span className="text-cyan-400 font-mono text-xs truncate max-w-[200px]">
                                {file.name}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={handleUpload}
                        disabled={!file || loading}
                        className={`py-3 px-6 rounded-lg font-bold text-sm tracking-wide transition-colors mt-auto
                            ${!file || loading
                                ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700'
                                : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                            }`}
                    >
                        {loading ? 'ANALYZING…' : 'EXTRACT DATA'}
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-sm flex items-center gap-2">
                    <FaExclamationTriangle /> {error}
                </div>
            )}

            {/* Loading indicator */}
            {loading && (
                <div className="flex flex-col items-center py-10">
                    <div className="relative w-16 h-16">
                        <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-cyan-400 animate-spin"></div>
                        <FaRobot className="absolute inset-0 m-auto text-cyan-400 animate-pulse" size={20} />
                    </div>
                    <p className="text-cyan-400 font-mono mt-4 animate-pulse text-sm">
                        {loadingLabel || 'Running analysis…'}
                    </p>
                </div>
            )}

            {/* Results */}
            <AnimatePresence>
                {result && !loading && (
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                    >
                        {/* Header card */}
                        <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
                            <div className="p-6 border-b border-slate-800 bg-slate-800/50">
                                <h2 className="text-xl font-bold text-white mb-1">{result.title || 'PCN/PDN'}</h2>
                                <div className="flex items-center gap-3 flex-wrap text-sm">
                                    {result.pdn_number && (
                                        <span className="text-cyan-400 font-mono">
                                            Ref: {result.pdn_number}
                                        </span>
                                    )}
                                    {result._source && (
                                        <span className="text-slate-500 text-xs">
                                            · {result._source}
                                        </span>
                                    )}
                                </div>
                                {result.summary && (
                                    <p className="text-slate-300 text-sm mt-3 leading-relaxed">{result.summary}</p>
                                )}
                            </div>

                            {/* Dates row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                                <div className="p-6">
                                    <span className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
                                        <FaCalendarAlt /> Issue Date
                                    </span>
                                    <span className="text-lg text-white font-mono">{result.pdn_date || '—'}</span>
                                </div>
                                <div className="p-6">
                                    <span className="text-xs text-orange-500/80 uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
                                        <FaSearchDollar /> Last Time Buy (LTB)
                                    </span>
                                    <span className="text-lg text-orange-400 font-mono">{result.ltb_date || '—'}</span>
                                </div>
                                <div className="p-6">
                                    <span className="text-xs text-red-500/80 uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
                                        <FaSearchDollar /> Last Delivery (LTD)
                                    </span>
                                    <span className="text-lg text-red-400 font-mono">{result.ltd_date || '—'}</span>
                                </div>
                            </div>

                            {/* Affected parts table */}
                            <div className="p-6 bg-gradient-to-r from-blue-900/20 to-transparent">
                                <div className="text-xs text-blue-400 uppercase tracking-widest font-bold mb-4 flex items-center gap-2">
                                    <FaMicrochip /> Affected Parts &amp; Replacements
                                    <span className="text-slate-500">
                                        ({(result.affected_parts || []).length})
                                    </span>
                                </div>

                                <div className="mb-4">
                                    <input
                                        type="text"
                                        placeholder="Filter by part number…"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-700 text-cyan-400 p-3 rounded-md focus:outline-none focus:border-cyan-400 font-mono text-sm"
                                    />
                                </div>

                                <div className="overflow-x-auto rounded-md border border-slate-700 bg-slate-950/50">
                                    <table className="w-full text-left text-sm text-slate-300">
                                        <thead className="bg-slate-900 text-slate-400 text-xs uppercase font-bold">
                                            <tr>
                                                <th className="px-4 py-3 border-b border-slate-700">Original Part</th>
                                                <th className="px-4 py-3 border-b border-slate-700 border-l">Replacement</th>
                                                <th className="px-4 py-3 border-b border-slate-700 border-l">Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800 font-mono">
                                            {(() => {
                                                const all = result.affected_parts || [];
                                                const filtered = searchTerm
                                                    ? all.filter((p) => (p.original_part || '').toLowerCase().includes(searchTerm.toLowerCase()))
                                                    : all;
                                                if (filtered.length === 0) {
                                                    return (
                                                        <tr>
                                                            <td colSpan="3" className="px-4 py-8 text-center text-slate-500 italic">
                                                                {all.length === 0 ? 'No affected parts extracted.' : `No matches for "${searchTerm}"`}
                                                            </td>
                                                        </tr>
                                                    );
                                                }
                                                return filtered.map((part, idx) => (
                                                    <tr key={idx} className="hover:bg-slate-800/50 transition">
                                                        <td className="px-4 py-3">{part.original_part || '—'}</td>
                                                        <td className="px-4 py-3 border-l border-slate-800 text-orange-400">
                                                            {part.replacement_part || <span className="text-slate-600">—</span>}
                                                        </td>
                                                        <td className="px-4 py-3 border-l border-slate-800 text-slate-400 text-xs">
                                                            {part.notes || ''}
                                                        </td>
                                                    </tr>
                                                ));
                                            })()}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* BOM matching */}
                        <div className="bg-slate-900 border border-slate-700 rounded-lg p-6">
                            <div className="flex items-center justify-between gap-4 flex-wrap">
                                <div>
                                    <h3 className="text-white font-bold flex items-center gap-2">
                                        <FaExchangeAlt className="text-cyan-400" />
                                        Check against your BOM
                                    </h3>
                                    <p className="text-slate-400 text-sm mt-1">
                                        Cross-reference this PCN's affected parts with your loaded BOM.
                                    </p>
                                </div>
                                <button
                                    onClick={handleCheckBom}
                                    disabled={matchLoading}
                                    className={`px-5 py-2.5 rounded-lg font-bold text-sm transition-all
                                        ${matchLoading
                                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                            : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                                        }`}
                                >
                                    {matchLoading ? 'Matching…' : 'Run Match'}
                                </button>
                            </div>

                            {matchError && (
                                <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded text-orange-300 text-sm">
                                    {matchError}
                                </div>
                            )}

                            {match && (
                                <div className="mt-5">
                                    <div className="text-xs text-slate-500 mb-3">
                                        BOM: <span className="text-cyan-400 font-mono">{match.bomName}</span>
                                        {' · '}{match.totalBomItems} parts checked
                                    </div>

                                    {match.affectedMatches.length === 0 ? (
                                        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-3">
                                            <FaCheckCircle className="text-green-400 text-xl flex-shrink-0 mt-0.5" />
                                            <div>
                                                <div className="text-green-400 font-bold">No exposure</div>
                                                <div className="text-slate-300 text-sm">
                                                    None of the {match.totalBomItems} parts in your BOM appear in this PCN.
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                                            <div className="flex items-start gap-3 mb-3">
                                                <FaExclamationTriangle className="text-red-400 text-xl flex-shrink-0 mt-0.5" />
                                                <div>
                                                    <div className="text-red-400 font-bold">
                                                        {match.affectedMatches.length} part{match.affectedMatches.length === 1 ? '' : 's'} in your BOM affected
                                                    </div>
                                                    <div className="text-slate-300 text-sm">Review and plan replacements before LTB.</div>
                                                </div>
                                            </div>
                                            <ul className="space-y-1 font-mono text-sm pl-9">
                                                {match.affectedMatches.map((m, i) => (
                                                    <li key={i} className="text-orange-300">
                                                        {m.mpn} <span className="text-slate-500">({m.mfr}) — status: {m.status}, risk {m.riskScore}/100</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PDNAnalyzer;
