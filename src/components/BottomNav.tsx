import { Compass, Home, Shield, User } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; Icon: typeof Home }> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'quests', label: 'Quests', Icon: Compass },
  { id: 'squad', label: 'Squad', Icon: Shield },
  { id: 'profile', label: 'Profile', Icon: User },
];

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[406px] pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="rq-glass-nav pointer-events-auto grid grid-cols-4 rounded-[26px] p-1.5"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[50px] flex flex-col items-center justify-center rounded-[20px] transition-all duration-200 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#B7FF00] text-[#050706]'
                  : 'text-[#A4AEA5] hover:text-[#F4F7F2]'
              }`}
            >
              <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.4 : 1.8} />
              <span
                className={`text-[11px] leading-none mt-1 ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
