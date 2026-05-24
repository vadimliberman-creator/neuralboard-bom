import React, { useState, useEffect } from 'react';
import { FaFilePdf, FaRobot, FaExclamationTriangle, FaCheckCircle, FaSearchDollar, FaBolt } from 'react-icons/fa';
import StatusBadge from '../Visuals/StatusBadge';
import StockTrafficLight from '../Visuals/StockTrafficLight';
import AIInsightsModal from './AIInsightsModal';
import ActionDrawer from '../Analytics/ActionDrawer';
import { API_BASE } from '../../config';

const BOMDashboard = (props) => {
    const { activeBomId } = props;
    const [bomData, setBomData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [insightItem, setInsightItem] = useState(null);

    // Fetch BOM Data when activeBomId changes
    useEffect(() => {
        if (!activeBomId) return;

        const fetchBOM = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${API_BASE}/engineering/bom/${activeBomId}`);
                if (!res.ok) throw new Error('Failed to load BOM');
                const data = await res.json();
                setBomData(data.items || []);
            } catch (err) {
                console.error(err);
                setError("Could not load BOM data.");
            } finally {
                setLoading(false);
            }
        };

        fetchBOM();
    }, [activeBomId]);

    const toggleSelection = (id) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const toggleAll = () => {
        if (selectedIds.size === bomData.length) setSelectedIds(new Set());
        else setSelectedIds(new Set(bomData.map(d => d.id)));
    };

    const handleAction = (type) => {
        console.log(`Action: ${type} on ${selectedIds.size} items`);
        alert(`${type.toUpperCase()} initiated for ${selectedIds.size} components.`);
        setSelectedIds(new Set()); // Clear selection after action
    };

    const getRiskColor = (level) => {
        switch (level) {
            case 'Critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
            case 'Warning': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
            default: return 'text-green-400 bg-green-400/10 border-green-400/20';
        }
    };

    const getRiskIcon = (level) => {
        switch (level) {
            case 'Critical': return <FaExclamationTriangle />;
            case 'Warning': return <FaBolt />;
            default: return <FaCheckCircle />;
        }
    };

    const handleEnrichItem = async (itemId) => {
        if (!activeBomId) return;

        console.log(`Refreshing data for ${itemId}...`);

        try {
            const res = await fetch(`${API_BASE}/engineering/bom/${activeBomId}/item/${itemId}/enrich`, { method: 'POST' });
            if (res.ok) {
                const data = await res.json();
                // Update local state by mapping over existing items
                setBomData(prev => prev.map(item => item.id === itemId ? data.item : item));
                alert("Part Updated with Real Data from Mouser!");
            }
        } catch (e) {
            console.error("Enrichment failed", e);
        }
    };

    const getSelectedItems = () => {
        return bomData.filter(item => selectedIds.has(item.id));
    };

    if (loading) return <div className="p-10 text-center text-slate-400 animate-pulse">Loading BOM Intelligence...</div>;
    if (error) return <div className="p-10 text-center text-red-400">{error}</div>;
    if (!activeBomId && bomData.length === 0) return <div className="p-10 text-center text-slate-500">Select or Upload a BOM to begin analysis.</div>;

    return (
        <div className="w-full flex flex-col gap-6 pb-24">
            {/* Main Grid */}
            <div className="w-full overflow-x-auto rounded-xl border border-slate-700 shadow-2xl bg-slate-900/50">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-800 text-xs uppercase font-medium text-slate-400 sticky top-0 z-10 w-full">
                        <tr>
                            <th className="px-6 py-4 w-12">
                                <input type="checkbox" onChange={toggleAll} checked={selectedIds.size === bomData.length && bomData.length > 0} className="accent-blue-500 w-4 h-4 cursor-pointer" />
                            </th>
                            <th className="px-6 py-4">Risk Alert</th>
                            <th className="px-6 py-4">MPN / Desc</th>
                            <th className="px-6 py-4">MFR</th>
                            <th className="px-6 py-4">Logistics</th>
                            <th className="px-6 py-4">Lifecycle Dates</th>
                            <th className="px-6 py-4 text-center">AI Insights</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {bomData.map((row) => (
                            <tr key={row.id} className={`hover:bg-slate-800/50 transition-colors group ${selectedIds.has(row.id) ? 'bg-blue-900/10' : ''}`}>
                                <td className="px-6 py-4">
                                    <input type="checkbox" onChange={() => toggleSelection(row.id)} checked={selectedIds.has(row.id)} className="accent-blue-500 w-4 h-4 cursor-pointer" />
                                </td>

                                {/* Risk Alert Column */}
                                <td className="px-6 py-4">
                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border w-fit font-bold text-xs ${getRiskColor(row.riskLevel)}`}>
                                        {getRiskIcon(row.riskLevel)}
                                        {row.riskLevel ? row.riskLevel.toUpperCase() : 'UNKNOWN'}
                                    </div>
                                    <div className="text-[10px] text-slate-500 mt-1">Score: {row.riskScore}/100</div>
                                </td>

                                <td className="px-6 py-4">
                                    <div className="font-bold text-white text-base group-hover:text-blue-400 transition-colors cursor-pointer">{row.mpn}</div>
                                    <div className="text-xs text-slate-500 truncate max-w-[200px]">{row.desc}</div>
                                    <div className="mt-1 scale-90 origin-left"><StatusBadge status={row.status} /></div>
                                </td>

                                <td className="px-6 py-4 font-medium">{row.mfr}</td>

                                {/* Logistics Column */}
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <StockTrafficLight stock={row.stock} leadTimeWeeks={row.leadTime} />
                                        <div className="text-xs">
                                            <div className="text-slate-300">Stk: {row.stock ? row.stock.toLocaleString() : '0'}</div>
                                            <div className="text-slate-500">{row.leadTime || 0}w Lead</div>
                                            {row.price > 0 && <div className="text-green-400 font-mono">${row.price}</div>}
                                        </div>
                                    </div>
                                </td>

                                {/* Lifecycle Dates Column */}
                                <td className="px-6 py-4">
                                    {row.ltbDate ? (
                                        <div className="space-y-1">
                                            <div className="text-xs text-slate-400">LTB: <span className="text-red-400 font-mono">{row.ltbDate}</span></div>
                                            <div className="text-xs text-slate-400">EOL: <span className="text-slate-200 font-mono">{row.eolDate}</span></div>
                                        </div>
                                    ) : (
                                        <div className="text-xs text-slate-500 flex items-center gap-1">No Dates</div>
                                    )}
                                </td>

                                {/* AI Insights Column */}
                                <td className="px-6 py-4">
                                    <div className="flex justify-center">
                                        {['OBSOLETE', 'EOL', 'NRND'].includes(row.status) ? (
                                            <button
                                                onClick={() => setInsightItem(row)}
                                                className="flex items-center gap-2 px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 rounded-lg transition-all text-xs font-bold animate-pulse-slow"
                                            >
                                                <FaRobot className="text-lg" /> Smart Suggest
                                            </button>
                                        ) : (
                                            <span className="text-slate-600 text-xs text-center block opacity-50"><FaCheckCircle className="inline mr-1" />Stable</span>
                                        )}
                                    </div>
                                </td>

                                {/* Actions Column */}
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        {/* Datasheet Button - CONDITIONAL RENDER */}
                                        {row.datasheet ? (
                                            <a
                                                href={row.datasheet}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 text-blue-400 hover:text-white hover:bg-blue-600 rounded transition-colors"
                                                title="View Datasheet"
                                            >
                                                <FaFilePdf />
                                            </a>
                                        ) : (
                                            <button className="p-2 text-slate-600 cursor-not-allowed" title="No Datasheet Available">
                                                <FaFilePdf />
                                            </button>
                                        )}

                                        <button
                                            onClick={() => handleEnrichItem(row.id)}
                                            className="p-2 text-slate-400 hover:text-green-400 hover:bg-slate-700 rounded transition-colors"
                                            title="Check Real-Time Pricing"
                                        >
                                            <FaSearchDollar />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Action Drawer */}
            <ActionDrawer
                selectedItems={getSelectedItems()}
                onAction={props.onDrawerAction || handleAction}
                onClose={() => setSelectedIds(new Set())}
            />

            {/* AI Insights Modal */}
            {insightItem && (
                <AIInsightsModal
                    isOpen={!!insightItem}
                    onClose={() => setInsightItem(null)}
                    item={insightItem}
                />
            )}
        </div>
    );
};

export default BOMDashboard;
