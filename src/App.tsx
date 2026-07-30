import { useEffect, useState } from 'react';
import { cn } from './utils/cn';
import { useThemeStore } from './stores/themeStore';
import { useNavigationStore } from './stores/navigationStore';
import { useRouteSync } from './hooks/useRouteSync';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ContentArea } from './components/ContentArea';
import { ContextPanel } from './components/ContextPanel';

function App() {
    const { theme } = useThemeStore();
    const hasHydrated = useNavigationStore((state) => state._hasHydrated);

    useRouteSync();

    const [sidebarWidth, setSidebarWidth] = useState(256);
    const [contextWidth, setContextWidth] = useState(320);
    const [isDragging, setIsDragging] = useState<'left' | 'right' | null>(null);

    useEffect(() => {
        document.documentElement.classList.remove('light', 'dark');
        document.documentElement.classList.add(theme);
    }, [theme]);

    // Load saved widths
    useEffect(() => {
        const savedSidebar = localStorage.getItem('sidebar-width');
        const savedContext = localStorage.getItem('context-width');
        if (savedSidebar) setSidebarWidth(parseInt(savedSidebar, 10));
        if (savedContext) setContextWidth(parseInt(savedContext, 10));
    }, []);

    // Handle resize dragging
    useEffect(() => {
        if (isDragging === null) return;

        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging === 'left') {
                const newWidth = Math.max(180, Math.min(400, e.clientX));
                setSidebarWidth(newWidth);
            } else if (isDragging === 'right') {
                const maxWidth = Math.min(500, window.innerWidth * 0.4);
                const newWidth = Math.max(250, Math.min(maxWidth, window.innerWidth - e.clientX));
                setContextWidth(newWidth);
            }
        };

        const handleMouseUp = () => {
            setIsDragging(null);
            localStorage.setItem('sidebar-width', sidebarWidth.toString());
            localStorage.setItem('context-width', contextWidth.toString());
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, sidebarWidth, contextWidth]);

    if (!hasHydrated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg-primary">
                <div className="text-text-muted animate-pulse">Loading...</div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-bg-primary text-text-primary overflow-hidden pb-2">
            {/* Top Bar */}
            <TopBar />

            {/* Main Layout */}
            <div className="flex-1 flex min-h-0">
                {/* Left Sidebar */}
                <aside
                    className="bg-bg-secondary border-r border-border-subtle overflow-y-auto flex-shrink-0"
                    style={{ width: sidebarWidth }}
                >
                    <Sidebar />
                </aside>

                {/* Left Resize Handle */}
                <div
                    className={cn(
                        "w-1.5 flex-shrink-0 cursor-col-resize group relative transition-colors",
                        isDragging === 'left' ? "bg-accent-primary/40" : "bg-border-subtle hover:bg-accent-primary/30"
                    )}
                    onMouseDown={() => setIsDragging('left')}
                >
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-border-medium group-hover:bg-accent-primary transition-colors" />
                </div>

                {/* Main Content */}
                <main className="flex-1 min-w-0 overflow-y-auto">
                    <ContentArea />
                </main>

                {/* Right Resize Handle */}
                <div
                    className={cn(
                        "w-1.5 flex-shrink-0 cursor-col-resize group relative transition-colors",
                        isDragging === 'right' ? "bg-accent-primary/40" : "bg-border-subtle hover:bg-accent-primary/30"
                    )}
                    onMouseDown={() => setIsDragging('right')}
                >
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-border-medium group-hover:bg-accent-primary transition-colors" />
                </div>

                {/* Right Context Panel */}
                <aside
                    className="bg-bg-secondary border-l border-border-subtle overflow-hidden flex-shrink-0"
                    style={{ width: contextWidth }}
                >
                    <ContextPanel />
                </aside>
            </div>
        </div>
    );
}

export default App;
