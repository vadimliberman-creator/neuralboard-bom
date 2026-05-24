import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaEnvelope, FaFilePdf, FaTimes, FaPaperPlane, FaExclamationTriangle } from 'react-icons/fa';

const ActionDrawer = ({ selectedItems = [], onAction, onClose }) => {
    // If no items are selected, don't show the drawer at all
    if (!selectedItems || selectedItems.length === 0) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="fixed bottom-0 left-64 right-0 z-40 bg-slate-900 border-t border-purple-500/30 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] p-6"
            >
                <div className="max-w-7xl mx-auto flex items-center justify-between">

                    {/* Status Info */}
                    <div className="flex items-center gap-6">
                        <div className="bg-purple-600 rounded-full w-10 h-10 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/40 animate-pulse-slow">
                            {selectedItems.length}
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-lg">Items Selected</h3>
                            <p className="text-slate-400 text-sm">Select 'Add to Mail' or 'Add to Alert' to proceed.</p>
                        </div>
                    </div>

                    {/* Actions Toolbar */}
                    <div className="flex items-center gap-4">

                        {/* Add to Mail Actions */}
                        <button
                            onClick={() => onAction(selectedItems, 'addToMail')}
                            className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg hover:shadow-purple-500/25"
                        >
                            <FaEnvelope /> Add to Mail
                        </button>

                        {/* Add to Alert Action */}
                        <button
                            onClick={() => onAction(selectedItems, 'addToAlert')}
                            className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg hover:shadow-red-500/25"
                        >
                            <FaExclamationTriangle /> Add to Alert
                        </button>

                        {/* Add Both */}
                        <button
                            onClick={() => onAction(selectedItems, 'addBoth')}
                            className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all border border-white/5"
                        >
                            <FaPaperPlane /> Add to Both
                        </button>

                    </div>

                    {/* Close/Clear */}
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-500 hover:text-white transition-colors"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default ActionDrawer;
