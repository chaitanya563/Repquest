import { AlertCircle, Clock, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Exercise, ExerciseDiagramKey } from '../types';

interface ExerciseGuideModalProps {
  exercise: Exercise;
  onClose: () => void;
}

function ExercisePostureDiagram({ diagramKey }: { diagramKey: ExerciseDiagramKey }) {
  // Crisp, licensed-free vector movement silhouettes showing key form posture
  const stroke = '#F4F7F2';
  const accent = '#B7FF00';
  const muted = '#384A3B';

  const renderFigure = () => {
    switch (diagramKey) {
      case 'squat':
        return (
          <>
            <line x1="20" y1="104" x2="180" y2="104" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <g className="animate-rq-guide-bob">
              <circle cx="96" cy="30" r="8" stroke={stroke} strokeWidth="3" fill="none" />
              {/* Spine upright */}
              <path d="M96 38 L86 68" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
              {/* Goblet/hands held forward */}
              <path d="M94 46 L112 52" stroke={accent} strokeWidth="3" strokeLinecap="round" />
              <rect x="112" y="45" width="9" height="14" rx="2.5" stroke={accent} strokeWidth="2" fill="none" />
              {/* Bent legs */}
              <path d="M86 68 L112 76 L104 102" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {/* Movement direction cue */}
              <path d="M56 44 L56 76 M50 70 L56 77 L62 70" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </>
        );
      case 'pushup':
        return (
          <>
            <line x1="20" y1="104" x2="180" y2="104" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            {/* Sturdy bench */}
            <rect x="122" y="68" width="44" height="8" rx="2" stroke={muted} strokeWidth="2" fill="#151F16" />
            <line x1="130" y1="76" x2="130" y2="104" stroke={muted} strokeWidth="2.5" />
            <line x1="158" y1="76" x2="158" y2="104" stroke={muted} strokeWidth="2.5" />
            <g className="animate-rq-guide-bob">
              {/* Straight body plank */}
              <circle cx="122" cy="36" r="7.5" stroke={stroke} strokeWidth="3" fill="none" />
              <path d="M115 43 L48 102" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
              {/* Supporting arm to bench */}
              <path d="M112 46 L130 68" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M100 50 L108 62" stroke={accent} strokeWidth="2" strokeDasharray="3 3" />
            </g>
          </>
        );
      case 'row':
        return (
          <>
            <line x1="20" y1="104" x2="180" y2="104" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <rect x="58" y="68" width="84" height="8" rx="2" stroke={muted} strokeWidth="2" fill="#151F16" />
            <line x1="66" y1="76" x2="66" y2="104" stroke={muted} strokeWidth="2.5" />
            <line x1="134" y1="76" x2="134" y2="104" stroke={muted} strokeWidth="2.5" />
            <circle cx="132" cy="40" r="7.5" stroke={stroke} strokeWidth="3" fill="none" />
            <path d="M124 44 L76 48" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M120 45 L128 68" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M76 48 L72 68 L52 68" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <g className="animate-rq-guide-bob">
              <path d="M112 46 L104 72" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
              <rect x="97" y="72" width="14" height="7" rx="2" stroke={accent} strokeWidth="2" fill="none" />
            </g>
          </>
        );
      case 'dead-bug':
        return (
          <>
            <line x1="20" y1="98" x2="180" y2="98" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <circle cx="56" cy="84" r="7" stroke={stroke} strokeWidth="3" fill="none" />
            <path d="M64 89 L116 90" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            {/* Vertical arm & bent leg */}
            <path d="M78 88 L78 52" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            <path d="M116 90 L116 62 L144 62" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Opposite extending arc */}
            <path d="M84 88 L50 62" stroke={stroke} strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round" />
            <path d="M116 90 L158 78" stroke={stroke} strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round" />
          </>
        );
      case 'plank':
        return (
          <>
            <line x1="20" y1="98" x2="180" y2="98" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <circle cx="144" cy="64" r="7.5" stroke={stroke} strokeWidth="3" fill="none" />
            <path d="M135 69 L44 94" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M134 71 L134 94 L152 94" stroke={accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <line x1="66" y1="74" x2="118" y2="60" stroke={accent} strokeWidth="2" strokeDasharray="4 4" />
          </>
        );
      case 'bridge':
        return (
          <>
            <line x1="20" y1="98" x2="180" y2="98" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <circle cx="48" cy="88" r="7" stroke={stroke} strokeWidth="3" fill="none" />
            <g className="animate-rq-guide-bob">
              <path d="M56 92 L106 60 L138 66 L146 95" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M106 46 L106 32 M100 38 L106 31 L112 38" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </>
        );
      case 'press':
      case 'pulldown':
      case 'chest-press':
      case 'curl':
        return (
          <>
            <line x1="20" y1="104" x2="180" y2="104" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <circle cx="100" cy="38" r="8" stroke={stroke} strokeWidth="3" fill="none" />
            <path d="M100 46 L100 80" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M100 80 L84 102 M100 80 L116 102" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
            <g className="animate-rq-guide-bob">
              {diagramKey === 'curl' ? (
                <>
                  <path d="M100 54 L80 68 L76 48" stroke={accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M100 54 L120 68 L124 48" stroke={accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </>
              ) : (
                <>
                  <path d="M74 52 L100 52 L126 52" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
                  <path d="M74 52 L74 26 M126 52 L126 26" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
                  <line x1="60" y1="26" x2="140" y2="26" stroke={accent} strokeWidth="3" strokeLinecap="round" />
                </>
              )}
            </g>
          </>
        );
      case 'wall-sit':
        return (
          <>
            <line x1="64" y1="20" x2="64" y2="104" stroke={muted} strokeWidth="4" strokeLinecap="round" />
            <line x1="20" y1="104" x2="180" y2="104" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <circle cx="76" cy="36" r="7.5" stroke={stroke} strokeWidth="3" fill="none" />
            <path d="M74 44 L74 72 L108 72 L108 102" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x="74" y="64" width="8" height="8" stroke={accent} strokeWidth="1.5" fill="none" />
          </>
        );
      default:
        return (
          <>
            <line x1="20" y1="104" x2="180" y2="104" stroke={muted} strokeWidth="2" strokeLinecap="round" />
            <g className="animate-rq-guide-bob">
              <circle cx="100" cy="28" r="8" stroke={stroke} strokeWidth="3" fill="none" />
              <path d="M100 36 L100 72" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M100 72 L84 102 M100 72 L116 102" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
              <path d="M100 46 L74 58 M100 46 L126 36" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
            </g>
          </>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-[#050706] border border-[#1E2920] p-3">
      <svg
        viewBox="0 0 200 116"
        className="w-full h-[126px]"
        role="img"
        aria-label={`Simplified posture guide for ${diagramKey}`}
      >
        {renderFigure()}
      </svg>
      <p className="text-[11px] text-[#A4AEA5] text-center mt-1">
        Posture reference diagram · Lime highlights active movement
      </p>
    </div>
  );
}

export function ExerciseGuideModal({ exercise, onClose }: ExerciseGuideModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[398px] rounded-[26px] bg-[#0E1410] border border-[#263428] max-h-[88dvh] overflow-y-auto no-scrollbar p-4 space-y-4 shadow-2xl animate-rq-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#B7FF00]">
              How to perform · {exercise.target}
            </p>
            <h2
              id="exercise-guide-title"
              className="text-xl font-extrabold text-[#F4F7F2] leading-snug mt-0.5 break-words"
            >
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form guide"
            className="w-10 h-10 rounded-full bg-[#151F16] border border-[#243225] text-[#F4F7F2] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Demonstration */}
        <ExercisePostureDiagram diagramKey={exercise.diagramKey} />

        {/* Sets / Reps / Rest summary */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#151F16] p-2.5 text-center">
            <p className="text-[10px] font-semibold text-[#A4AEA5]">Sets</p>
            <p className="text-sm font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
              {exercise.sets}
            </p>
          </div>
          <div className="rounded-xl bg-[#151F16] p-2.5 text-center">
            <p className="text-[10px] font-semibold text-[#A4AEA5]">Reps</p>
            <p className="text-sm font-extrabold text-[#F4F7F2] tabular-nums mt-0.5 truncate">
              {exercise.reps}
            </p>
          </div>
          <div className="rounded-xl bg-[#151F16] p-2.5 text-center">
            <p className="text-[10px] font-semibold text-[#A4AEA5] inline-flex items-center gap-1 justify-center">
              <Clock className="w-2.5 h-2.5 text-[#B7FF00]" />
              Rest
            </p>
            <p className="text-sm font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
              {exercise.restSeconds}s
            </p>
          </div>
        </div>

        {/* Step-by-step instructions */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-[#F4F7F2]">Step-by-step technique</h3>
          <ol className="space-y-1.5 text-[13px] text-[#F4F7F2]/88 leading-relaxed list-decimal list-inside">
            {exercise.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Common mistakes */}
        <div className="rounded-2xl bg-[#151F16] border border-[#223023] p-3.5 space-y-1.5">
          <h3 className="text-xs font-bold text-[#B7FF00] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2.3} />
            Common mistakes to avoid
          </h3>
          <ul className="space-y-1 text-xs text-[#A4AEA5] leading-relaxed">
            {exercise.commonMistakes.map((mistake, i) => (
              <li key={i}>· {mistake}</li>
            ))}
          </ul>
        </div>

        {/* Easier alternative */}
        <div className="rounded-2xl bg-[#050706] border border-[#1E2920] p-3.5 space-y-1">
          <h3 className="text-xs font-bold text-[#F4F7F2] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#B7FF00] shrink-0" strokeWidth={2.2} />
            Easier alternative
          </h3>
          <p className="text-xs text-[#A4AEA5] leading-relaxed">
            {exercise.easierAlternative}
          </p>
        </div>

        {/* Safety note */}
        <div className="rounded-2xl bg-[#151F16]/60 border border-[#1E2920] p-3.5 space-y-1">
          <h3 className="text-xs font-bold text-[#F4F7F2] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B7FF00] shrink-0" strokeWidth={2.2} />
            Safety tip
          </h3>
          <p className="text-xs text-[#A4AEA5] leading-relaxed">
            {exercise.safetyTip}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-12 rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] text-[#050706] text-sm font-extrabold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
