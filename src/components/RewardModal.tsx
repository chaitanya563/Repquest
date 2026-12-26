import { Award, Shield, Sparkles, Swords, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CompletionSummary } from '../types';
import { getLevelInfo } from '../utils/storage';
import { ArtworkImage } from './ArtworkImage';

interface RewardModalProps {
  summary: CompletionSummary;
  bossName: string;
  bossMaxHp: number;
  onEquipCharacter: (id: string) => void;
  onGoToSquad: () => void;
  onClose: () => void;
}

export function RewardModal({
  summary,
  bossName,
  bossMaxHp,
  onEquipCharacter,
  onGoToSquad,
  onClose,
}: RewardModalProps) {
  const leveledUp = summary.newLevel > summary.previousLevel;
  const levelBefore = getLevelInfo(summary.xpBefore);
  const levelAfter = getLevelInfo(summary.xpAfter);

  const [animatedXpPct, setAnimatedXpPct] = useState(
    leveledUp ? 0 : levelBefore.progressPercent
  );
  const [animatedBossPct, setAnimatedBossPct] = useState(
    bossMaxHp > 0 ? Math.max(0, Math.round((summary.bossHpBefore / bossMaxHp) * 100)) : 0
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      setAnimatedXpPct(levelAfter.progressPercent);
      setAnimatedBossPct(
        bossMaxHp > 0 ? Math.max(0, Math.round((summary.bossHpAfter / bossMaxHp) * 100)) : 0
      );
    }, 120);
    return () => window.clearTimeout(id);
  }, [levelAfter.progressPercent, summary.bossHpAfter, bossMaxHp]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-modal-title"
    >
      <div className="w-full max-w-[398px] rounded-[28px] bg-[#0E1410] border border-[#263428] p-5 space-y-4 shadow-2xl max-h-[88dvh] overflow-y-auto no-scrollbar animate-rq-fade-up">
        <div className="text-center space-y-2 pt-1">
          <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl border-2 border-[#B7FF00] animate-rq-burst-ring"
            />
            <div className="w-12 h-12 rounded-2xl bg-[#B7FF00] text-[#050706] flex items-center justify-center relative z-10">
              {summary.bossDefeatedNow ? (
                <Trophy className="w-6 h-6" strokeWidth={2.3} />
              ) : (
                <Swords className="w-6 h-6" strokeWidth={2.3} />
              )}
            </div>
          </div>

          <p className="text-xs font-semibold text-[#B7FF00]">
            {summary.bossDefeatedNow
              ? 'Boss Defeated'
              : summary.alreadyRewardedToday
                ? 'Extra Session Logged'
                : 'Quest Complete'}
          </p>
          <h2 id="reward-modal-title" className="text-2xl font-extrabold text-[#F4F7F2] leading-tight break-words">
            {summary.questTitle}
          </h2>
          <p className="text-xs text-[#A4AEA5] leading-relaxed">
            {summary.alreadyRewardedToday
              ? 'You already earned today’s workout reward. Rest and recovery help you grow stronger.'
              : `${summary.setsCompleted} sets completed. Showing up counts more than perfection.`}
          </p>
        </div>

        {/* Core rewards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#151F16] p-3 text-center border border-[#223023]">
            <p className="text-xs text-[#A4AEA5] font-medium">XP Earned</p>
            <p className="text-2xl font-extrabold text-[#B7FF00] tabular-nums mt-0.5">
              +{summary.xpEarned}
            </p>
          </div>
          <div className="rounded-2xl bg-[#151F16] p-3 text-center border border-[#223023]">
            <p className="text-xs text-[#A4AEA5] font-medium">Boss Damage</p>
            <p className="text-2xl font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
              {summary.bossDamage > 0 ? `-${summary.bossDamage}` : '0'}
            </p>
          </div>
        </div>

        {/* Updated Hero XP progress */}
        <div className="rounded-2xl bg-[#050706] border border-[#1E2920] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-[#F4F7F2]">
              {levelAfter.tierName} · Lv {levelAfter.level}
            </span>
            <span className="text-[#A4AEA5] tabular-nums font-semibold">
              {levelAfter.xpInLevel} / {levelAfter.xpForNextLevel} XP
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#151F16] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#B7FF00] transition-all duration-700 ease-out"
              style={{ width: `${animatedXpPct}%` }}
            />
          </div>
        </div>

        {/* Boss impact bar */}
        <div className="rounded-2xl bg-[#050706] border border-[#1E2920] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-[#F4F7F2] flex items-center gap-1.5 min-w-0 truncate">
              <Shield className="w-3.5 h-3.5 text-[#B7FF00] shrink-0" strokeWidth={2.2} />
              <span className="truncate">{bossName}</span>
            </span>
            <span className="text-[#A4AEA5] tabular-nums font-semibold shrink-0">
              {summary.bossHpAfter} / {bossMaxHp} HP
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#151F16] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#B7FF00] transition-all duration-700 ease-out"
              style={{ width: `${animatedBossPct}%` }}
            />
          </div>
        </div>

        {/* Level up banner */}
        {leveledUp && (
          <div className="rounded-2xl bg-[#151F16] border border-[#B7FF00]/45 p-3.5 flex items-center gap-3 animate-rq-unlock-pop">
            <Sparkles className="w-5 h-5 text-[#B7FF00] shrink-0" strokeWidth={2.2} />
            <div>
              <p className="text-sm font-extrabold text-[#F4F7F2]">
                Reached Level {summary.newLevel}
              </p>
              <p className="text-xs text-[#A4AEA5]">
                Your consistency keeps pushing your tier higher.
              </p>
            </div>
          </div>
        )}

        {/* Newly unlocked characters (animated reveal) */}
        {summary.newCharacters.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#B7FF00]">New Hero Unlocked</p>
            {summary.newCharacters.map((char) => (
              <div
                key={char.id}
                className="relative overflow-hidden rounded-2xl bg-[#151F16] border border-[#B7FF00]/55 p-3 flex items-center gap-3 animate-rq-unlock-pop"
              >
                <ArtworkImage
                  src={char.image}
                  alt={char.name}
                  fallbackLabel={char.name}
                  className="w-14 h-14 rounded-xl object-cover object-top shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#F4F7F2] truncate">
                    {char.name} · {char.title}
                  </p>
                  <p className="text-xs text-[#A4AEA5]">{char.tier} hero</p>
                </div>
                <button
                  type="button"
                  onClick={() => onEquipCharacter(char.id)}
                  className="min-h-[38px] px-3 rounded-xl bg-[#B7FF00] text-[#050706] text-xs font-bold whitespace-nowrap shrink-0"
                >
                  Equip
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Newly unlocked badges */}
        {summary.newBadges.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#A4AEA5]">Badges Earned</p>
            <div className="space-y-1.5">
              {summary.newBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="flex items-center gap-2.5 text-sm text-[#F4F7F2]"
                >
                  <Award className="w-4 h-4 text-[#B7FF00] shrink-0" strokeWidth={2.2} />
                  <span className="font-semibold shrink-0">{badge.name}</span>
                  <span className="text-xs text-[#A4AEA5] truncate">· {badge.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onGoToSquad}
            className="flex-1 h-12 rounded-2xl bg-[#151F16] border border-[#223023] text-[#F4F7F2] text-sm font-semibold hover:bg-[#1b271c] transition-colors"
          >
            View Squad
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-2xl bg-[#B7FF00] text-[#050706] text-sm font-extrabold hover:bg-[#c5ff33] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
