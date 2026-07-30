import { BookOpen, Crosshair, FlaskConical, Layers3, Microscope, Scale, Sparkles } from 'lucide-react';
import { expansionActions, type ExpansionAction } from '../types/gemini';

const actionMeta: Record<ExpansionAction, { label: string; icon: typeof Sparkles }> = {
    deepen: { label: 'Deepen', icon: Microscope },
    concretize: { label: 'Concretize', icon: Sparkles },
    trace: { label: 'Trace', icon: Layers3 },
    probe: { label: 'Probe', icon: FlaskConical },
    ground: { label: 'Ground', icon: BookOpen },
    challenge: { label: 'Challenge', icon: Scale },
    'cross-scale': { label: 'Cross-scale', icon: Crosshair },
};

export const MicroButtons = ({
    position,
    onAction,
}: {
    position: { x: number; y: number };
    onAction: (action: ExpansionAction) => void;
}) => (
    <div
        data-microbuttons
        className="microbutton-bar"
        style={{ left: position.x, top: position.y, transform: 'translate(-50%, -120%)' }}
        onMouseDown={(event) => event.stopPropagation()}
    >
        {expansionActions.map((action) => {
            const { label, icon: Icon } = actionMeta[action];
            return <button key={action} onClick={() => onAction(action)} title={label}><Icon size={15} /><span>{label}</span></button>;
        })}
    </div>
);

