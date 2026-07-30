import { Network, FlaskConical, Map, Menu, PanelRight } from 'lucide-react';
import { getCategoryById, getItemById } from '../data';
import { useNavigationStore } from '../stores/navigationStore';

interface TopBarProps {
    onToggleSidebar?: () => void;
    onToggleContext?: () => void;
}

export const TopBar = ({ onToggleSidebar, onToggleContext }: TopBarProps) => {
    const navigation = useNavigationStore();
    const category = navigation.categoryId ? getCategoryById(navigation.categoryId) : undefined;
    const page = navigation.itemId ? getItemById(navigation.itemId) : undefined;
    const labPage = getItemById('field-lab/the-three-scenario-simulator');

    return (
        <header className="h-14 shrink-0 border-b border-border-subtle bg-bg-primary/92 backdrop-blur-xl flex items-center px-3 md:px-5 gap-3 z-40">
            <button className="md:hidden p-2 text-text-secondary" onClick={onToggleSidebar} aria-label="Open atlas navigation">
                <Menu size={18} />
            </button>
            <button className="flex items-center gap-2 min-w-0" onClick={navigation.setMasterIndex}>
                <span className="w-7 h-7 rounded-full border border-accent-tertiary/50 grid place-items-center bg-accent-tertiary/10">
                    <Map size={15} className="text-accent-tertiary" />
                </span>
                <span className="hidden sm:block text-sm font-semibold tracking-tight">World-Answerable Agency</span>
            </button>
            <div className="hidden lg:flex items-center gap-2 text-xs text-text-muted min-w-0">
                {category && <><span>/</span><span>{category.name}</span></>}
                {page && <><span>/</span><span className="truncate max-w-[330px] text-text-secondary">{page.title}</span></>}
            </div>
            <nav className="ml-auto flex items-center gap-1" aria-label="Primary views">
                <button onClick={navigation.setMasterIndex} className="atlas-top-action">
                    <Map size={15} /><span className="hidden sm:inline">Atlas</span>
                </button>
                <button onClick={navigation.setItemGraph} className="atlas-top-action">
                    <Network size={15} /><span className="hidden sm:inline">Relations</span>
                </button>
                <button
                    onClick={() => labPage && (navigation.setCategory(labPage.categoryId), navigation.setItem(labPage.id))}
                    className="atlas-top-action"
                >
                    <FlaskConical size={15} /><span className="hidden sm:inline">Lab</span>
                </button>
                <button className="xl:hidden atlas-top-action" onClick={onToggleContext} aria-label="Open context panel">
                    <PanelRight size={16} />
                </button>
            </nav>
        </header>
    );
};
