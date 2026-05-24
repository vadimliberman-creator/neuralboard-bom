import React, { useState } from 'react';
import axios from 'axios';
import { FaSearch, FaTimes, FaFilePdf, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { API_BASE } from '../../config';

const ComponentCompareTool = () => {
    // 3 Slots for Comparison
    const [slots, setSlots] = useState([null, null, null]);
    const [inputs, setInputs] = useState(['', '', '']);
    const [errors, setErrors] = useState(['', '', '']);
    const [loading, setLoading] = useState([false, false, false]);

    const handleSearch = async (index) => {
        const query = inputs[index].trim();
        if (!query) return;

        // Set Loading State
        const newLoading = [...loading];
        newLoading[index] = true;
        setLoading(newLoading);

        setErrors(prev => {
            const newErrs = [...prev];
            newErrs[index] = '';
            return newErrs;
        });

        try {
            // Live Backend Call
            const response = await axios.post(`${API_BASE}/mouser/search`, {
                part_number: query
            });

            const data = response.data;
            const parts = data.SearchResults?.Parts || [];

            if (parts.length > 0) {
                // Heuristic: Prefer part with the most "spec-like" content (numbers + units)
                const part = parts.reduce((prev, current) => {
                    const countSpecs = (str) => (str || '').match(/(\d+(\.\d+)?)[\s-]*[VmAHzC]/gi)?.length || 0;

                    const prevScore = countSpecs(prev.Description) * 10 + (prev.Description?.length || 0) + (prev.ProductAttributes?.length || 0) * 20;
                    const currScore = countSpecs(current.Description) * 10 + (current.Description?.length || 0) + (current.ProductAttributes?.length || 0) * 20;

                    return currScore > prevScore ? current : prev;
                }, parts[0]);



                // Map Mouser Data to Table Format
                const attributes = {};
                (part.ProductAttributes || []).forEach(attr => {
                    // thorough normalization: lowercase, replace spaces/slashes with underscores, remove units in parens if simple
                    const key = attr.AttributeName.toLowerCase()
                        .replace(/ /g, '_')
                        .replace(/\//g, '_')
                        .replace(/-/g, '_')
                        .replace(/\(.*\)/, '') // remove units like (max) for cleaner keys
                        .replace(/__+/g, '_') // collapse multiple underscores
                        .replace(/_$/, '');   // remove trailing underscore

                    attributes[key] = attr.AttributeValue;
                });



                // Fallback: Parse Description for Specs if Attributes are missing
                const desc = part.Description || '';

                // Common Patterns
                const voltageMatch = desc.match(/(\d+(\.\d+)?)[\s-]*V\b/i); // e.g., 32-V, 5V (boundary to avoid V in words)
                // Current: Match units, but avoid if preceded by "to " (likely a temp range 0 to 70 A)
                const currentMatch = desc.match(/(?<!to\s)(\d+(\.\d+)?)[\s-]*([mun]A|[A])\b/i);
                // Note: JS regex lookbehind (?<!) might be limited in some browsers, but let's try or use capture group logic. 
                // Safer fallback: check if the match index overlaps with temp
                // Since lookbehind is ES2018 (widely supported now), I'll stick to a simpler exclude logic below.

                // Temp often appears as "0 to 70" without "C" explicitly next to it in some summaries
                const tempMatch = desc.match(/(-?\d+)\s*to\s*(\d+)(\s*C)?/i); // e.g., 0 to 70
                const freqMatch = desc.match(/(\d+(\.\d+)?)[\s-]*([kM]Hz)\b/i); // e.g., 1-MHz, 100kHz

                const mappedData = {
                    name: part.ManufacturerPartNumber,
                    mfr: part.Manufacturer,
                    desc: part.Description,
                    datasheet: part.DataSheetUrl,
                    // Parametric Fields: Try Attributes first, then Description Fallback
                    package: attributes['package_case'] || attributes['case_package'] || attributes['package'] || attributes['packaging'] || '-',
                    temperature: attributes['operating_temperature_range'] || attributes['operating_temperature'] || (tempMatch ? `${tempMatch[1]} to ${tempMatch[2]}°C` : '-'),
                    voltage: attributes['supply_voltage_max'] || attributes['supply_voltage'] || attributes['voltage_rating'] || (voltageMatch ? `${voltageMatch[0]}` : '-'),
                    current: attributes['output_current'] || attributes['current_rating'] || (currentMatch ? `${currentMatch[0]}` : '-'),
                    frequency: freqMatch ? freqMatch[0] : '-',
                    // Availability / Lifecycle
                    stock: part.Availability || '0',
                    lifecycle: part.LifecycleStatus || '-',
                    // Spread all other attributes for mapping
                    ...attributes
                };

                const newSlots = [...slots];
                newSlots[index] = mappedData;
                setSlots(newSlots);
            } else {
                const newErrors = [...errors];
                newErrors[index] = 'Part not found in Mouser.';
                setErrors(newErrors);
            }

        } catch (error) {
            console.error("API Error", error);
            const newErrors = [...errors];
            newErrors[index] = 'API Error.';
            setErrors(newErrors);
        } finally {
            const newLoading = [...loading];
            newLoading[index] = false;
            setLoading(newLoading);
        }
    };

    const clearSlot = (index) => {
        const newSlots = [...slots];
        newSlots[index] = null;
        setSlots(newSlots);

        const newInputs = [...inputs];
        newInputs[index] = '';
        setInputs(newInputs);

        const newErrors = [...errors];
        newErrors[index] = '';
        setErrors(newErrors);
    };

    // --- Comparison Logic ---
    const allKeys = new Set();
    slots.forEach(slot => {
        if (slot) Object.keys(slot).forEach(k => {
            if (k !== 'datasheet' && k !== 'name' && k !== 'mfr' && k !== 'desc') allKeys.add(k);
        });
    });

    // Sort keys alphabetically
    const sortedKeys = Array.from(allKeys).sort();

    // Helper: Check if a row has differences across occupied slots
    const hasDiff = (key) => {
        const values = slots.filter(s => s).map(s => s[key]);
        if (values.length < 2) return false; // Need at least 2 to compare
        return new Set(values).size > 1; // If unique values > 1, there is a diff
    };

    return (
        <div className="flex flex-col h-full gap-6 p-6 overflow-hidden">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-white">
                        Deep Component Comparison (Mouser Live)
                    </h2>
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-500/20 text-green-400 rounded-full border border-green-500/30 text-xs animate-pulse">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        API CONNECTED
                    </div>
                </div>
                <p className="text-slate-400 text-sm">
                    Enter any valid part number to fetch live specs. Differences highlighted in <span className="text-red-400 font-bold">RED</span>.
                </p>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-4 gap-4">
                <div className="col-span-1 py-4 flex items-center text-slate-500 italic">
                    Enter Exact Part Numbers:
                </div>
                {[0, 1, 2].map((i) => (
                    <div key={i} className="relative">
                        <div className="flex bg-white/5 border border-white/10 rounded-lg overflow-hidden focus-within:border-cyan-500/50 transition-colors">
                            <input
                                type="text"
                                value={inputs[i]}
                                onChange={(e) => {
                                    const newInputs = [...inputs];
                                    newInputs[i] = e.target.value;
                                    setInputs(newInputs);
                                }}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch(i)}
                                placeholder={`Slot ${i + 1} (e.g. LM358)`}
                                className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-600 focus:outline-none"
                            />
                            {slots[i] ? (
                                <button onClick={() => clearSlot(i)} className="px-3 text-red-400 hover:bg-white/10">
                                    <FaTimes />
                                </button>
                            ) : (
                                <button onClick={() => handleSearch(i)} className="px-3 text-cyan-400 hover:bg-white/10">
                                    {loading[i] ? <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /> : <FaSearch />}
                                </button>
                            )}
                        </div>
                        {errors[i] && <div className="absolute top-11 text-xs text-red-400">{errors[i]}</div>}
                    </div>
                ))}
            </div>

            {/* Comparison Table */}
            <div className="flex-1 overflow-auto custom-scrollbar glass rounded-xl border border-white/10">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-900 border-b border-white/10 text-slate-400 text-xs uppercase sticky top-0 z-20 shadow-xl">
                            <th className="p-4 w-1/4 sticky left-0 bg-slate-900 z-30 border-r border-white/10">Parameter</th>
                            {[0, 1, 2].map(i => (
                                <th key={i} className="p-4 w-1/4 pt-6 pb-6">
                                    {slots[i] ? (
                                        <div className="flex flex-col gap-1">
                                            <span className="text-lg text-cyan-400 font-bold">{slots[i].name}</span>
                                            <span className="text-[10px] text-slate-500">{slots[i].mfr}</span>
                                        </div>
                                    ) : (
                                        <span className="text-slate-600 italic">Empty Slot</span>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                        {/* Description Row (Make Sticky below header for context?) No, just header is enough usually. */}
                        {/* Actually, user might mean the ROW LABELS (First Column). I'll make first column sticky too. */}

                        {/* Description Row (Always Top) */}
                        <tr className="hover:bg-white/5">
                            <td className="p-4 font-bold text-slate-300 sticky left-0 bg-slate-900 z-10">Description</td>
                            {[0, 1, 2].map(i => (
                                <td key={i} className="p-4 text-slate-400">{slots[i]?.desc || '-'}</td>
                            ))}
                        </tr>

                        {/* Core Specs (Highlighted) */}
                        {[
                            { key: 'voltage', label: 'Voltage / Supply' },
                            { key: 'current', label: 'Current / Output' },
                            { key: 'temperature', label: 'Op. Temperature' },
                            { key: 'package', label: 'Package / Case' },
                            { key: 'frequency', label: 'Frequency / Speed' },
                            { key: 'stock', label: 'Stock Availability' },
                            { key: 'lifecycle', label: 'Lifecycle Status' }
                        ].map(({ key, label }) => {
                            const isDiff = hasDiff(key);
                            return (
                                <tr key={key} className={`transition-colors border-l-2 ${isDiff ? 'bg-red-500/10 hover:bg-red-500/20 border-red-500' : 'hover:bg-cyan-500/5 border-transparent'}`}>
                                    <td className="p-4 font-bold text-cyan-400 w-1/4 sticky left-0 bg-slate-900 z-10 border-r border-white/5">
                                        {label}
                                        {isDiff && <FaExclamationTriangle className="inline ml-2 text-red-500 text-xs" />}
                                    </td>
                                    {[0, 1, 2].map(i => (
                                        <td key={i} className={`p-4 font-medium ${isDiff && slots[i] ? 'text-red-300' : 'text-slate-200'}`}>
                                            {slots[i]?.[key] || '-'}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}

                        {/* Divider */}
                        <tr className="bg-slate-800/50">
                            <td colSpan="4" className="p-2 text-xs font-bold text-slate-500 uppercase tracking-widest text-center">
                                Detailed Parameters
                            </td>
                        </tr>

                        {/* Other Attributes */}
                        {sortedKeys.map(key => {
                            if (['voltage', 'current', 'temperature', 'package', 'frequency', 'stock', 'lifecycle'].includes(key)) return null;
                            const isDiff = hasDiff(key);
                            return (
                                <tr key={key} className={`transition-colors ${isDiff ? 'bg-red-500/10 hover:bg-red-500/20' : 'hover:bg-white/5'}`}>
                                    <td className="p-4 font-mono text-slate-400 capitalize truncate max-w-[200px] sticky left-0 bg-slate-900 z-10 border-r border-white/5" title={key}>
                                        {key.replace(/_/g, ' ')}
                                        {isDiff && <FaExclamationTriangle className="inline ml-2 text-red-500 text-xs" />}
                                    </td>
                                    {[0, 1, 2].map(i => (
                                        <td key={i} className={`p-4 font-medium ${isDiff && slots[i] ? 'text-red-300' : 'text-slate-200'}`}>
                                            {slots[i]?.[key] || '-'}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}

                        {/* Datasheet Row (Always Bottom) */}
                        <tr className="bg-white/5 border-t border-white/10">
                            <td className="p-4 font-bold text-slate-300 sticky left-0 bg-slate-900 z-10 border-r border-white/5">Datasheet</td>
                            {[0, 1, 2].map(i => (
                                <td key={i} className="p-4">
                                    {slots[i]?.datasheet ? (
                                        <a
                                            href={slots[i].datasheet}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-red-400 hover:text-red-300 underline"
                                        >
                                            <FaFilePdf /> <span className="text-xs">Download</span>
                                        </a>
                                    ) : '-'}
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>

                {slots.every(s => s === null) && (
                    <div className="flex flex-col items-center justify-center p-20 text-slate-600 opacity-50">
                        <FaSearch className="text-6xl mb-4" />
                        <p>Use the search bars above to add components to the comparison.</p>
                        <p className="text-xs mt-2 text-slate-500">Mouser API is Live.</p>
                    </div>
                )}
            </div>


        </div>
    );
};

export default ComponentCompareTool;
