import React, { useState } from 'react';
import { ArrowUpRight, BookOpen, Clock, Heart, Lock, User } from 'lucide-react';
import { Course } from '../types';
import { usePlatform } from '../context/PlatformContext';
import { useAuth } from '../context/AuthContext';

// Percentual do curso (API) limitado a 0–100
export const courseProgress = (course: Course) =>
  Math.min(Math.max(Math.round(course.apiProgress?.percentage ?? 0), 0), 100);

export const courseStatus = (course: Course): { label: string; key: 'started' | 'new' | 'done' } => {
  const pct = courseProgress(course);
  if (pct >= 100) return { label: 'Concluído', key: 'done' };
  if (pct > 0) return { label: 'Em andamento', key: 'started' };
  return { label: 'Não iniciado', key: 'new' };
};

interface CourseCardProps {
  course: Course;
  onOpen: (course: Course) => void;
  opening: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onOpen, opening }) => {
  const { favoriteCourseIds, toggleFavorite } = usePlatform();
  const { theme } = useAuth();
  const pct = courseProgress(course);
  const status = courseStatus(course);
  const isFav = favoriteCourseIds.includes(course.id);
  const lessons = course.totalLessons ?? 0;
  const instructorPhoto = theme.instructorPhotoUrl || course.instructorAvatar;

  return (
    <article
      id={`course-card-${course.id}`}
      className="group relative flex flex-col overflow-hidden rounded-[20px] border border-[var(--theme-border)] bg-[var(--theme-surface)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(16,24,40,0.08)]"
    >
      {/* Capa */}
      <div className="relative aspect-[16/7.2] w-full overflow-hidden bg-[var(--theme-surface-3)]">
        <img
          referrerPolicy="no-referrer"
          src={course.coverImage}
          alt=""
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${course.isLocked ? 'blur-[2px] grayscale-[35%]' : ''}`}
        />
        <span className="absolute left-4 top-4 rounded-lg border border-white/25 bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {course.category}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(course.id);
          }}
          aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          aria-pressed={isFav}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm transition hover:scale-105"
        >
          <Heart className={`h-[18px] w-[18px] ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} strokeWidth={2} />
        </button>
        {course.isLocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              <Lock className="h-5 w-5 text-white" />
            </span>
            <span className="text-xs font-semibold text-white">Disponível em outro plano</span>
          </div>
        )}
      </div>

      {/* Corpo: o card todo abre o curso */}
      <button
        type="button"
        onClick={() => onOpen(course)}
        disabled={opening}
        title={course.isLocked && course.requiredPlans?.length ? `Requer: ${course.requiredPlans.map((p) => p.name).join(', ')}` : undefined}
        className="flex flex-1 flex-col p-5 pb-6 text-left after:absolute after:inset-0 after:content-[''] disabled:cursor-wait"
      >
        <span className="flex w-full items-start justify-between gap-3">
          <span className="line-clamp-2 text-lg font-bold leading-snug text-[var(--theme-text)]">{course.title}</span>
          <ArrowUpRight className="mt-1 h-[18px] w-[18px] shrink-0 text-[var(--theme-muted-text)] transition group-hover:text-[var(--theme-accent-text)]" />
        </span>

        <span className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[var(--theme-muted-text)]">
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4" strokeWidth={1.75} />
            {lessons} {lessons === 1 ? 'aula' : 'aulas'}
          </span>
          {course.duration && (
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" strokeWidth={1.75} />
              {course.duration}
            </span>
          )}
          {/* Professor (personalizável pelo produtor) */}
          <span className="flex items-center gap-1.5">
            {instructorPhoto ? (
              <img referrerPolicy="no-referrer" src={instructorPhoto} alt="" className="h-4 w-4 rounded-full object-cover" />
            ) : (
              <User className="h-4 w-4" strokeWidth={1.75} />
            )}
            {theme.instructorName}
          </span>
        </span>

        <span className="mt-auto block w-full pt-5">
          <span className="flex items-center justify-between border-t border-[var(--theme-border)] pt-4 text-[13px]">
            <span className="text-[var(--theme-muted-text)]">
              {opening ? 'Abrindo curso...' : course.isLocked ? (course.requiredPlans?.length ? 'Assinar plano' : 'Bloqueado') : status.label}
            </span>
            <span className="font-bold text-[var(--theme-text)]">{pct}%</span>
          </span>
          <span className="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-surface-3)]">
            <span className="block h-full rounded-full bg-[var(--theme-primary)] transition-all duration-500" style={{ width: `${pct}%` }} />
          </span>
        </span>
      </button>
    </article>
  );
};

interface CourseCarouselProps {
  coursesList: Course[];
  emptyMessage?: string;
}

export const CourseCarousel: React.FC<CourseCarouselProps> = ({
  coursesList,
  emptyMessage = 'Nenhum curso disponível nesta categoria.',
}) => {
  const { navigateTo, loadCourseLessons, lessonsLoadingCourseId } = usePlatform();
  const [openError, setOpenError] = useState<string | null>(null);

  const handleOpen = async (course: Course) => {
    setOpenError(null);
    if (course.isLocked) {
      navigateTo('plans');
      return;
    }
    try {
      const firstLessonId = await loadCourseLessons(course.id);
      navigateTo('learning', course.id, course.nextLesson?.id ?? firstLessonId);
    } catch (error) {
      setOpenError(error instanceof Error ? error.message : 'Não foi possível abrir o curso.');
    }
  };

  if (coursesList.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-[var(--theme-border)] bg-[var(--theme-surface)] p-10 text-center">
        <p className="text-sm text-[var(--theme-muted-text)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {openError && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">{openError}</div>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {coursesList.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            onOpen={handleOpen}
            opening={lessonsLoadingCourseId === course.id}
          />
        ))}
      </div>
    </>
  );
};
