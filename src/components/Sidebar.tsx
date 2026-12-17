import React from 'react';
import {
  LayoutGrid,
  Heart,
  ClipboardList,
  Trophy,
  User,
  Crown,
  ShieldAlert,
  Flame,
  X,
  LogOut,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

type ScreenId = 'home' | 'favorites' | 'quizzes' | 'achievements' | 'profile' | 'plans' | 'admin';

const NAV_GROUPS: { label: string; items: { id: ScreenId; label: string; icon: React.ElementType }[] }[] = [
  {
    label: 'Aprendizado',
    items: [
      { id: 'home', label: 'Início e catálogo', icon: LayoutGrid },
      { id: 'favorites', label: 'Favoritos', icon: Heart },
      { id: 'quizzes', label: 'Testes', icon: ClipboardList },
      { id: 'achievements', label: 'Conquistas', icon: Trophy },
    ],
  },
  {
    label: 'Minha conta',
    items: [
      { id: 'profile', label: 'Meu perfil', icon: User },
      { id: 'plans', label: 'Meu plano', icon: Crown },
    ],
  },
];

// Card "Nível" do rodapé: XP real vindo da API (xpProgress)
const LevelCard: React.FC = () => {
  const { xpProgress, currentUser } = usePlatform();
  const level = xpProgress?.level ?? 1;
  const points = xpProgress?.points ?? currentUser.points ?? 0;
  const percent = Math.min(Math.max(xpProgress?.percent ?? 0, 0), 100);
  const missing = xpProgress ? Math.max(xpProgress.xp_for_next_level - xpProgress.xp_into_level, 0) : null;

  return (
    <div className="rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-primary-soft)] p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-[var(--theme-text)]">Nível {level}</span>
        <span className="flex items-center gap-1.5 text-sm text-[var(--theme-text)]">
          <Flame className="h-4 w-4 text-orange-500" />
          {points} XP
        </span>
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-surface-3)]">
        <div className="h-full rounded-full bg-[var(--theme-primary)] transition-all duration-500" style={{ width: `${percent}%` }} />
      </div>
      {missing !== null && (
        <p className="mt-3 text-xs leading-5 text-[var(--theme-muted-text)]">
          Faltam {missing} XP para subir de nível
        </p>
      )}
    </div>
  );
};

const NavList: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { activeScreen, navigateTo, currentUser } = usePlatform();
  const groups = currentUser.role === UserRole.ADMIN
    ? [...NAV_GROUPS, { label: 'Administração', items: [{ id: 'admin' as ScreenId, label: 'Painel admin', icon: ShieldAlert }] }]
    : NAV_GROUPS;

  return (
    <nav className="space-y-7">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-3 px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--theme-muted-text)]">
            {group.label}
          </p>
          <div className="space-y-1">
            {group.items.map(({ id, label, icon: Icon }) => {
              const isActive = activeScreen === id || (id === 'home' && activeScreen === 'learning');
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onNavigate?.();
                    navigateTo(id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-3 text-left text-[15px] transition-colors ${
                    isActive
                      ? 'bg-[var(--theme-primary-soft)] font-semibold text-[var(--theme-text)]'
                      : 'font-medium text-[var(--theme-muted-text)] hover:bg-[var(--theme-surface-3)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${isActive ? 'text-[var(--theme-accent-text)]' : ''}`}
                    strokeWidth={1.75}
                  />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { navigateTo } = usePlatform();
  const { logout } = useAuth();

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 z-40 hidden h-screen w-[240px] shrink-0 flex-col border-r border-[var(--theme-border)] bg-[var(--theme-background)] text-[var(--theme-text)] select-none md:flex">
        <div className="flex h-[76px] shrink-0 items-center px-8">
          <button type="button" onClick={() => navigateTo('home')} className="flex min-w-0 cursor-pointer" id="sidebar-logo">
            <BrandLogo showSubtitle={false} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pt-6">
          <NavList />
        </div>
        <div className="shrink-0 p-5">
          <LevelCard />
        </div>
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div onClick={onClose} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden">
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-slideRight absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col bg-[var(--theme-background)] text-[var(--theme-text)]"
          >
            <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[var(--theme-border)] px-5">
              <BrandLogo compact showSubtitle={false} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar menu"
                className="rounded-lg p-1.5 text-[var(--theme-muted-text)] transition hover:bg-[var(--theme-surface-3)] hover:text-[var(--theme-text)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pt-6">
              <NavList onNavigate={onClose} />
            </div>
            <div className="shrink-0 space-y-3 p-4">
              <LevelCard />
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--theme-border)] px-4 py-2.5 text-sm font-semibold text-[var(--theme-muted-text)] transition hover:text-[var(--theme-text)]"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
