import {
    ChevronDown,
    ArrowLeftRight,
    BookOpen,
    List,
    Sword,
    RefreshCw,
    Bookmark,
    FileText,
    MessageCircle,
    Plus,
    Highlighter,
    Image
} from 'lucide-react';

export type MicroButtonAction = 'deepen' | 'widen' | 'ground' | 'examples' | 'challenge' | 'transversal' | 'keep' | 'annotate' | 'chat' | 'addBlock' | 'highlight' | 'addImage';

interface MicroButtonsProps {
    position: { x: number; y: number };
    onAction: (action: MicroButtonAction) => void;
}

const actions: { id: MicroButtonAction; icon: any; label: string; color?: string; separator?: boolean }[] = [
    { id: 'deepen', icon: ChevronDown, label: 'Deepen' },
    { id: 'widen', icon: ArrowLeftRight, label: 'Widen' },
    { id: 'ground', icon: BookOpen, label: 'Ground', color: 'text-amber-400 hover:text-amber-300' },
    { id: 'examples', icon: List, label: 'Examples', color: 'text-emerald-400 hover:text-emerald-300' },
    { id: 'challenge', icon: Sword, label: 'Challenge' },
    { id: 'transversal', icon: RefreshCw, label: 'Transversal' },
    { id: 'highlight', icon: Highlighter, label: 'Highlight', color: 'text-yellow-400 hover:text-yellow-300', separator: true },
    { id: 'keep', icon: Bookmark, label: 'Keep', color: 'text-amber-400 hover:text-amber-300' },
    { id: 'annotate', icon: FileText, label: 'Annotate', color: 'text-blue-400 hover:text-blue-300' },
    { id: 'chat', icon: MessageCircle, label: 'Chat', color: 'text-purple-400 hover:text-purple-300' },
    { id: 'addBlock', icon: Plus, label: 'Add Block Below', color: 'text-green-400 hover:text-green-300', separator: true },
    { id: 'addImage', icon: Image, label: 'Add Image', color: 'text-cyan-400 hover:text-cyan-300' },
];


export const MicroButtons = ({ position, onAction }: MicroButtonsProps) => {
    return (
        <div
            data-microbuttons
            className="fixed z-50 flex items-center gap-1 p-1 bg-bg-elevated/95 backdrop-blur-xl border border-border-medium rounded-lg shadow-2xl animate-fade-in"
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                transform: 'translate(-50%, -120%)'
            }}
            onMouseDown={(e) => e.stopPropagation()}
        >
            {actions.map((action) => {
                const Icon = action.icon;
                return (
                    <div key={action.id} className="flex items-center">
                        {/* Separator before certain buttons */}
                        {action.separator && (
                            <div className="w-px h-5 bg-border-medium mx-1" />
                        )}
                        <button
                            onClick={() => onAction(action.id)}
                            className={`p-2 rounded-md transition-all group relative ${action.color
                                ? action.color
                                : 'text-text-secondary hover:text-accent-primary hover:bg-accent-primary/10'
                                }`}
                            title={action.label}
                        >
                            <Icon size={16} />

                            {/* Label Tooltip */}
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-bg-surface border border-border-subtle rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                {action.label}
                            </span>
                        </button>
                    </div>
                );
            })}
        </div>
    );
};
