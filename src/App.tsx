/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, ChevronDown, RefreshCw, Trophy } from 'lucide-react';
import { Course } from './types';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HeroBanner } from './components/HeroBanner';
import { CourseCarousel, courseProgress, courseStatus } from './components/CourseCarousel';
import { CoursePlayer } from './components/CoursePlayer';
import { StudentProfile } from './components/StudentProfile';
import { AdminPanel } from './components/AdminPanel';
import { LiveStreamArea } from './components/LiveStreamArea';
import { GamificationRanking } from './components/GamificationRanking';
import { PlansArea } from './components/PlansArea';
import { QuizzesArea } from './components/QuizzesArea';
import { AchievementsArea } from './components/AchievementsArea';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginScreen } from './components/LoginScreen';

type CourseFilter = 'all' | 'started' | 'new' | 'done' | 'favorites';

const FILTER_OPTIONS: { value: CourseFilter; label: string }[] = [
  { value: 'all', label: 'Todos os cursos' },
  { value: 'started', label: 'Em andamento' },
  { value: 'new', label: 'Não iniciados' },
  { value: 'done', label: 'Concluídos' },
  { value: 'favorites', label: 'Favoritos' },
];

// Anel de progresso geral (aulas concluídas / aulas de todos os cursos)
const ProgressRing: React.FC<{ percent: number }> = ({ percent }) => {
  const r = 38;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[88px] w-[88px] shrink-0">
      <svg viewBox="0 0 88 88" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="44" cy="44" r={r} fill="none" strokeWidth="7" className="stroke-[var(--theme-surface-3)]" />
        <circle
          cx="44" cy="44" r={r} fill="none" strokeWidth="7" strokeLinecap="round"
          className="stroke-[var(--theme-primary)] transition-all duration-700"
          strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-[var(--theme-text)]">{percent}%</span>
    </div>
  );
};

const ProgressCard: React.FC<{ courses: Course[] }> = ({ courses }) => {
  const totalLessons = courses.reduce((sum, c) => sum + (c.totalLessons ?? 0), 0);
  const doneLessons = courses.reduce((sum, c) => sum + Math.min(c.apiProgress?.completedLessons ?? 0, c.totalLessons ?? 0), 0);
  const percent = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;
  const finished = courses.filter((c) => courseProgress(c) >= 100).length;

  return (
    <section className="flex flex-col rounded-[20px] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-6">
      <h2 className="text-lg font-bold text-[var(--theme-text)]">Seu progresso</h2>
      <div className="flex flex-1 items-center gap-5 py-6">
        <ProgressRing percent={percent} />
        <div>
          <p className="text-[22px] font-bold text-[var(--theme-text)]">{doneLessons} de {totalLessons}</p>
          <p className="mt-1 text-[13px] text-[var(--theme-muted-text)]">aulas concluídas</p>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--theme-border)] pt-5 text-[13px] text-[var(--theme-muted-text)]">
        <span className="flex items-center gap-2">
          <BookOpen className="h-[18px] w-[18px] text-[var(--theme-accent-text)]" strokeWidth={1.75} />
          {courses.length} {courses.length === 1 ? 'curso' : 'cursos'}
        </span>
        <span className="flex items-center gap-2">
          <Trophy className="h-[18px] w-[18px] text-[var(--theme-accent-text)]" strokeWidth={1.75} />
          {finished} {finished === 1 ? 'concluído' : 'concluídos'}
        </span>
      </div>
    </section>
  );
};

