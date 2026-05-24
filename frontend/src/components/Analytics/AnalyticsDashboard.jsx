import React, { useState, useEffect } from 'react';
import { FaChartPie, FaList, FaFileUpload, FaMicrochip, FaEnvelope, FaExclamationTriangle, FaPaperPlane, FaTimes, FaBuilding, FaAddressCard, FaEdit, FaUserTie } from 'react-icons/fa';
import RFQModal from './RFQModal';
import RiskTimeline from './RiskTimeline';
import BOMHealthChart from './BOMHealthChart';
import CostImpactChart from './CostImpactChart';
import ManufacturerRiskChart from './ManufacturerRiskChart';
import BOMDashboard from '../Results/BOMDashboard';
import { API_BASE } from '../../config';

// --- Distributor Mapping Data (Israel) ---
const INITIAL_DISTRIBUTORS = [
    { id: 'd1', name: 'Avnet Israel', location: 'Tel Aviv', contactName: 'Moshe Cohen', email: 'sales@avnet.il', manufacturers: ['Texas Instruments', 'NXP', 'Onsemi', 'STMicroelectronics'] },
    { id: 'd2', name: 'Arrow Israel', location: 'Petach Tikva', contactName: 'David Levi', email: 'dlevi@arrow.com', manufacturers: ['Analog Devices', 'Infineon', 'Vishay'] },
    { id: 'd3', name: 'Nisko Projects', location: 'Ramat Gan', contactName: 'Sarah Klein', email: 'sarah@nisko.co.il', manufacturers: ['Vishay', 'Kemet', 'Yageo'] },
    { id: 'd4', name: 'Future Electronics', location: 'Herzliya', contactName: 'Ronit Bar', email: 'ronit.b@future.co.il', manufacturers: ['Microchip', 'Cypress', 'Lattice'] },
    { id: 'd5', name: 'Digi-Key / Mouser (Direct)', location: 'Global', contactName: 'Export Sales', email: 'export@mouser.com', manufacturers: ['All'] } // Fallback
];

// --- Mock Data for Overview Charts ---
const MOCK_DATA = {
    timeline: [
        { name: 'LM317', ltbDate: '2026-08-01' },
        { name: 'ATMEGA328P', ltbDate: '2027-02-01' },
        { name: 'TPS5430', ltbDate: '2026-05-15' }, // Critical
    ],
    bomHealth: [
        { name: 'Active', value: 450 },
        { name: 'NRND', value: 80 },
        { name: 'EOL', value: 45 },
        { name: 'Obsolete', value: 25 }
    ],
    overallRiskScore: 65,
    costImpact: [
        { quarter: 'Q2 2025', cost: 12500 },
        { quarter: 'Q3 2025', cost: 8000 },
        { quarter: 'Q4 2025', cost: 25000 },
    ],
    manufacturerRisk: [
        { name: 'Texas Inst.', riskRate: 72 },
        { name: 'Microchip', riskRate: 45 },
        { name: 'STMicro', riskRate: 25 },
    ]
};

