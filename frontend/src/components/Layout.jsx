import Sidebar from './Sidebar';

const Layout = ({ children, activeTab, onTabChange }) => {
    return (
        <div className="flex h-screen w-full bg-[#0b0c15] text-white overflow-hidden selection:bg-cyan-500/30">
            <div className="z-50 relative shrink-0">
                <Sidebar activeTab={activeTab} onTabChange={onTabChange} />
            </div>

            <main className="flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0b0c15] to-[#050608]">
                {/* Background Grid Effect */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

                <div className="relative h-full w-full overflow-y-auto custom-scrollbar p-6">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
