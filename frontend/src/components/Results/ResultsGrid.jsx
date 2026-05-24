import React, { useState, useEffect } from 'react';
import { FaFilePdf, FaMapSigns, FaEnvelope } from 'react-icons/fa';
import StatusBadge from '../Visuals/StatusBadge';
import StockTrafficLight from '../Visuals/StockTrafficLight';
import { API_BASE } from '../../config';

import axios from 'axios';

// Map manufacturer to Israel Representative (Mock Data)
const getIsraelRep = (mfr) => {
    const reps = {
        'Texas Instruments': 'Eastronics / Avnet',
        'Analog Devices': 'Analog Devices Israel / Arrow',
        'STMicroelectronics': 'Avnet / Arrow',
        'Microchip': 'Eastronics',
        'Infineon': 'Nisko / Avnet',
        'Vishay': 'Telsys',
        'Molex': 'Telsys / Avnet',
        'TE Connectivity': 'Bar-Tec / Telsys'
    };
    return reps[mfr] || 'Global Distribution (Mouser/DigiKey)';
};

const ResultsGrid = ({ onSelectComponent, searchQuery }) => {
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [expandedRowId, setExpandedRowId] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!searchQuery) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await axios.post(`${API_BASE}/mouser/search_keyword`, { keyword: searchQuery });
                const parts = response.data.SearchResults?.Parts || [];
                const mapped = Array.isArray(parts) ? parts.map((p, idx) => ({
                    id: idx, // Simple index ID
                    pn: String(p.ManufacturerPartNumber || 'N/A'),
                    mfr: String(p.Manufacturer || 'Unknown'),
                    desc: String(p.Description || 'No description'),
                    stock: p.Availability ? parseInt(String(p.Availability).replace(/[^0-9-]/g, '')) || 0 : 0,
                    leadTime: p.LeadTime ? parseInt(String(p.LeadTime).replace(/[^0-9]/g, '')) || 99 : 99,
                    status: String(p.LifecycleStatus || 'Unknown'),
                    datasheet: p.DataSheetUrl ? String(p.DataSheetUrl) : null,
                    rohs: String(p.ROHSStatus || 'Unknown'), // RoHS Status
                    attributes: p.ProductAttributes || [],   // Detailed electrical attributes
                    category: p.Category || 'Unspecified'
                })) : [];
                setItems(mapped);
            } catch (err) {
                console.error("Search Failed", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [searchQuery]);

    const toggleSelection = (id) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) { newSet.delete(id); } else { newSet.add(id); }
        setSelectedIds(newSet);
    };

    const toggleAll = () => {
        if (selectedIds.size === items.length) { setSelectedIds(new Set()); }
        else { setSelectedIds(new Set(items.map(d => d.id))); }
    };

    const toggleExpand = (id) => {
        setExpandedRowId(expandedRowId === id ? null : id);
    };

    const getSelectedItems = () => { return items.filter(item => selectedIds.has(item.id)); };

    return (
        <div className="flex flex-col gap-4">
            {/* Toolbar */}
            <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
                <div className="text-sm text-slate-400">
                    Selected: <span className="text-white font-bold">{selectedIds.size}</span>
                </div>
            </div>

            <div className="w-full overflow-hidden rounded-xl border border-white/10 glass">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-white/5 text-xs uppercase font-medium text-slate-400">
                        <tr>
                            <th className="px-6 py-4 w-10">
                                <input
                                    type="checkbox"
                                    onChange={toggleAll}
                                    checked={selectedIds.size === items.length && items.length > 0}
                                    className="accent-cyan-500 w-4 h-4 cursor-pointer"
                                />
                            </th>
                            <th className="px-6 py-4">SKU / MFR</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">RoHS</th>
                            <th className="px-6 py-4">Logistics</th>
                            <th className="px-6 py-4 text-center">Docs</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {loading ? (
                            <tr><td colSpan="6" className="text-center py-8 text-cyan-400 animate-pulse">Searching Mouser Database...</td></tr>
                        ) : items.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-8 text-slate-500">No results found or waiting for query...</td></tr>
                        ) : (
                            items.map((row) => (
                                <React.Fragment key={row.id}>
                                    <tr
                                        className={`hover:bg-white/5 transition-colors cursor-pointer group ${selectedIds.has(row.id) ? 'bg-cyan-500/10' : ''} ${expandedRowId === row.id ? 'bg-white/5' : ''}`}
                                    >
                                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                onChange={() => toggleSelection(row.id)}
                                                checked={selectedIds.has(row.id)}
                                                className="accent-cyan-500 w-4 h-4 cursor-pointer"
                                            />
                                        </td>
                                        <td className="px-6 py-4" onClick={() => toggleExpand(row.id)}>
                                            <div className="flex items-center gap-2">
                                                <div className="text-xs text-cyan-500 transition-transform duration-300 transform group-hover:translate-x-1">
                                                    {expandedRowId === row.id ? '▼' : '▶'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-white group-hover:text-cyan-400 transition-colors">{row.pn}</div>
                                                    <div className="text-xs text-slate-400">{row.mfr}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={row.status} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs font-bold px-2 py-1 rounded-full border ${row.rohs.toLowerCase().includes('compliant')
                                                    ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                                    : 'bg-slate-700/50 text-slate-400 border-slate-600'
                                                }`}>
                                                {row.rohs || 'Unknown'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <StockTrafficLight stock={row.stock} leadTimeWeeks={row.leadTime} />
                                                <div className="text-xs">
                                                    <div>{row.stock} In Stock</div>
                                                    <div className="text-slate-500">{row.leadTime}w Lead</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {row.datasheet ? (
                                                <a href={row.datasheet} target="_blank" rel="noopener noreferrer" className="inline-block p-2 hover:bg-white/10 rounded-lg text-red-400 transition-colors" title="Download Datasheet" onClick={(e) => e.stopPropagation()}>
                                                    <FaFilePdf size={18} />
                                                </a>
                                            ) : (
                                                <span className="text-slate-700 cursor-not-allowed" title="No Datasheet">
                                                    <FaFilePdf size={18} />
                                                </span>
                                            )}
                                        </td>
                                    </tr>

                                    {/* Expanded Row Content */}
                                    {expandedRowId === row.id && (
                                        <tr className="bg-black/20 animate-fade-in">
                                            <td colSpan="6" className="px-6 py-6 border-l-4 border-cyan-500/50">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                                                    {/* Left: Description & Representative */}
                                                    <div className="space-y-4">
                                                        <div>
                                                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</h4>
                                                            <p className="text-sm text-white leading-relaxed">{row.desc}</p>
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Local Representative (Israel)</h4>
                                                            <div className="flex items-center gap-2 text-cyan-300 text-sm font-semibold">
                                                                <FaMapSigns />
                                                                {getIsraelRep(row.mfr)}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</h4>
                                                            <div className="text-sm text-slate-300">{row.category}</div>
                                                        </div>
                                                    </div>

                                                    {/* Right: Technical Attributes */}
                                                    <div>
                                                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Technical Specifications</h4>
                                                        {row.attributes && row.attributes.length > 0 ? (
                                                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                                                                {row.attributes.slice(0, 10).map((attr, idx) => (
                                                                    <div key={idx} className="flex justify-between border-b border-white/5 py-1">
                                                                        <span className="text-slate-400">{attr.AttributeName}</span>
                                                                        <span className="text-white font-mono text-right">{attr.AttributeValue}</span>
                                                                    </div>
                                                                ))}
                                                                {row.attributes.length > 10 && (
                                                                    <div className="col-span-2 text-center py-2 text-slate-500 italic">
                                                                        + {row.attributes.length - 10} more attributes...
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <p className="text-slate-500 italic text-sm">No detailed specifications available.</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            )))}
                    </tbody>
                </table>
            </div>

        </div>
    );
};

export default ResultsGrid;
