import {
  Award,
  Check,
  Compass,
  Download,
  Edit3,
  Flame,
  Heart,
  Lock,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { BADGES, CHARACTERS } from '../data/gameData';
import type { AppState, BadgeDef, CharacterDef, FitnessGoal } from '../types';
import {
  formatShortDate,
  getCharacterUnlockProgress,
  getGoalLabel,
  getLevelInfo,
} from '../utils/storage';
import { ArtworkImage } from './ArtworkImage';

interface ProfileScreenProps {
  state: AppState;
  onEquipCharacter: (charId: string) => void;
  onUpdateProfile: (updates: { name?: string; goal?: FitnessGoal; weeklyTarget?: number; soundEnabled?: boolean }) => void;
  onResetAll: () => void;
}

function BadgeIcon({ iconKey, active }: { iconKey: BadgeDef['iconKey']; active: boolean }) {
  const cls = `w-5 h-5 ${active ? 'text-[#B7FF00]' : 'text-[#A4AEA5]/50'}`;
  switch (iconKey) {
    case 'flame':
      return <Flame className={cls} strokeWidth={2} />;
    case 'shield':
      return <Shield className={cls} strokeWidth={2} />;
    case 'heart':
      return <Heart className={cls} strokeWidth={2} />;
    case 'swords':
      return <Swords className={cls} strokeWidth={2} />;
    case 'sparkles':
      return <Sparkles className={cls} strokeWidth={2} />;
    case 'compass':
      return <Compass className={cls} strokeWidth={2} />;
  }
}

export function ProfileScreen({
  state,
  onEquipCharacter,
  onUpdateProfile,
  onResetAll,
}: ProfileScreenProps) {
  const [inspectChar, setInspectChar] = useState<CharacterDef | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(state.profile.name);
  const [draftGoal, setDraftGoal] = useState<FitnessGoal>(state.profile.goal);
  const [draftTarget, setDraftTarget] = useState(state.profile.weeklyTarget);
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const levelInfo = getLevelInfo(state.xp);
  const activeChar =
    CHARACTERS.find((c) => c.id === state.profile.activeCharacterId) ?? CHARACTERS[0];

  const handleSaveEdit = () => {
    const trimmed = draftName.trim();
    onUpdateProfile({
      name: trimmed.length > 0 ? trimmed.slice(0, 18) : 'Traveler',
      goal: draftGoal,
      weeklyTarget: draftTarget,
    });
    setEditingProfile(false);
  };

  const handleExport = async () => {
    const payload = JSON.stringify(state, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      setExportNotice('Progress JSON copied to clipboard.');
    } catch {
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'repquest-progress.json';
      a.click();
      URL.revokeObjectURL(url);
      setExportNotice('Downloaded repquest-progress.json.');
    }
    window.setTimeout(() => setExportNotice(null), 3000);
  };

  return (
    <div className="px-3.5 sm:px-4 pt-5 pb-32 space-y-6 animate-rq-fade-up overflow-x-clip">
      {/* Header */}
      <header className="px-1 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#A4AEA5] truncate">
            {getGoalLabel(state.profile.goal)}
          </p>
          <h1 className="text-[24px] sm:text-[26px] font-extrabold tracking-tight text-[#F4F7F2] truncate">
            {state.profile.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraftName(state.profile.name);
            setDraftGoal(state.profile.goal);
            setDraftTarget(state.profile.weeklyTarget);
            setEditingProfile(true);
          }}
          className="h-10 px-3 rounded-xl bg-[#0E1410] border border-[#1E2920] text-[#F4F7F2] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#B7FF00]/50 transition-colors shrink-0 whitespace-nowrap"
        >
          <Edit3 className="w-3.5 h-3.5 text-[#B7FF00]" />
          Edit
        </button>
      </header>

      {/* Level & Stats Card */}
      <section className="rounded-[24px] bg-[#0E1410] border border-[#1E2920] p-3.5 space-y-4">
        <div className="flex items-center gap-3">
          <ArtworkImage
            src={activeChar.image}
            alt={activeChar.name}
            fallbackLabel={activeChar.name}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover object-top shrink-0"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-[11px] font-semibold text-[#B7FF00] truncate">
              {levelInfo.tierName} Tier · Level {levelInfo.level}
            </p>
            <p className="text-base sm:text-lg font-extrabold text-[#F4F7F2] truncate">
              {activeChar.name} · {activeChar.title}
            </p>
            <div
              className="h-2 w-full rounded-full bg-[#151F16] overflow-hidden"
              role="progressbar"
              aria-valuenow={levelInfo.xpInLevel}
              aria-valuemin={0}
              aria-valuemax={levelInfo.xpForNextLevel}
              aria-label="Hero XP progress"
            >
              <div
                className="h-full rounded-full bg-[#B7FF00] transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <p className="text-[10px] text-[#A4AEA5] tabular-nums">
              {levelInfo.xpInLevel} / {levelInfo.xpForNextLevel} XP to Level {levelInfo.level + 1}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-[#151F16] p-2.5 text-center min-w-0">
            <p className="text-[10px] font-semibold text-[#A4AEA5] truncate">Workouts</p>
            <p className="text-lg sm:text-xl font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
              {state.totalWorkouts}
            </p>
          </div>
          <div className="rounded-2xl bg-[#151F16] p-2.5 text-center min-w-0">
            <p className="text-[10px] font-semibold text-[#A4AEA5] truncate">Total XP</p>
            <p className="text-lg sm:text-xl font-extrabold text-[#B7FF00] tabular-nums mt-0.5">
              {state.xp}
            </p>
          </div>
          <div className="rounded-2xl bg-[#151F16] p-2.5 text-center min-w-0">
            <p className="text-[10px] font-semibold text-[#A4AEA5] truncate">Active Days</p>
            <p className="text-lg sm:text-xl font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
              {state.completedDays.length}
            </p>
          </div>
        </div>
      </section>

      {/* Character Collection (strictly responsive 320px–430px) */}
      <section className="space-y-3" aria-label="Character collection">
        <div className="flex items-baseline justify-between px-1 gap-2">
          <h2 className="text-[17px] sm:text-[18px] font-extrabold text-[#F4F7F2] truncate">
            Character Collection
          </h2>
          <span className="text-xs font-bold text-[#B7FF00] tabular-nums shrink-0">
            {state.unlockedCharacterIds.length} / {CHARACTERS.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {CHARACTERS.map((char) => {
            const prog = getCharacterUnlockProgress(char, state);
            const isEquipped = state.profile.activeCharacterId === char.id;
            const pct =
              prog.target > 0
                ? Math.min(100, Math.round((prog.current / prog.target) * 100))
                : 0;

            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setInspectChar(char)}
                className={`w-full min-w-0 text-left rounded-[20px] overflow-hidden border transition-all flex flex-col ${
                  isEquipped
                    ? 'bg-[#151F16] border-[#B7FF00]'
                    : 'bg-[#0E1410] border-[#1E2920] hover:border-[#2C3C2E]'
                }`}
              >
                <div className="relative aspect-square w-full bg-[#050706] overflow-hidden">
                  <ArtworkImage
                    src={char.image}
                    alt={char.name}
                    fallbackLabel={char.name}
                    className={`w-full h-full object-cover object-top ${
                      prog.unlocked ? '' : 'opacity-35 grayscale'
                    }`}
                  />
                  {!prog.unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#050706]/35">
                      <div className="w-9 h-9 rounded-full bg-[#0E1410]/90 border border-[#2C3C2E] flex items-center justify-center">
                        <Lock className="w-4 h-4 text-[#A4AEA5]" strokeWidth={2.2} />
                      </div>
                    </div>
                  )}
                  {isEquipped && (
                    <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#B7FF00] text-[#050706] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                  )}
                </div>

                <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-1 min-w-0">
                      <h3 className="text-[13px] font-extrabold text-[#F4F7F2] truncate">
                        {char.name}
                      </h3>
                      <span className="text-[10px] font-semibold text-[#A4AEA5] shrink-0">
                        {char.tier}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A4AEA5] truncate">{char.title}</p>
                  </div>

                  {prog.unlocked ? (
                    <p className="text-[11px] font-semibold text-[#B7FF00] truncate">
                      {isEquipped ? 'Active hero' : 'Tap to equip'}
                    </p>
                  ) : (
                    <div className="space-y-1 pt-0.5 min-w-0">
                      <div className="h-1.5 w-full rounded-full bg-[#151F16] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#B7FF00]/80"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-[#A4AEA5] tabular-nums leading-snug break-words">
                        {prog.current}/{prog.target} · {char.unlockDescription}
                      </p>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-3" aria-label="Badges">
        <div className="flex items-baseline justify-between px-1 gap-2">
          <h2 className="text-[17px] sm:text-[18px] font-extrabold text-[#F4F7F2]">Badges</h2>
          <span className="text-xs font-bold text-[#A4AEA5] tabular-nums shrink-0">
            {state.unlockedBadgeIds.length} / {BADGES.length} earned
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {BADGES.map((badge) => {
            const earned = state.unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`min-w-0 rounded-2xl p-3 border space-y-1.5 ${
                  earned
                    ? 'bg-[#151F16] border-[#B7FF00]/35'
                    : 'bg-[#0E1410] border-[#1E2920] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <BadgeIcon iconKey={badge.iconKey} active={earned} />
                  {earned ? (
                    <Award className="w-3.5 h-3.5 text-[#B7FF00]" strokeWidth={2.3} />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#A4AEA5]/50" strokeWidth={2} />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-extrabold text-[#F4F7F2] break-words">{badge.name}</h3>
                  <p className="text-[10px] text-[#A4AEA5] leading-snug mt-0.5 break-words">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workout History */}
      <section className="space-y-3" aria-label="Workout history">
        <h2 className="text-[18px] font-extrabold text-[#F4F7F2] px-1">Workout History</h2>
        {state.history.length === 0 ? (
          <div className="rounded-2xl bg-[#0E1410] border border-[#1E2920] p-5 text-center space-y-1">
            <p className="text-sm font-bold text-[#F4F7F2]">No workouts logged yet</p>
            <p className="text-xs text-[#A4AEA5]">
              Complete your first quest to start building your legend.
            </p>
          </div>
        ) : (
          <div className="rounded-[24px] bg-[#0E1410] border border-[#1E2920] divide-y divide-[#1E2920]">
            {state.history.slice(0, 12).map((entry) => (
              <div key={entry.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#F4F7F2] truncate">{entry.title}</p>
                  <p className="text-[11px] text-[#A4AEA5] tabular-nums mt-0.5 truncate">
                    {formatShortDate(entry.dateIso)}
                    {entry.durationMinutes ? ` · ${entry.durationMinutes} min` : ''}
                    {entry.type === 'confidence' ? ' · Confidence mission' : ''}
                    {entry.note ? ` · ${entry.note}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-xs font-extrabold tabular-nums ${
                      entry.xpEarned > 0 ? 'text-[#B7FF00]' : 'text-[#A4AEA5]'
                    }`}
                  >
                    {entry.xpEarned > 0 ? `+${entry.xpEarned} XP` : 'Logged'}
                  </p>
                  {entry.bossDamage > 0 && (
                    <p className="text-[10px] font-semibold text-[#A4AEA5] tabular-nums">
                      -{entry.bossDamage} HP
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Local Controls */}
      <section className="rounded-[24px] bg-[#0E1410] border border-[#1E2920] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#F4F7F2]">Preferences & Local Data</h2>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2.5 text-sm text-[#F4F7F2]">
            {state.profile.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#B7FF00]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#A4AEA5]" />
            )}
            <span>Rest timer chime</span>
          </div>
          <button
            type="button"
            onClick={() => onUpdateProfile({ soundEnabled: !state.profile.soundEnabled })}
            className={`h-9 px-3.5 rounded-xl text-xs font-bold transition-colors ${
              state.profile.soundEnabled
                ? 'bg-[#B7FF00] text-[#050706]'
                : 'bg-[#151F16] text-[#A4AEA5] border border-[#243225]'
            }`}
          >
            {state.profile.soundEnabled ? 'On' : 'Off'}
          </button>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="flex-1 h-11 rounded-xl bg-[#151F16] border border-[#243225] text-[#F4F7F2] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-[#B7FF00]/40 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Save
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="h-11 px-4 rounded-xl bg-[#151F16] border border-[#243225] text-[#A4AEA5] hover:text-[#F4F7F2] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
        {exportNotice && (
          <p className="text-xs text-[#B7FF00] font-medium">{exportNotice}</p>
        )}
      </section>

      {/* Character Inspect Modal */}
      {inspectChar && (() => {
        const prog = getCharacterUnlockProgress(inspectChar, state);
        const equipped = state.profile.activeCharacterId === inspectChar.id;
        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-[398px] rounded-[28px] bg-[#0E1410] border border-[#263428] overflow-hidden animate-rq-fade-up">
              <div className="relative h-56 w-full bg-[#050706]">
                <ArtworkImage
                  src={inspectChar.image}
                  alt={inspectChar.name}
                  fallbackLabel={inspectChar.name}
                  className={`w-full h-full object-cover object-top ${
                    prog.unlocked ? '' : 'grayscale opacity-50'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1410] via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => setInspectChar(null)}
                  aria-label="Close character details"
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#050706]/75 backdrop-blur-md text-[#F4F7F2] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 left-5 right-5">
                  <p className="text-xs font-semibold text-[#B7FF00]">
                    {inspectChar.tier} · {inspectChar.archetype}
                  </p>
                  <h3 className="text-2xl font-extrabold text-[#F4F7F2]">
                    {inspectChar.name} · {inspectChar.title}
                  </h3>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-sm text-[#A4AEA5] leading-relaxed">{inspectChar.lore}</p>
                <div className="rounded-2xl bg-[#151F16] p-3.5 text-xs text-[#F4F7F2] space-y-1">
                  <p className="font-semibold text-[#B7FF00]">
                    {prog.unlocked ? 'Unlocked' : 'Unlock milestone'}
                  </p>
                  <p className="text-[#A4AEA5]">{inspectChar.unlockDescription}</p>
                </div>
                {prog.unlocked ? (
                  <button
                    type="button"
                    disabled={equipped}
                    onClick={() => {
                      onEquipCharacter(inspectChar.id);
                      setInspectChar(null);
                    }}
                    className={`w-full h-12 rounded-2xl text-sm font-extrabold transition-colors ${
                      equipped
                        ? 'bg-[#151F16] text-[#B7FF00] border border-[#B7FF00]/40'
                        : 'bg-[#B7FF00] text-[#050706] hover:bg-[#c5ff33]'
                    }`}
                  >
                    {equipped ? 'Currently Equipped' : `Equip ${inspectChar.name}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setInspectChar(null)}
                    className="w-full h-12 rounded-2xl bg-[#151F16] border border-[#243225] text-[#F4F7F2] text-sm font-semibold"
                  >
                    Keep Grinding ({prog.current} / {prog.target})
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Edit Profile Modal */}
      {editingProfile && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[398px] rounded-[28px] bg-[#0E1410] border border-[#263428] p-5 space-y-4 animate-rq-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#F4F7F2]">Edit Profile</h3>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                aria-label="Close edit profile"
                className="w-10 h-10 rounded-full bg-[#151F16] flex items-center justify-center text-[#A4AEA5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-name" className="text-xs font-semibold text-[#A4AEA5]">
                Hero name
              </label>
              <input
                id="edit-name"
                type="text"
                maxLength={18}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full h-12 px-4 rounded-2xl bg-[#151F16] border border-[#243225] text-[#F4F7F2] text-sm font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-goal" className="text-xs font-semibold text-[#A4AEA5]">
                Focus goal
              </label>
              <select
                id="edit-goal"
                value={draftGoal}
                onChange={(e) => setDraftGoal(e.target.value as FitnessGoal)}
                className="w-full h-12 px-4 rounded-2xl bg-[#151F16] border border-[#243225] text-[#F4F7F2] text-sm font-semibold"
              >
                <option value="build-habit">Build a steady habit</option>
                <option value="feel-confident">Feel calm in the gym</option>
                <option value="get-stronger">Get stronger safely</option>
                <option value="boost-energy">Boost daily energy</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#A4AEA5]">
                Weekly goal: <span className="text-[#F4F7F2] tabular-nums">{draftTarget} workouts</span>
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setDraftTarget(n)}
                    className={`h-11 rounded-xl text-sm font-bold tabular-nums border ${
                      draftTarget === n
                        ? 'bg-[#B7FF00] text-[#050706] border-[#B7FF00]'
                        : 'bg-[#151F16] text-[#A4AEA5] border-[#243225]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="flex-1 h-12 rounded-2xl bg-[#151F16] text-[#F4F7F2] text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="flex-1 h-12 rounded-2xl bg-[#B7FF00] text-[#050706] text-sm font-extrabold"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[360px] rounded-[28px] bg-[#0E1410] border border-[#263428] p-5 space-y-4 animate-rq-fade-up">
            <h3 className="text-lg font-extrabold text-[#F4F7F2]">Reset local progress?</h3>
            <p className="text-sm text-[#A4AEA5] leading-relaxed">
              This clears your saved XP, unlocked heroes, workout history, and restarts the demo squad boss raid on this device.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 h-12 rounded-2xl bg-[#151F16] text-[#F4F7F2] text-sm font-semibold"
              >
                Keep Progress
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAll();
                }}
                className="flex-1 h-12 rounded-2xl bg-[#F4F7F2] text-[#050706] text-sm font-extrabold"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
