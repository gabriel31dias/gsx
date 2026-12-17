import React, { useState, useEffect, useRef } from 'react';
import { usePlatform } from '../context/PlatformContext';
import {
  Play,
  CheckCircle, 
  Circle, 
  ChevronDown, 
  ChevronUp, 
  Download, 
  Send, 
  Award, 
  ArrowLeft, 
  ArrowRight,
  HelpCircle,
  FileCode2,
  Tv,
  User,
  Link as LinkIcon,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CertificateGenerator } from './CertificateGenerator';
import { QuizzesArea } from './QuizzesArea';
import { Lesson, Module } from '../types';

export const CoursePlayer: React.FC = () => {
  const { 
    courses, 
    progressList, 
    activeCourseId, 
    activeLessonId, 
    navigateTo,
    markLessonComplete,
    updateLessonProgress,
    addLessonComment,
    loadLessonComments,
    certificates
  } = usePlatform();
  const { theme } = useAuth();
  const instructorPhoto = theme.instructorPhotoUrl || undefined;

  const [expandedModules, setExpandedModules] = useState<{ [id: string]: boolean }>({});
  const [activeTab, setActiveTab] = useState<'info' | 'material' | 'comments' | 'quiz'>('info');
  const [commentText, setCommentText] = useState('');
  const [commentSending, setCommentSending] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [showCertificate, setShowCertificate] = useState(false);
  const [showVideoPlayButton, setShowVideoPlayButton] = useState(true);
  const [progressSaveState, setProgressSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [progressSaveError, setProgressSaveError] = useState('');
  const [playbackSeconds, setPlaybackSeconds] = useState(0);
  const [mediaDurationSeconds, setMediaDurationSeconds] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedSecondRef = useRef(-1);

  const course = courses.find(c => c.id === activeCourseId);
  const currentProgress = progressList.find(p => p.courseId === activeCourseId);

  // find active lesson
  let activeLesson: Lesson | null = null;
  let activeModule: Module | null = null;

  if (course) {
    for (const mod of course.modules) {
      const match = mod.lessons.find(l => l.id === activeLessonId);
      if (match) {
        activeLesson = match;
        activeModule = mod;
        break;
      }
    }
  }

  // default to first lesson if not selected
  useEffect(() => {
    if (course && !activeLessonId) {
      const firstLes = course.modules[0]?.lessons[0];
      if (firstLes) {
        navigateTo('learning', course.id, firstLes.id);
      }
    }
  }, [course, activeLessonId, navigateTo]);

  // Expand module of active lesson automatically
  useEffect(() => {
    if (activeModule) {
      setExpandedModules(prev => ({ ...prev, [activeModule!.id]: true }));
    }
  }, [activeLessonId]);

  // Reset lesson-specific interactions when navigating.
  useEffect(() => {
    setShowVideoPlayButton(true);
    setProgressSaveState('idle');
    setProgressSaveError('');
    setPlaybackSeconds(
      activeLessonId
        ? currentProgress?.lessonProgress[activeLessonId] ?? activeLesson?.progressSeconds ?? 0
        : 0,
    );
    setMediaDurationSeconds(activeLesson?.durationSeconds ?? 0);
    lastSavedSecondRef.current = -1;
    setCommentText('');
    setCommentError('');
  }, [activeLessonId]);

  // Dúvidas vêm do backend; carrega ao abrir a aba.
  useEffect(() => {
    if (activeTab !== 'comments' || !activeCourseId || !activeLessonId) return;
    loadLessonComments(activeCourseId, activeLessonId).catch((error) => {
      setCommentError(error instanceof Error ? error.message : 'Não foi possível carregar as dúvidas.');
    });
  }, [activeTab, activeCourseId, activeLessonId]);

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-[var(--theme-text)]">
        <Tv className="w-16 h-16 text-[var(--theme-muted-text)] mb-4 animate-pulse" />
        <p className="text-[var(--theme-muted-text)]">Nenhum curso selecionado para reprodução.</p>
        <button 
          onClick={() => navigateTo('home')}
          className="mt-4 bg-[var(--theme-primary)] text-[var(--theme-on-primary)] px-5 py-2.5 rounded-xl font-bold hover:bg-[var(--theme-primary)] transition cursor-pointer"
        >
          Voltar para Home
        </button>
      </div>
    );
  }

  // Total lessons list helper
  const allLessons: Lesson[] = [];
  course.modules.forEach(m => {
    m.lessons.forEach(l => allLessons.push(l));
  });

  const activeLessonIndex = activeLesson ? allLessons.findIndex(l => l.id === activeLesson.id) : -1;

  const handleNextLesson = () => {
    if (activeLessonIndex < allLessons.length - 1) {
      const nextL = allLessons[activeLessonIndex + 1];
      navigateTo('learning', course.id, nextL.id);
    }
  };

  const handlePrevLesson = () => {
    if (activeLessonIndex > 0) {
      const prevL = allLessons[activeLessonIndex - 1];
      navigateTo('learning', course.id, prevL.id);
    }
  };

  // Progress metrics
  const totalLessonsCount = allLessons.length;
  const completedCount = currentProgress?.completedLessons.length || 0;
  const getLessonProgressPercentage = (lesson: Lesson) => {
    if (currentProgress?.completedLessons.includes(lesson.id)) return 100;

    const watchedSeconds = lesson.id === activeLessonId
      ? playbackSeconds
      : currentProgress?.lessonProgress[lesson.id] ?? lesson.progressSeconds ?? 0;
    const durationSeconds = lesson.id === activeLessonId
      ? mediaDurationSeconds || lesson.durationSeconds || 0
      : lesson.durationSeconds || 0;

    if (durationSeconds <= 0) return watchedSeconds > 0 ? 1 : 0;
    return Math.min(99, Math.round((watchedSeconds / durationSeconds) * 100));
  };
  const progressPercentage = totalLessonsCount > 0
    ? Math.round(allLessons.reduce((total, lesson) => total + getLessonProgressPercentage(lesson), 0) / totalLessonsCount)
    : 0;
  const isCourseFullyCompleted = completedCount >= totalLessonsCount && totalLessonsCount > 0;
  const activeLessonProgress = activeLesson ? getLessonProgressPercentage(activeLesson) : 0;
  const courseMaterials = course?.materials ?? [];

  const formatPlaybackTime = (seconds: number) => {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const toggleModule = (id: string) => {
    setExpandedModules(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !activeLesson || commentSending) return;

    setCommentSending(true);
    setCommentError('');
    try {
      await addLessonComment(course.id, activeLesson.id, commentText.trim());
      setCommentText('');
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : 'Não foi possível publicar sua dúvida.');
    } finally {
      setCommentSending(false);
    }
  };

  const saveVideoProgress = async (seconds: number, totalSeconds: number) => {
    if (!activeLesson || !course || totalSeconds <= 0) return;

    setProgressSaveState('saving');
    setProgressSaveError('');

    try {
      await updateLessonProgress(course.id, activeLesson.id, seconds, totalSeconds);
      lastSavedSecondRef.current = seconds;
      setProgressSaveState('saved');
    } catch (error) {
      setProgressSaveState('error');
      setProgressSaveError(error instanceof Error ? error.message : 'Não foi possível salvar o progresso.');
    }
  };

  const handleManualCompletion = async () => {
    if (!activeLesson || !course) return;

    setProgressSaveState('saving');
    setProgressSaveError('');

    try {
      await markLessonComplete(course.id, activeLesson.id);
      setProgressSaveState('saved');
    } catch (error) {
      setProgressSaveState('error');
      setProgressSaveError(error instanceof Error ? error.message : 'Não foi possível salvar o status.');
    }
  };

  return (
    <div className="theme-background min-h-screen text-[var(--theme-text)] flex flex-col lg:flex-row pb-12 animate-fadeIn text-left">
      {/* LEFT AREA: Player & interactive tabs */}
      <div className="flex-1 lg:max-w-[72%] p-4 lg:p-8 space-y-6">
        
        {/* Back Link Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--theme-border)]/50">
          <button 
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2 text-xs font-bold text-[var(--theme-muted-text)] hover:text-[var(--theme-text)] transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--theme-primary)]" />
            Voltar para o Painel
          </button>
          
          <span className="text-[10px] text-[var(--theme-primary)] text-[var(--theme-primary)] font-mono font-bold tracking-widest uppercase bg-[var(--theme-primary)]/10 px-3 py-1 rounded-md border border-[var(--theme-primary)]/20 shadow-sm">
            {course.category}
          </span>
        </div>

        {activeLesson ? (
          <div className="space-y-4">
            {/* Real media player inside the existing visual frame */}
            <div className="relative aspect-[16/9] w-full bg-[var(--theme-surface-2)] rounded-2xl overflow-hidden border border-[var(--theme-border)]/80 shadow-2xl group/player">
              {activeLesson.videoFileUrl ? (
                <>
                  {/* ponytail: barra o download casual (menu do player / botão direito).
                      Extensão que fareja a rede ainda captura — só HLS + DRM sobe essa barra. */}
                  <video
                    ref={videoRef}
                    key={activeLesson.id}
                    className="h-full w-full bg-black object-contain"
                    controls
                    controlsList="nodownload noplaybackrate"
                    disablePictureInPicture
                    onContextMenu={(event) => event.preventDefault()}
                    preload="metadata"
                    poster={course.coverImage}
                    onPlay={() => setShowVideoPlayButton(false)}
                    onPause={(event) => {
                      setShowVideoPlayButton(true);
                      const seconds = Math.floor(event.currentTarget.currentTime);
                      const totalSeconds = Math.floor(event.currentTarget.duration || activeLesson!.durationSeconds || 0);
                      if (seconds > 0 && seconds !== lastSavedSecondRef.current) {
                        void saveVideoProgress(seconds, totalSeconds);
                      }
                    }}
                    onLoadedMetadata={(event) => {
                      const savedSeconds = currentProgress?.lessonProgress[activeLesson!.id] ?? activeLesson!.progressSeconds ?? 0;
                      setMediaDurationSeconds(Math.floor(event.currentTarget.duration || activeLesson!.durationSeconds || 0));
                      setPlaybackSeconds(savedSeconds);
                      if (savedSeconds > 0 && savedSeconds < event.currentTarget.duration) {
                        event.currentTarget.currentTime = savedSeconds;
                      }
                    }}
                    onTimeUpdate={(event) => {
                      const seconds = Math.floor(event.currentTarget.currentTime);
                      const totalSeconds = Math.floor(event.currentTarget.duration || activeLesson!.durationSeconds || 0);
                      setPlaybackSeconds(seconds);
                      setMediaDurationSeconds(totalSeconds);
                      if (
                        seconds > 0
                        && totalSeconds > 0
                        && seconds % 10 === 0
                        && seconds !== lastSavedSecondRef.current
                      ) {
                        lastSavedSecondRef.current = seconds;
                        void saveVideoProgress(seconds, totalSeconds);
                      }
                    }}
                    onEnded={(event) => {
                      setShowVideoPlayButton(true);
                      const totalSeconds = Math.floor(event.currentTarget.duration || activeLesson!.durationSeconds || 0);
                      setPlaybackSeconds(totalSeconds);
                      setMediaDurationSeconds(totalSeconds);
                      void saveVideoProgress(totalSeconds, totalSeconds);
                    }}
                  >
                    <source src={activeLesson.videoFileUrl} />
                    Seu navegador não suporta reprodução de vídeo.
                  </video>

                  {showVideoPlayButton && (
                    <button
                      type="button"
                      onClick={() => void videoRef.current?.play()}
                      aria-label="Reproduzir aula"
                      className="theme-primary-bg theme-primary-border absolute left-1/2 top-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[var(--theme-on-primary)] shadow-2xl transition hover:scale-110 hover:brightness-110 active:scale-95 md:h-20 md:w-20"
                    >
                      <Play className="h-7 w-7 translate-x-0.5 fill-current md:h-9 md:w-9" />
                    </button>
                  )}
                </>
              ) : activeLesson.videoUrl ? (
                <iframe
                  key={activeLesson.id}
                  src={activeLesson.videoUrl}
                  title={activeLesson.title}
                  className="h-full w-full border-0 bg-black"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--theme-surface-2)] overflow-hidden">
                  <img 
                    referrerPolicy="no-referrer"
                    src={course.coverImage} 
                    alt={activeLesson.title} 
                    className="absolute inset-0 w-full h-full object-cover opacity-15 filter blur-[1px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
                  
                  <div className="z-10 text-center flex flex-col items-center max-w-lg p-6">
                    <Tv className="h-10 w-10 text-[var(--theme-muted-text)]" />
                    <p className="mt-4 font-bold text-sm md:text-base text-[var(--theme-text)]">{activeLesson.title}</p>
                    <p className="mt-1 text-[11px] text-[var(--theme-muted-text)]">Esta aula ainda não possui vídeo disponível.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
                <span className="text-[var(--theme-muted-text)]">
                  {formatPlaybackTime(playbackSeconds)} / {formatPlaybackTime(mediaDurationSeconds || activeLesson.durationSeconds || 0)}
                </span>
                <span className="font-bold text-[var(--theme-primary)]">{activeLessonProgress}% assistido</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--theme-surface-2)]">
                <div
                  className="theme-gradient h-full rounded-full transition-all duration-300"
                  style={{ width: `${activeLessonProgress}%` }}
                />
              </div>
              <div className="mt-2 flex min-h-4 items-center justify-end font-mono text-[9px] uppercase tracking-wider">
                {progressSaveState === 'saving' && <span className="text-[var(--theme-primary)]">Salvando progresso...</span>}
                {progressSaveState === 'saved' && <span className="text-emerald-400">Progresso salvo</span>}
                {progressSaveState === 'error' && <span className="text-red-400">{progressSaveError}</span>}
              </div>
            </div>

            {/* Video Controllers (Próxima / Anterior) */}
            <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-3 bg-[var(--theme-surface)] p-3 rounded-2xl border border-[var(--theme-border)]/80 shadow-md">
              <button 
                onClick={handlePrevLesson}
                disabled={activeLessonIndex <= 0}
                className="col-span-1 flex items-center justify-center gap-2 text-xs font-bold bg-[var(--theme-surface)] hover:bg-[var(--theme-surface)]/80 text-[var(--theme-text)] disabled:opacity-30 disabled:pointer-events-none px-3 sm:px-4 py-2 border border-[var(--theme-border)] rounded-xl cursor-pointer transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[var(--theme-primary)] shrink-0" />
                <span className="inline sm:hidden">Anterior</span>
                <span className="hidden sm:inline">Aula Anterior</span>
              </button>

              <button 
                onClick={() => void handleManualCompletion()}
                disabled={progressSaveState === 'saving'}
                className={`col-span-2 order-first sm:order-none w-full sm:w-auto flex items-center justify-center gap-2 text-xs font-bold px-4 py-2 border rounded-xl transition-all cursor-pointer ${
                  currentProgress?.completedLessons.includes(activeLesson.id)
                  ? 'bg-emerald-600/20 border-emerald-500/30 text-emerald-400'
                  : 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] border-transparent hover:brightness-95'
                }`}
              >
                <CheckCircle className="w-4 h-4 fill-current opacity-80 shrink-0" />
                {currentProgress?.completedLessons.includes(activeLesson.id) ? 'Concluída' : 'Marcar como Assistida'}
              </button>

              <button 
                onClick={handleNextLesson}
                disabled={activeLessonIndex >= allLessons.length - 1}
                className="col-span-1 flex items-center justify-center gap-2 text-xs font-bold bg-[var(--theme-surface)] hover:bg-[var(--theme-surface)]/80 text-[var(--theme-text)] disabled:opacity-30 disabled:pointer-events-none px-3 sm:px-4 py-2 border border-[var(--theme-border)] rounded-xl cursor-pointer transition-all"
              >
                <span className="inline sm:hidden">Próxima</span>
                <span className="hidden sm:inline">Próxima Aula</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--theme-primary)] shrink-0" />
              </button>
            </div>

            {/* Dynamic details section tabs */}
            <div className="space-y-4">
              <div className="flex overflow-x-auto whitespace-nowrap scrollbar-none max-w-full border-b border-[var(--theme-border)]/60 p-1 bg-[var(--theme-surface)] rounded-xl self-start w-full sm:w-auto shadow-md">
                {[
                  { id: 'info', label: 'Ementa' },
                  { id: 'material', label: `Materiais (${courseMaterials.length})` },
                  { id: 'comments', label: `Dúvidas (${activeLesson.comments.length})` },
                  { id: 'quiz', label: 'Testes' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`shrink-0 px-3.5 md:px-5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === tab.id 
                      ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] shadow' 
                      : 'text-[var(--theme-muted-text)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab: Info */}
              {activeTab === 'info' && (
                <div className="bg-[var(--theme-surface)] p-6 rounded-2xl border border-[var(--theme-border)]/80 leading-relaxed space-y-4 shadow-md">
                  <h3 className="text-md font-bold text-[var(--theme-text)] text-[var(--theme-text)]">{activeLesson.title}</h3>
                  <p className="text-xs md:text-sm text-[var(--theme-muted-text)] text-[var(--theme-muted-text)] leading-relaxed">{activeLesson.description}</p>
                  
                  {/* Instructor brief panel */}
                  <div className="flex items-center gap-3 pt-4 border-t border-[var(--theme-border)]/50 mt-4">
                    {instructorPhoto || course.instructorAvatar ? (
                      <img
                        referrerPolicy="no-referrer"
                        src={instructorPhoto || course.instructorAvatar}
                        alt={theme.instructorName}
                        className="w-10 h-10 rounded-xl object-cover border border-[var(--theme-border)]"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                        <User className="h-5 w-5 text-[var(--theme-muted-text)]" />
                      </div>
                    )}
                    <div>
                      <p className="text-[10px] text-[var(--theme-muted-text)] font-mono">INSTRUTOR ACADÊMICO</p>
                      <p className="text-xs font-bold text-[var(--theme-text)]">{theme.instructorName}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Materials */}
              {activeTab === 'material' && (
                <div className="bg-[var(--theme-surface)] p-6 rounded-2xl border border-[var(--theme-border)]/80 space-y-4 shadow-md">
                  <h3 className="text-xs font-bold text-[var(--theme-text)] mb-2">Conteúdo Complementar Anexo</h3>
                  {courseMaterials.length === 0 ? (
                    <p className="text-xs text-[var(--theme-muted-text)] italic">Este curso não possui anexos complementares.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {courseMaterials.map((m) => (
                        <a
                          key={m.id}
                          href={m.url}
                          target="_blank"
                          rel="noreferrer"
                          download={m.isDownloadable ? '' : undefined}
                          className="flex items-center justify-between p-3.5 bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl hover:border-[var(--theme-primary)]/30 transition"
                        >
                          <div className="flex items-center gap-3 text-xs">
                            <div className="p-2 bg-[var(--theme-primary)]/10 rounded-lg text-[var(--theme-primary)] border border-[var(--theme-primary)]/15">
                              {m.isDownloadable ? <FileCode2 className="w-5 h-5" /> : <LinkIcon className="w-5 h-5" />}
                            </div>
                            <span className="font-bold text-[var(--theme-text)] line-clamp-1">{m.title}</span>
                          </div>

                          <span className="p-1.5 rounded-lg text-[var(--theme-muted-text)] transition">
                            {m.isDownloadable ? <Download className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Comments Fórum */}
              {activeTab === 'comments' && (
                <div className="bg-[var(--theme-surface)] p-6 rounded-2xl border border-[var(--theme-border)]/80 space-y-6 shadow-md">
                  {/* Write Comment Form */}
                  <form onSubmit={handlePostComment} className="flex gap-3">
                    <input 
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Tire suas dúvidas ou comente com os professores sobre a aula..."
                      className="flex-1 bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-xs text-[var(--theme-text)] focus:outline-none focus:border-[var(--theme-primary)]"
                    />
                    <button
                      type="submit"
                      disabled={commentSending || !commentText.trim()}
                      className="bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] hover:scale-102 transition text-[var(--theme-on-primary)] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-[var(--theme-primary)]/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {commentSending ? 'Postando...' : 'Postar'}
                    </button>
                  </form>

                  {commentError && (
                    <p className="text-xs text-red-400">{commentError}</p>
                  )}

                  {/* Comment List */}
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                    {activeLesson.comments.length === 0 ? (
                      <p className="text-xs text-[var(--theme-muted-text)] italic text-center py-4">Nenhum comentário nesta turma ainda. Publique uma dúvida!</p>
                    ) : (
                      activeLesson.comments.map(c => (
                        <div key={c.id} className="p-3.5 bg-[var(--theme-surface-2)]/40 rounded-xl border border-[var(--theme-border)] space-y-1 text-left">
                          <div className="flex items-center gap-2 mb-1 justify-between">
                            <div className="flex items-center gap-2">
                              <img 
                                referrerPolicy="no-referrer"
                                src={c.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                                alt={c.userName} 
                                className="w-5.5 h-5.5 rounded-lg object-cover"
                              />
                              <span className="text-xs font-bold text-[var(--theme-text)]">{c.userName}</span>
                            </div>
                            <span className="text-[9px] text-[var(--theme-primary)] font-mono">{c.date}</span>
                          </div>
                          <p className="text-xs text-[var(--theme-muted-text)] pl-8 leading-relaxed whitespace-pre-wrap">{c.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Tab: Testes do curso (backend: /api/v1/quizzes) */}
              {activeTab === 'quiz' && (
                <div className="bg-[var(--theme-surface)] p-6 rounded-2xl border border-[var(--theme-border)]/80 shadow-md">
                  <QuizzesArea courseId={course.id} />
                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="text-center py-10 text-[var(--theme-muted-text)] italic text-sm">Estrutura de aulas vazia ou buscando...</div>
        )}

      </div>

      {/* RIGHT SIDEBAR: Alura Course Syllabus Index, progress tracker */}
      <div className="w-full lg:w-[28%] bg-[var(--theme-surface-2)] border-t lg:border-t-0 lg:border-l border-[var(--theme-border)]/70 p-4 lg:p-6 space-y-6">
        
        {/* Course Card Summary */}
        <div className="space-y-3 text-left">
          <h3 className="font-extrabold text-[15px] text-[var(--theme-text)] uppercase tracking-tight line-clamp-1">{course.title}</h3>
          <p className="text-[11px] text-[var(--theme-muted-text)]">Turma preparada por {course.instructor}</p>

          {/* Module progress card */}
          <div className="bg-[var(--theme-surface)] p-4 rounded-xl border border-[var(--theme-border)]/80 shadow">
            <div className="flex border-b border-[var(--theme-border)]/60 pb-3 mb-3 items-center justify-between text-[11px] font-mono">
              <span className="font-semibold text-[var(--theme-muted-text)]">Seu Progresso de Trilha</span>
              <span className="text-[var(--theme-primary)] font-bold">{progressPercentage}%</span>
            </div>
            <div className="space-y-2">
              <div className="w-full bg-[var(--theme-surface-2)] h-1.5 rounded-full overflow-hidden">
                <div 
                  className="theme-gradient h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <p className="text-[10px] text-[var(--theme-muted-text)] flex justify-between pr-1">
                <span>{completedCount} de {totalLessonsCount} aulas completadas</span>
              </p>
            </div>
          </div>

          {/* Diploma emit option */}
          {isCourseFullyCompleted ? (
            <button
              onClick={() => setShowCertificate(true)}
              className="theme-gradient w-full text-[var(--theme-on-primary)] font-extrabold text-xs py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg border-none hover:-translate-y-0.5 transition-all duration-200"
            >
              <Award className="w-4 h-4 animate-spin-slow" />
              EMITIR DIPLOMA DIGITAL
            </button>
          ) : (
            <div className="p-3.5 bg-[var(--theme-surface)]/40 border border-[var(--theme-border)] rounded-xl text-[10px] text-[var(--theme-muted-text)] text-[var(--theme-muted-text)] flex items-start gap-2 select-none leading-relaxed">
              <Award className="w-4 h-4 text-[var(--theme-primary)] mt-0.5 shrink-0" />
              <span>Conclua absolutamente 100% das aulas para publicar o diploma digital verificado de especialização técnica desta turma.</span>
            </div>
          )}
        </div>

        {/* Modules Syllabus List */}
        <div className="space-y-4 text-left">
          <h4 className="font-extrabold text-[10px] text-[var(--theme-muted-text)] tracking-wider uppercase border-b border-[var(--theme-border)]/50 pb-2.5 font-mono">Indexador de Ementas</h4>
          
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {course.modules.map((mod, index) => {
              const isExpanded = expandedModules[mod.id];
              return (
                <div key={mod.id} className="bg-[var(--theme-surface)] rounded-xl overflow-hidden border border-[var(--theme-border)]">
                  
                  {/* Module Toggle Anchor Header */}
                  <button
                    onClick={() => toggleModule(mod.id)}
                    className="w-full bg-[var(--theme-surface-2)]/50 hover:bg-[var(--theme-surface-2)] px-3.5 py-3 flex items-center justify-between text-left cursor-pointer transition-all border-none"
                  >
                    <div className="flex-1 pr-2">
                      <span className="text-[9px] text-[var(--theme-primary)] font-bold uppercase tracking-wider block font-mono">MÓDULO {index + 1}</span>
                      <h5 className="font-bold text-xs text-[var(--theme-text)] line-clamp-1 mt-0.5">{mod.title}</h5>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-[var(--theme-muted-text)] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[var(--theme-muted-text)] shrink-0" />}
                  </button>

                  {/* Lessons in module */}
                  {isExpanded && (
                    <div className="p-2 space-y-1.5 border-t border-[var(--theme-border)] bg-[var(--theme-surface-2)]" id={`mod-list-${mod.id}`}>
                      {mod.lessons.map(les => {
                        const isSelected = les.id === activeLessonId;
                        const isDone = currentProgress?.completedLessons.includes(les.id);
                        const lessonProgressPercentage = getLessonProgressPercentage(les);
                        
                        return (
                          <div
                            key={les.id}
                            onClick={() => navigateTo('learning', course.id, les.id)}
                            className={`w-full p-2.5 rounded-xl flex items-center justify-between cursor-pointer transition text-left group ${
                              isSelected 
                              ? 'bg-[var(--theme-primary)]/10 border-l-4 border-[var(--theme-primary)] text-[var(--theme-text)]' 
                              : 'hover:bg-white/5 text-[var(--theme-muted-text)]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 flex-1 pr-2">
                              {isDone ? (
                                <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-500/10 shrink-0 select-none" />
                              ) : isSelected ? (
                                <Circle className="w-4 h-4 text-[var(--theme-primary)] shrink-0 select-none" />
                              ) : (
                                <Circle className="w-4 h-4 text-[var(--theme-muted-text)] group-hover:text-[var(--theme-muted-text)] shrink-0 select-none" />
                              )}
                              
                              <div className="text-xs">
                                <p className={`font-medium line-clamp-2 ${isSelected ? 'text-[var(--theme-primary)] text-[var(--theme-primary)] font-bold' : 'text-[var(--theme-text)]'}`}>{les.title}</p>
                                <div className="mt-1 flex items-center justify-between gap-3 font-mono text-[9px] text-[var(--theme-muted-text)]">
                                  <span>{les.duration}</span>
                                  <span className={lessonProgressPercentage > 0 ? 'text-[var(--theme-primary)]' : ''}>
                                    {lessonProgressPercentage}%
                                  </span>
                                </div>
                                <div className="mt-1 h-1 overflow-hidden rounded-full bg-[var(--theme-surface-2)]">
                                  <div
                                    className={`h-full rounded-full transition-all duration-300 ${
                                      isDone ? 'bg-emerald-500' : 'theme-primary-bg'
                                    }`}
                                    style={{ width: `${lessonProgressPercentage}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Certificate popup modal element */}
      {showCertificate && isCourseFullyCompleted && (
        <CertificateGenerator 
          courseId={course.id}
          onClose={() => setShowCertificate(false)} 
        />
      )}

    </div>
  );
};
