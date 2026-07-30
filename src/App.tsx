import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ContentArea } from './components/ContentArea';
import { ContextPanel } from './components/ContextPanel';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useRouteSync } from './hooks/useRouteSync';
import { useNavigationStore } from './stores/navigationStore';
import { useThemeStore } from './stores/themeStore';

function App() {
    const { theme } = useThemeStore();
    const hydrated = useNavigationStore((state) => state._hasHydrated);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [contextOpen, setContextOpen] = useState(false);
    useRouteSync();

    useEffect(() => {
        document.documentElement.classList.remove('light', 'dark');
        document.documentElement.classList.add(theme);
    }, [theme]);

    if (!hydrated) return <div className="h-screen grid place-items-center bg-bg-primary text-text-muted">Opening the atlas…</div>;

    return (
        <div className="h-screen flex flex-col bg-bg-primary text-text-primary overflow-hidden">
            <TopBar onToggleSidebar={() => setSidebarOpen(true)} onToggleContext={() => setContextOpen(true)} />
            <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)_300px]">
                <aside className="hidden md:block border-r border-border-subtle bg-bg-secondary min-h-0">
                    <Sidebar />
                </aside>
                <main className="overflow-y-auto min-w-0" id="main-content"><ContentArea /></main>
                <aside className="hidden xl:block border-l border-border-subtle bg-bg-secondary min-h-0">
                    <ContextPanel />
                </aside>
            </div>

            {sidebarOpen && (
                <div className="mobile-overlay md:hidden" role="dialog" aria-modal="true" aria-label="Atlas navigation">
                    <div className="mobile-drawer left"><button className="drawer-close" onClick={() => setSidebarOpen(false)}><X size={18} /></button><Sidebar onNavigate={() => setSidebarOpen(false)} /></div>
                    <button className="overlay-dismiss" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />
                </div>
            )}
            {contextOpen && (
                <div className="mobile-overlay xl:hidden" role="dialog" aria-modal="true" aria-label="Page context">
                    <button className="overlay-dismiss" onClick={() => setContextOpen(false)} aria-label="Close context" />
                    <div className="mobile-drawer right"><button className="drawer-close" onClick={() => setContextOpen(false)}><X size={18} /></button><ContextPanel onNavigate={() => setContextOpen(false)} /></div>
                </div>
            )}
        </div>
    );
}

export default App;