function DashboardScreen({ searchQuery, initialFilter = 'all' }: { searchQuery: string; initialFilter?: CourseFilter }) {
  const {
    courses,
    coursesLoading,
    coursesError,
    refreshCourses,
    currentUser,
    favoriteCourseIds,
    navigateTo,
    loadCourseLessons,
    lessonsLoadingCourseId,
  } = usePlatform();
  const { theme } = useAuth();
  const [filter, setFilter] = useState<CourseFilter>(initialFilter);
  const [continueError, setContinueError] = useState<string | null>(null);

  useEffect(() => setFilter(initialFilter), [initialFilter]);

  if (coursesLoading) {
    return (
      <div className="theme-background px-4 py-8 lg:px-10">
        <div className="mx-auto max-w-[1160px] animate-pulse">
          <div className="mb-7 h-9 w-56 rounded-lg bg-[var(--theme-surface-3)]" />
          <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_356px]">
            <div className="h-[268px] rounded-[20px] bg-[var(--theme-surface-3)]" />
            <div className="h-[268px] rounded-[20px] bg-[var(--theme-surface-3)]" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => <div key={item} className="h-80 rounded-[20px] bg-[var(--theme-surface-3)]" />)}
          </div>
        </div>
      </div>
    );
  }

  if (coursesError) {
    return (
      <div className="theme-background flex min-h-[calc(100vh-76px)] items-center justify-center px-5 text-[var(--theme-text)]">
        <div className="max-w-md rounded-[20px] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-8 text-center">
          <AlertCircle className="mx-auto mb-4 h-9 w-9 text-red-500" />
          <h2 className="text-lg font-bold">Não foi possível carregar os cursos</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--theme-muted-text)]">{coursesError}</p>
          <button
            type="button"
            onClick={() => void refreshCourses()}
            className="theme-primary-bg mx-auto mt-6 flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-[var(--theme-on-primary)] transition hover:brightness-105"
          >
            <RefreshCw className="h-4 w-4" />
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  // Curso para "Continue estudando": o acessado por último que ainda não foi concluído
  const continueCourse = courses
    .filter((c) => !c.isLocked && courseProgress(c) < 100 && (c.apiProgress?.lastAccessedAt || courseProgress(c) > 0))
    .sort((a, b) => (b.apiProgress?.lastAccessedAt ?? '').localeCompare(a.apiProgress?.lastAccessedAt ?? ''))[0] ?? null;

  const handleContinue = async (course: Course) => {
    setContinueError(null);
    try {
      const firstLessonId = await loadCourseLessons(course.id);
      navigateTo('learning', course.id, course.nextLesson?.id ?? firstLessonId);
    } catch (error) {
      setContinueError(error instanceof Error ? error.message : 'Não foi possível abrir o curso.');
    }
  };

  const query = searchQuery.trim().toLowerCase();
  const visibleCourses = courses.filter((c) => {
    if (query && ![c.title, c.description, c.instructor, c.category, c.nextLesson?.title ?? '']
      .some((text) => text.toLowerCase().includes(query))) return false;
    if (filter === 'favorites') return favoriteCourseIds.includes(c.id);
    if (filter === 'all') return true;
    return courseStatus(c).key === filter;
  });

  const firstName = currentUser.name.split(' ')[0];
  const emptyMessage = query
    ? `Nenhum curso encontrado para "${searchQuery.trim()}".`
    : filter === 'favorites'
      ? 'Você ainda não favoritou nenhum curso. Toque no coração de um curso para guardá-lo aqui.'
      : 'Nenhum curso neste filtro.';

  return (
    <div className="theme-background px-4 pb-16 pt-8 text-[var(--theme-text)] lg:px-10">
      <div className="mx-auto max-w-[1160px]">
        {!query && initialFilter !== 'favorites' && (
          <>
            <h1 className="mb-6 text-[28px] font-bold tracking-tight md:text-[30px]">Olá, {firstName}!</h1>
            {continueError && (
              <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">{continueError}</div>
            )}
            <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_356px]">
              <HeroBanner
                course={continueCourse}
                onContinue={handleContinue}
                opening={!!continueCourse && lessonsLoadingCourseId === continueCourse.id}
              />
              <ProgressCard courses={courses} />
            </div>
          </>
        )}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[22px] font-bold tracking-tight">
            {query ? `Resultados para "${searchQuery.trim()}"` : filter === 'favorites' ? 'Meus favoritos' : 'Meus cursos'}
          </h2>
          <label className="relative">
            <span className="sr-only">Filtrar cursos</span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as CourseFilter)}
              className="h-10 cursor-pointer appearance-none rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-4 pr-10 text-sm text-[var(--theme-text)] focus:border-[var(--theme-primary)] focus:outline-none"
            >
              {FILTER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text)]" />
          </label>
        </div>

        <CourseCarousel coursesList={visibleCourses} emptyMessage={emptyMessage} />

        {/* Rodapé personalizável pelo produtor */}
        <footer className="mt-16 border-t border-[var(--theme-border)] pt-8 text-center text-xs leading-relaxed text-[var(--theme-muted-text)]">
          <p>{theme.footerText}</p>
          <p className="mt-1">{theme.footerSubtext}</p>
        </footer>
      </div>
    </div>
  );
}

function MainScreenShell() {
  const { activeScreen } = usePlatform();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="theme-background flex min-h-screen font-sans transition-all selection:text-[var(--theme-text)]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Header
          onToggleSidebar={() => setSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="theme-background flex-grow">
          {activeScreen === 'home' && <DashboardScreen searchQuery={searchQuery} />}
          {activeScreen === 'favorites' && <DashboardScreen searchQuery={searchQuery} initialFilter="favorites" />}
          {activeScreen === 'learning' && <CoursePlayer />}
          {activeScreen === 'profile' && <StudentProfile />}
          {activeScreen === 'admin' && <AdminPanel />}
          {activeScreen === 'ranking' && <GamificationRanking />}
          {activeScreen === 'live' && <LiveStreamArea />}
          {activeScreen === 'plans' && <PlansArea />}
          {activeScreen === 'quizzes' && <QuizzesArea />}
          {activeScreen === 'achievements' && <AchievementsArea />}
        </main>
      </div>
    </div>
  );
}

function AuthenticatedApp() {
  const { isAuthenticated, isLoading } = useAuth();
  const emailConfirmationParams = new URLSearchParams(window.location.search);
  const isEmailConfirmationLink = emailConfirmationParams.get('confirm_email') === '1'
    && emailConfirmationParams.get('email')
    && emailConfirmationParams.get('token');

  if (isLoading) {
    return (
      <div className="theme-background flex min-h-screen items-center justify-center text-[var(--theme-text)]">
        <div className="flex flex-col items-center gap-4">
          <span className="theme-primary-border h-8 w-8 animate-spin rounded-full border-2 border-t-[var(--theme-primary)]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-muted-text)]">
            Validando sessão
          </span>
        </div>
      </div>
    );
  }

  if (isEmailConfirmationLink || !isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <PlatformProvider>
      <MainScreenShell />
    </PlatformProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}