const AnalyticsDashboard = () => {
    // --- State ---
    const [activeTab, setActiveTab] = useState('overview');
    const [activeBomId, setActiveBomId] = useState(null);
    const [bomList, setBomList] = useState([]);

    // Carts for Mail and Alerts
    const [mailList, setMailList] = useState([]);
    const [alertList, setAlertList] = useState([]);

    // Distributors State
    const [distributors, setDistributors] = useState(INITIAL_DISTRIBUTORS);

    // Dashboard Data State
    const [dashboardData, setDashboardData] = useState(MOCK_DATA);

    // File Upload State
    const [uploadFile, setUploadFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    // View State for RFQ Logic
    const [showRfqModal, setShowRfqModal] = useState(false);
    const [rfqSelectedItems, setRfqSelectedItems] = useState([]);
    const [rfqMode, setRfqMode] = useState('QUOTE'); // 'QUOTE' | 'COLLEAGUE'
    const [rfqDistributor, setRfqDistributor] = useState(null);

    // Fetch Saved BOMs on mount
    useEffect(() => {
        fetchBOMList();
    }, []);

    // Update Dashboard Metrics when active BOM changes
    useEffect(() => {
        if (activeBomId) {
            fetchBOMDetails(activeBomId);
        }
    }, [activeBomId]);

    const fetchBOMDetails = async (bomId) => {
        try {
            const res = await fetch(`${API_BASE}/engineering/bom/${bomId}`);
            if (res.ok) {
                const data = await res.json();
                const metrics = calculateMetrics(data.items);
                setDashboardData(metrics);
            }
        } catch (e) {
            console.error("Failed to fetch BOM details for metrics", e);
        }
    };

    const calculateMetrics = (items) => {
        const statusCounts = { Active: 0, NRND: 0, EOL: 0, Obsolete: 0 };
        let totalRisk = 0;
        const mfrRiskMap = {};

        items.forEach(i => {
            // 1. Status Counts
            const s = (i.status || 'Active').charAt(0).toUpperCase() + (i.status || 'active').slice(1).toLowerCase();
            if (['Obsolete', 'Eol', 'Nrnd', 'Active'].includes(s)) {
                if (s === 'Eol') statusCounts.EOL++;
                else if (s === 'Nrnd') statusCounts.NRND++;
                else statusCounts[s]++;
            } else statusCounts.Active++;

            // 2. Total Risk Score Accumulation
            totalRisk += (i.riskScore || 0);

            // 3. Manufacturer Risk Accumulation
            const mfr = i.mfr || 'Unknown';
            if (!mfrRiskMap[mfr]) mfrRiskMap[mfr] = { total: 0, count: 0 };
            mfrRiskMap[mfr].total += (i.riskScore || 0);
            mfrRiskMap[mfr].count++;
        });

        // Calculate Overall Risk (Average)
        const overallRiskScore = items.length > 0 ? Math.round(totalRisk / items.length) : 0;

        // Calculate Manufacturer Risk Top 5
        const manufacturerRisk = Object.keys(mfrRiskMap)
            .map(mfr => ({
                name: mfr,
                riskRate: Math.round(mfrRiskMap[mfr].total / mfrRiskMap[mfr].count)
            }))
            .sort((a, b) => b.riskRate - a.riskRate)
            .slice(0, 5);

        // Timeline Logic (Existing)
        const timeline = items
            .filter(i => {
                const date = i.ltbDate || i.eolDate;
                return date && date !== 'N/A' && !isNaN(new Date(date).getTime());
            })
            .map(i => ({ name: i.mpn, ltbDate: i.ltbDate || i.eolDate }))
            .slice(0, 10);

        return {
            timeline: timeline.length > 0 ? timeline : [],
            bomHealth: [
                { name: 'Active', value: statusCounts.Active },
                { name: 'NRND', value: statusCounts.NRND },
                { name: 'EOL', value: statusCounts.EOL },
                { name: 'Obsolete', value: statusCounts.Obsolete }
            ],
            overallRiskScore,
            costImpact: MOCK_DATA.costImpact, // Keeping Mock for now as Price History doesn't exist on BOM
            manufacturerRisk: manufacturerRisk.length > 0 ? manufacturerRisk : MOCK_DATA.manufacturerRisk
        };
    };

    const fetchBOMList = async () => {
        try {
            const res = await fetch(`${API_BASE}/engineering/bom/list`);
            if (res.ok) {
                const list = await res.json();
                setBomList(list);
                if (list.length > 0 && !activeBomId) setActiveBomId(list[0].id);
            }
        } catch (e) { console.error(e); }
    };

    const handleUpload = async () => {
        if (!uploadFile) return;
        setUploading(true);
        const formData = new FormData();
        formData.append('file', uploadFile);
        try {
            const res = await fetch(`${API_BASE}/engineering/bom/upload`, { method: 'POST', body: formData });
            if (res.ok) {
                const result = await res.json();
                await fetchBOMList();
                setActiveBomId(result.bom_id);
                setActiveTab('bom');
                setUploadFile(null);
            } else alert("Upload failed.");
        } catch (e) { alert("Upload error."); } finally { setUploading(false); }
    };

    const handleDrawerAction = (items, actionType) => {
        if (actionType === 'addToMail') {
            const newItems = items.filter(i => !mailList.some(m => m.id === i.id));
            setMailList([...mailList, ...newItems]);
            alert(`Added ${newItems.length} items to Mail Cart.`);
        } else if (actionType === 'addToAlert') {
            const newItems = items.filter(i => !alertList.some(m => m.id === i.id));
            setAlertList([...alertList, ...newItems]);
            alert(`Added ${newItems.length} items to Alert List.`);
        } else if (actionType === 'addBoth') {
            const newMail = items.filter(i => !mailList.some(m => m.id === i.id));
            setMailList([...mailList, ...newMail]);
            const newAlert = items.filter(i => !alertList.some(m => m.id === i.id));
            setAlertList([...alertList, ...newAlert]);
            alert(`Added to both lists.`);
        }
    };

    // Helper: Get Distributor for Component
    const getDistributor = (mfr) => {
        const fallback = distributors.find(d => d.manufacturers.includes('All'));
        if (!mfr || typeof mfr !== 'string') return fallback;

        // Simple case-insensitive match
        const dist = distributors.find(d =>
            d.manufacturers.some(m => m.toLowerCase().includes(mfr.toLowerCase()))
        );
        return dist || fallback;
    };

    // Logic to open RFQ for a specific distributor group in Mail View
    const handleDistributorRfq = (distributor) => {
        // Find items in Mail List that map to this distributor
        const itemsForDist = mailList.filter(item => getDistributor(item.mfr).id === distributor.id);
        if (itemsForDist.length === 0) return alert("No items for this distributor selected.");

        setRfqSelectedItems(itemsForDist);
        setRfqMode('QUOTE');
        setRfqDistributor(distributor);
        setShowRfqModal(true);
    };

    return (
        <div className="p-8 bg-slate-900 min-h-screen text-slate-100 flex flex-col h-full overflow-hidden">
            <header className="mb-6 flex-shrink-0">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    Insights & Analytics Module
                </h1>
                <p className="text-slate-400 mt-2">Obsolescence Management System (OBS) - Engineering Intelligence</p>
            </header>

            {/* Slide Bars (Tabs) */}
            <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-1 flex-shrink-0 overflow-x-auto">
                <button onClick={() => setActiveTab('overview')} className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'overview' ? 'bg-slate-800 text-blue-400 border-t border-x border-white/10' : 'text-slate-500 hover:text-white'}`}>
                    <FaChartPie /> Overview
                </button>
                <button onClick={() => setActiveTab('bom')} className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'bom' ? 'bg-slate-800 text-cyan-400 border-t border-x border-white/10' : 'text-slate-500 hover:text-white'}`}>
                    <FaList /> BOM Manager
                </button>
                <button onClick={() => setActiveTab('mail')} className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'mail' ? 'bg-slate-800 text-purple-400 border-t border-x border-white/10' : 'text-slate-500 hover:text-white'}`}>
                    <FaEnvelope /> Mail ({mailList.length})
                </button>
                <button onClick={() => setActiveTab('alert')} className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'alert' ? 'bg-slate-800 text-red-400 border-t border-x border-white/10' : 'text-slate-500 hover:text-white'}`}>
                    <FaExclamationTriangle /> Alert ({alertList.length})
                </button>
                <button onClick={() => setActiveTab('distributors')} className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'distributors' ? 'bg-slate-800 text-amber-400 border-t border-x border-white/10' : 'text-slate-500 hover:text-white'}`}>
                    <FaAddressCard /> Distributors
                </button>
                <button onClick={() => setActiveTab('upload')} className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'upload' ? 'bg-slate-800 text-green-400 border-t border-x border-white/10' : 'text-slate-500 hover:text-white'}`}>
                    <FaFileUpload /> Upload
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">

                {/* VIEW: OVERVIEW */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 animate-fade-in">
                        <div className="lg:col-span-8"><RiskTimeline data={dashboardData.timeline} /></div>
                        <div className="lg:col-span-4"><BOMHealthChart data={dashboardData.bomHealth} overallScore={dashboardData.overallRiskScore} /></div>
                        <div className="lg:col-span-6"><CostImpactChart data={dashboardData.costImpact} /></div>
                        <div className="lg:col-span-6"><ManufacturerRiskChart data={dashboardData.manufacturerRisk} /></div>
                    </div>
                )}

                {/* VIEW: BOM MANAGER */}
                {activeTab === 'bom' && (
                    <div className="flex flex-col gap-4 h-full animate-fade-in">
                        <div className="flex items-center gap-4 bg-slate-800/50 p-4 rounded-xl border border-white/10">
                            <span className="text-slate-400 text-sm uppercase font-bold">Active BOM:</span>
                            <select value={activeBomId || ''} onChange={(e) => setActiveBomId(e.target.value)} className="bg-slate-900 border border-slate-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-cyan-500">
                                {bomList.length === 0 && <option value="">No BOMs Found</option>}
                                {bomList.map(b => (<option key={b.id} value={b.id}>{b.name} ({b.count} items)</option>))}
                            </select>
                            <span className="text-xs text-slate-500 ml-auto">{bomList.length} BOMs Available</span>
                        </div>
                        <BOMDashboard activeBomId={activeBomId} onDrawerAction={handleDrawerAction} />
                    </div>
                )}

                {/* VIEW: MAIL CART */}
                {activeTab === 'mail' && (
                    <div className="p-6 bg-slate-800/30 rounded-2xl animate-fade-in min-h-[50vh]">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-purple-400 flex items-center gap-2"><FaEnvelope /> Mail Cart</h2>
                                <p className="text-slate-400 text-sm">Components grouped by Israeli Distributors</p>
                            </div>
                            <div className="flex gap-2">
                                {/* Auto-generate buttons for each unique distributor present in the list */}
                                {Array.from(new Set(mailList.map(i => getDistributor(i.mfr)))).map(dist => (
                                    <button
                                        key={dist.id}
                                        onClick={() => handleDistributorRfq(dist)}
                                        className="bg-cyan-600 hover:bg-cyan-500 text-xs text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg"
                                    >
                                        <FaPaperPlane /> RFQ: {dist.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {mailList.length === 0 ? (
                            <div className="text-center text-slate-500 py-12">No items in Mail Cart.</div>
                        ) : (
                            <div className="overflow-x-auto rounded-lg border border-slate-700">
                                <table className="w-full text-left text-sm text-slate-300">
                                    <thead className="bg-slate-800 text-xs uppercase font-medium text-slate-400">
                                        <tr><th className="px-6 py-4">Distributor (IL)</th><th className="px-6 py-4">MPN</th><th className="px-6 py-4">Description</th><th className="px-6 py-4">Mfr</th><th className="px-6 py-4">Qty</th><th className="px-6 py-4">Actions</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-700">
                                        {mailList.map(item => {
                                            const dist = getDistributor(item.mfr) || { name: 'Unknown', id: 'unknown' };
                                            return (
                                                <tr key={item.id} className="hover:bg-slate-700/30">
                                                    <td className="px-6 py-4 text-cyan-300 font-bold">{dist.name}</td>
                                                    <td className="px-6 py-4 font-bold text-white">{item.mpn}</td>
                                                    <td className="px-6 py-4 text-slate-400 text-xs max-w-xs truncate" title={item.desc}>{item.desc || 'N/A'}</td>
                                                    <td className="px-6 py-4">{item.mfr}</td>
                                                    <td className="px-6 py-4">{item.qty}</td>
                                                    <td className="px-6 py-4"><button onClick={() => setMailList(mailList.filter(m => m.id !== item.id))} className="text-red-400 hover:text-red-300"><FaTimes /></button></td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* VIEW: ALERT CART */}
                {activeTab === 'alert' && (
                    <div className="p-6 bg-slate-800/30 rounded-2xl animate-fade-in min-h-[50vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-red-400 flex items-center gap-2"><FaExclamationTriangle /> Internal Review List</h2>
                            <button
                                onClick={() => {
                                    setRfqSelectedItems(alertList);
                                    setRfqMode('COLLEAGUE');
                                    setRfqDistributor(null);
                                    setShowRfqModal(true);
                                }}
                                disabled={alertList.length === 0}
                                className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg disabled:opacity-50"
                            >
                                <FaUserTie /> Review with Colleagues
                            </button>
                        </div>
                        {/* Table logic same as before */}
                        {alertList.length === 0 ? (
                            <div className="text-center text-slate-500 py-12">No items in Alert List.</div>
                        ) : (
                            <div className="overflow-x-auto rounded-lg border border-slate-700">
                                <table className="w-full text-left text-sm text-slate-300">
                                    <thead className="bg-slate-800 text-xs uppercase font-medium text-slate-400">
                                        <tr><th className="px-6 py-4">Risk Level</th><th className="px-6 py-4">MPN</th><th className="px-6 py-4">Description</th><th className="px-6 py-4">Issue</th><th className="px-6 py-4">Actions</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-700">
                                        {alertList.map(item => (
                                            <tr key={item.id} className="hover:bg-slate-700/30">
                                                <td className="px-6 py-4 text-red-400 font-bold">{item.riskLevel}</td>
                                                <td className="px-6 py-4 font-bold text-white">{item.mpn}</td>
                                                <td className="px-6 py-4 text-slate-400 text-xs max-w-xs truncate" title={item.desc}>{item.desc || 'N/A'}</td>
                                                <td className="px-6 py-4">{item.status}</td>
                                                <td className="px-6 py-4"><button onClick={() => setAlertList(alertList.filter(m => m.id !== item.id))} className="text-red-400 hover:text-red-300"><FaTimes /></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* VIEW: DISTRIBUTORS */}
                {activeTab === 'distributors' && (
                    <div className="p-6 bg-slate-800/30 rounded-2xl animate-fade-in min-h-[50vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-amber-400 flex items-center gap-2"><FaAddressCard /> Israeli Distributors Managed List</h2>
                            <button className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2">
                                <FaEdit /> Add / Edit
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {distributors.map(dist => (
                                <div key={dist.id} className="bg-slate-800 border border-white/5 p-6 rounded-xl relative group hover:border-amber-500/50 transition-all">
                                    <div className="absolute top-4 right-4 text-slate-600 group-hover:text-amber-400"><FaBuilding size={24} /></div>
                                    <h3 className="text-xl font-bold text-white mb-1">{dist.name}</h3>
                                    <p className="text-slate-400 text-sm mb-4">{dist.location}</p>

                                    <div className="space-y-2 text-sm text-slate-300 mb-6">
                                        <div className="flex items-center gap-2"><FaUserTie className="text-amber-500" /> {dist.contactName}</div>
                                        <div className="flex items-center gap-2"><FaEnvelope className="text-amber-500" /> {dist.email}</div>
                                    </div>

                                    <div className="border-t border-white/5 pt-4">
                                        <p className="text-xs text-slate-500 uppercase font-bold mb-2">Manufacturers</p>
                                        <div className="flex flex-wrap gap-2">
                                            {dist.manufacturers.map((m, idx) => (
                                                <span key={idx} className="bg-slate-900 text-slate-400 text-xs px-2 py-1 rounded border border-white/5">{m}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* VIEW: UPLOAD */}
                {activeTab === 'upload' && (
                    <div className="flex flex-col items-center justify-center h-[50vh] animate-fade-in">
                        <div className="bg-slate-800/50 p-12 rounded-3xl border-2 border-dashed border-slate-600 hover:border-cyan-500/50 transition-all text-center max-w-2xl w-full">
                            <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400"><FaMicrochip size={40} /></div>
                            <h2 className="text-2xl font-bold text-white mb-2">Upload BOM File</h2>
                            <p className="text-slate-400 mb-8">Drag & drop or select a CSV/Excel/Text file to start AI analysis.</p>

                            <div className="flex justify-center mb-8">
                                <input type="file" accept=".csv,.xlsx,.txt" onChange={(e) => setUploadFile(e.target.files[0])} className="block text-sm text-slate-400 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-600 file:text-white hover:file:bg-cyan-500 cursor-pointer" />
                            </div>

                            <button onClick={handleUpload} disabled={!uploadFile || uploading} className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${uploading ? 'bg-slate-700 text-slate-500' : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-xl shadow-cyan-500/20 hover:scale-105'}`}>
                                {uploading ? 'Processing & Enriching with Mouser API...' : 'Start Analysis'}
                            </button>
                            <div className="relative flex py-2 items-center"><div className="flex-grow border-t border-slate-700"></div><span className="flex-shrink-0 mx-4 text-slate-500 text-xs uppercase">OR</span><div className="flex-grow border-t border-slate-700"></div></div>
                            <button onClick={async () => { setUploading(true); try { const res = await fetch(`${API_BASE}/engineering/bom/demo`, { method: 'POST' }); if (res.ok) { const result = await res.json(); await fetchBOMList(); setActiveBomId(result.bom_id); setActiveTab('bom'); } } finally { setUploading(false); } }} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-blue-400 border border-blue-500/30 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                                <FaList /> Load Demo BOM
                            </button>
                        </div>
                    </div>
                )}

                {/* GLOBAL RFQ MODAL */}
                <RFQModal
                    isOpen={showRfqModal}
                    onClose={() => setShowRfqModal(false)}
                    selectedItems={rfqSelectedItems}
                    mode={rfqMode}
                    distributor={rfqDistributor}
                />
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
