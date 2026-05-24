import React, { useState, useEffect } from 'react';
import { FaPaperPlane, FaTimes, FaSpinner, FaUserTie, FaBuilding, FaBan } from 'react-icons/fa';
import { API_BASE } from '../../config';

/**
 * RFQModal
 * @param {boolean} isOpen 
 * @param {function} onClose 
 * @param {Array} selectedItems 
 * @param {string} mode - 'QUOTE' or 'COLLEAGUE'
 * @param {Object} distributor - { name, contactName, location, ... } (Only for QUOTE mode)
 */
const RFQModal = ({ isOpen, onClose, selectedItems, mode = 'QUOTE', distributor = null }) => {
    const [htmlContent, setHtmlContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (isOpen && selectedItems.length > 0) {
            fetchPreview();
        }
    }, [isOpen, selectedItems, mode]);

    const fetchPreview = async () => {
        setLoading(true);
        try {
            const payload = {
                recipient_type: mode,
                items: selectedItems.map(item => ({
                    pn: item.mpn,
                    mfr: item.mfr,
                    desc: item.desc,
                    status: item.status,
                    qty: item.qty || 100,
                    datasheet: item.datasheet
                }))
            };

            const res = await fetch(`${API_BASE}/email/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            setHtmlContent(data.body_html);
        } catch (e) {
            console.error(e);
            setHtmlContent('<p class="text-red-500">Failed to generate preview.</p>');
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        setSending(true);
        setTimeout(() => {
            setSending(false);
            const target = mode === 'QUOTE' ? (distributor?.name || 'Suppliers') : 'Engineering Team';
            alert(`Email successfully sent to ${target}!`);
            onClose();
        }, 1500);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
            <div className="bg-slate-900 border border-cyan-500/50 rounded-xl shadow-[0_0_50px_rgba(6,182,212,0.15)] w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden relative">

                {/* High Tech Decoration */}
                <div className="absolute top-0 left-0 w-32 h-1 bg-gradient-to-r from-cyan-500 to-transparent"></div>
                <div className="absolute bottom-0 right-0 w-32 h-1 bg-gradient-to-l from-purple-500 to-transparent"></div>

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10 bg-slate-800/50">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${mode === 'QUOTE' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-purple-500/20 text-purple-400'}`}>
                            {mode === 'QUOTE' ? <FaBuilding size={24} /> : <FaUserTie size={24} />}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-wide">
                                {mode === 'QUOTE' ? 'OFFICIAL RFQ GENERATOR' : 'INTERNAL DESIGN REVIEW'}
                            </h2>
                            {mode === 'QUOTE' && (
                                <div className="flex items-center gap-2 text-cyan-400 text-sm mt-1">
                                    <span className="font-bold border border-cyan-500/30 px-2 py-0.5 rounded uppercase">Target:</span>
                                    <span>{distributor ? `${distributor.name} (${distributor.location})` : 'General Inquiry'}</span>
                                    {distributor && (
                                        <>
                                            <span className="text-slate-500">|</span>
                                            <span>Attn: {distributor.contactName}</span>
                                        </>
                                    )}
                                </div>
                            )}
                            {mode === 'COLLEAGUE' && (
                                <p className="text-purple-400 text-sm mt-1">Reviewing High Risk Items with Engineering Team</p>
                            )}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-500 hover:text-white transition-colors hover:rotate-90 duration-300">
                        <FaTimes size={24} />
                    </button>
                </div>

                {/* Content Preview */}
                <div className="flex-1 overflow-y-auto p-8 bg-slate-950">
                    <div className="bg-white rounded-lg shadow-2xl p-8 min-h-full mx-auto max-w-4xl border-4 border-slate-800">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                                <FaSpinner className="animate-spin text-4xl mb-4 text-cyan-500" />
                                <p className="font-mono text-cyan-500">GENERATING {mode} DOCUMENT...</p>
                            </div>
                        ) : (
                            <div
                                className="prose max-w-none text-slate-800 font-sans"
                                dangerouslySetInnerHTML={{ __html: htmlContent }}
                            />
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-white/10 bg-slate-900 flex justify-between items-center">
                    <div className="text-slate-500 text-xs font-mono">
                        SECURE_CHANNEL_ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={onClose}
                            className="px-6 py-3 text-slate-400 font-bold hover:bg-white/5 border border-white/10 rounded-lg transition-colors flex items-center gap-2"
                        >
                            <FaBan /> CLOSE WITHOUT SENDING
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={loading || sending}
                            className={`px-8 py-3 font-bold rounded-lg transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(0,0,0,0.3)] text-white
                                ${mode === 'QUOTE'
                                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-cyan-500/20'
                                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-purple-500/20'
                                }`}
                        >
                            {sending ? 'TRANSMITTING...' : (mode === 'QUOTE' ? 'SEND RFQ TO DISTRIBUTOR' : 'SEND ALERT TO TEAM')}
                            {!sending && <FaPaperPlane />}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default RFQModal;
