import React, { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Crown, LogOut, Menu, Moon, Search, Sun, User, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onToggleSidebar: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const NOTIFICATIONS = [
  { id: 1, title: 'Nova aula liberada!', text: 'Confira as novidades no catálogo de cursos.', time: 'há 5 min' },
  { id: 2, title: 'Parabéns!', text: 'Você avançou no seu ritmo de estudos semanal.', time: 'há 2 horas' },
  { id: 3, title: 'Nova conquista', text: 'Você desbloqueou uma nova medalha.', time: 'ontem' },
];

// Fecha um popover ao clicar fora dele
function useClickOutside<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open, onClose]);
  return ref;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, searchQuery, onSearchChange }) => {
  const { currentUser, activeScreen, navigateTo, billing, refreshBilling } = usePlatform();
  const { logout, colorMode, toggleColorMode } = useAuth();
  const isDark = colorMode === 'dark';
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const notificationsRef = useClickOutside<HTMLDivElement>(showNotifications, () => setShowNotifications(false));
  const userMenuRef = useClickOutside<HTMLDivElement>(showUserMenu, () => setShowUserMenu(false));

  // Atalho "/" foca a busca (fora de campos de texto)
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable;
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setShowNotifications(false);
        setShowUserMenu(false);
      }
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, []);

  const handleSearch = (value: string) => {
    onSearchChange(value);
    // A busca filtra o catálogo: leva para a home se estiver em outra tela
    if (value.trim() && activeScreen !== 'home' && activeScreen !== 'favorites') navigateTo('home');
  };

  // Plano real da assinatura (API /billing), carregado uma vez
  useEffect(() => {
    if (!billing) void refreshBilling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A API só devolve subscription quando há plano ativo
  const activePlan = billing?.subscription?.plan_name ?? null;
  const planLabel = billing ? (activePlan ? `Plano ${activePlan}` : 'Sem plano ativo') : '';

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--theme-border)] bg-[var(--theme-background)] text-[var(--theme-text)]">
      <div className="flex h-[68px] items-center justify-between gap-4 px-4 md:h-[76px] lg:px-10">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Abrir menu"
            className="rounded-xl border border-[var(--theme-border)] p-2 text-[var(--theme-text)] transition hover:bg-[var(--theme-surface-3)] md:hidden"
            id="mobile-drawer-trigger"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="md:hidden">
            <BrandLogo compact showSubtitle={false} />
          </div>

          {/* Busca de cursos e aulas */}
          <label className="relative hidden w-full max-w-[380px] sm:block">
            <span className="sr-only">Buscar cursos ou aulas</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[var(--theme-muted-text)]" />
            <input
              ref={searchRef}
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Buscar cursos ou aulas"
              className="h-[42px] w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-11 pr-11 text-sm text-[var(--theme-text)] placeholder-[var(--theme-muted-text)] transition focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary-soft)] [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => handleSearch('')}
                aria-label="Limpar busca"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--theme-muted-text)] hover:text-[var(--theme-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md border border-[var(--theme-border)] font-sans text-xs text-[var(--theme-muted-text)]">
                /
              </kbd>
            )}
          </label>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {/* Tema noturno */}
          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={isDark ? 'Tema claro' : 'Tema escuro'}
            className="rounded-full p-2.5 text-[var(--theme-text)] transition hover:bg-[var(--theme-surface-3)]"
          >
            {isDark ? <Sun className="h-5 w-5" strokeWidth={1.75} /> : <Moon className="h-5 w-5" strokeWidth={1.75} />}
          </button>

          {/* Notificações */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((v) => !v)}
              aria-label="Notificações"
              className="relative rounded-full p-2.5 text-[var(--theme-text)] transition hover:bg-[var(--theme-surface-3)]"
            >
              <Bell className="h-5 w-5" strokeWidth={1.75} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--theme-primary)]" />
            </button>
            {showNotifications && (
              <div className="animate-fadeIn absolute right-0 z-50 mt-2 w-[calc(100vw-32px)] rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-[0_4px_55px_rgba(0,0,0,0.08)] sm:w-80">
                <div className="mb-2 flex items-center justify-between border-b border-[var(--theme-border)] pb-2">
                  <h4 className="text-sm font-bold">Notificações</h4>
                  <button type="button" onClick={() => setShowNotifications(false)} className="text-xs font-semibold text-[var(--theme-accent-text)] hover:underline">
                    Marcar como lidas
                  </button>
                </div>
                <div className="max-h-64 space-y-1 overflow-y-auto">
                  {NOTIFICATIONS.map((n) => (
                    <div key={n.id} className="rounded-xl p-2.5 transition hover:bg-[var(--theme-surface-3)]">
                      <div className="flex items-start justify-between gap-2 text-sm font-semibold">
                        <span>{n.title}</span>
                        <span className="shrink-0 text-[11px] font-normal text-[var(--theme-muted-text)]">{n.time}</span>
                      </div>
                      <p className="mt-0.5 text-xs leading-5 text-[var(--theme-muted-text)]">{n.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <span className="hidden h-8 w-px bg-[var(--theme-border)] sm:block" aria-hidden="true" />

          {/* Conta do membro */}
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu((v) => !v)}
              aria-expanded={showUserMenu}
              aria-label="Menu da conta"
              className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 transition hover:bg-[var(--theme-surface-3)]"
            >
              <img
                referrerPolicy="no-referrer"
                src={currentUser.avatar}
                alt=""
                className="h-10 w-10 rounded-full border border-[var(--theme-border)] object-cover"
              />
              <span className="hidden text-left sm:block">
                <span className="block max-w-40 truncate text-sm font-bold leading-tight">{currentUser.name}</span>
                {planLabel && (
                  <span className="mt-0.5 block text-xs font-semibold leading-tight text-[var(--theme-accent-text)]">{planLabel}</span>
                )}
              </span>
              <ChevronDown className={`hidden h-5 w-5 text-[var(--theme-text)] transition-transform sm:block ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>
            {showUserMenu && (
              <div className="animate-fadeIn absolute right-0 z-50 mt-2 w-[215px] rounded-[15px] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 shadow-[0_4px_55px_rgba(0,0,0,0.08)]">
                {[
                  { label: 'Meu perfil', icon: User, onClick: () => navigateTo('profile') },
                  { label: 'Meu plano', icon: Crown, onClick: () => navigateTo('plans') },
                  { label: isDark ? 'Tema claro' : 'Tema escuro', icon: isDark ? Sun : Moon, onClick: toggleColorMode },
                  { label: 'Sair', icon: LogOut, onClick: logout },
                ].map(({ label, icon: Icon, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onClick();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] text-[var(--theme-muted-text)] transition hover:bg-[var(--theme-primary-soft)] hover:text-[var(--theme-text)]"
                  >
                    <Icon className="h-5 w-5 text-[var(--theme-accent-text)]" strokeWidth={1.75} />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
