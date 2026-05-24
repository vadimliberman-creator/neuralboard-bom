import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MENU_SECTIONS } from '../data/navigationConfig';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa';

const Sidebar = ({ activeTab, onTabChange }) => {
    // Initialize with the first section open by default
    const [openSections, setOpenSections] = useState({
        general: true,
        component_engineering: true,
        engineering: false
    });

    const toggleSection = (sectionId) => {
        setOpenSections(prev => ({
            ...prev,
            [sectionId]: !prev[sectionId]
        }));
    };

    return (
        <div className="h-full w-64 bg-slate-900/50 backdrop-blur-xl border-r border-white/10 flex flex-col p-4 shadow-2xl overflow-y-auto custom-scrollbar">
            <div className="mb-8 flex flex-col gap-1 px-2 flex-shrink-0">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">System</span>
                <div className="flex items-center gap-2">
                    {/* Status Indicator Green/Red */}
                    <div className="w-3 h-3 rounded-sm bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-200 tracking-wider">
                        ONLINE
                    </h1>
                </div>
            </div>

            <nav className="flex-1 space-y-4">
                {MENU_SECTIONS.map((section) => (
                    <div key={section.id} className="space-y-1">
                        {section.title && section.title !== '' && (
                            <button
                                onClick={() => toggleSection(section.id)}
                                className="w-full flex items-center justify-between px-2 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider hover:text-cyan-400 transition-colors"
                            >
                                <span>{section.title}</span>
                                {openSections[section.id] ? <FaChevronDown /> : <FaChevronRight />}
                            </button>
                        )}

                        <AnimatePresence initial={false}>
                            {openSections[section.id] && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                    className="overflow-hidden space-y-1"
                                >
                                    {section.items.length > 0 ? (
                                        section.items.map((item) => {
                                            const isActive = activeTab === item.id;
                                            return (
                                                <motion.button
                                                    key={item.id}
                                                    onClick={() => onTabChange(item.id)}
                                                    whileHover={{ scale: 1.02, x: 5 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 relative overflow-hidden group ${isActive
                                                        ? 'bg-gradient-to-r from-blue-600/20 to-cyan-400/10 border border-cyan-500/30 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                                                        : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
                                                        }`}
                                                >
                                                    <item.icon className={`text-xl ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-white'}`} />
                                                    <span className="text-sm font-medium">{item.label}</span>

                                                    {isActive && (
                                                        <motion.div
                                                            layoutId="activeGlow"
                                                            className="absolute inset-0 bg-blue-400/10 pointer-events-none"
                                                            initial={false}
                                                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                                        />
                                                    )}
                                                </motion.button>
                                            );
                                        })
                                    ) : (
                                        <div className="px-4 py-2 text-xs text-slate-600 italic">
                                            No modules available
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </nav>

            <div className="mt-auto px-4 py-4 border-t border-white/5 flex-shrink-0">
                <div className="text-xs text-slate-500 font-mono">
                    SYSTEM: ONLINE<br />
                    V 1.1.0
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
