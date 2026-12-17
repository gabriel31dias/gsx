import React from 'react';
import { PlayCircle, Play, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Course } from '../types';

const ALLOWED_HTML_TAGS = new Set([
  'A', 'B', 'BR', 'EM', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'I', 'LI', 'OL', 'P', 'SPAN', 'STRONG', 'U', 'UL',
]);

// Os textos do produtor (descrições) aceitam HTML simples; o resto é removido.
export const sanitizeHtml = (html: string) => {
  const documentFragment = new DOMParser().parseFromString(html, 'text/html');

  documentFragment.body.querySelectorAll('*').forEach((element) => {
    if (!ALLOWED_HTML_TAGS.has(element.tagName)) {
      element.replaceWith(...Array.from(element.childNodes));
      return;
    }

    Array.from(element.attributes).forEach((attribute) => {
      const keepLinkAttribute = element.tagName === 'A'
        && ['href', 'title', 'target'].includes(attribute.name);

      if (!keepLinkAttribute) {
        element.removeAttribute(attribute.name);
      }
    });

    if (element.tagName === 'A') {
      const href = element.getAttribute('href');
      if (href && !/^(https?:|mailto:|\/|#)/i.test(href)) {
        element.removeAttribute('href');
      }

      if (element.getAttribute('target') === '_blank') {
        element.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });

  return documentFragment.body.innerHTML;
};

// Pinheiro simples (3 camadas) com base em (x, y) e altura h
const pine = (x: number, y: number, h: number) => {
  const w = h * 0.42;
  return [0, 0.3, 0.58].map((t) => {
    const top = y - h + h * t * 0.85;
    const bottom = y - h * (0.42 - t * 0.7) * 0.6 - (0.58 - t) * h * 0.4;
    const half = w * (0.45 + t * 0.55);
    return `M${x} ${top} L${x + half} ${bottom} L${x - half} ${bottom} Z`;
  }).join(' ') + ` M${x - 1.5} ${y} h3 v-${h * 0.22} h-3 Z`;
};

const mix = (pct: number, base: string) => `color-mix(in srgb, var(--theme-secondary) ${pct}%, ${base})`;

// Paisagem do banner: tons derivados da cor secundária do tema
const Landscape: React.FC = () => {
  const backTrees = [[548, 236, 46], [566, 240, 38], [585, 238, 44], [700, 230, 50], [718, 236, 40]];
  const frontTrees = [[610, 270, 58], [632, 272, 70], [655, 270, 52], [676, 274, 64], [722, 270, 80], [742, 274, 60]];
  return (
    <svg viewBox="0 0 740 270" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="tv-hero-glow" cx="0.75" cy="0.3" r="0.55">
          <stop offset="0" style={{ stopColor: mix(12, '#DDEFC4'), stopOpacity: 0.32 }} />
          <stop offset="1" style={{ stopColor: mix(8, '#0A3A2A'), stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="tv-hero-fade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.28" style={{ stopColor: 'var(--theme-hero-bg)', stopOpacity: 1 }} />
          <stop offset="0.62" style={{ stopColor: 'var(--theme-hero-bg)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <rect width="740" height="270" fill="url(#tv-hero-glow)" />
      <circle cx="560" cy="86" r="40" style={{ fill: mix(10, '#EEF3D2') }} />
      <g fill="none" strokeWidth="2.2" strokeLinecap="round" style={{ stroke: mix(6, '#0B2A20') }}>
        <path d="M455 42 q6 -6 12 0 q6 -6 12 0" />
        <path d="M480 54 q5 -5 10 0 q5 -5 10 0" />
        <path d="M502 34 q5 -5 10 0 q5 -5 10 0" />
      </g>
      <path d="M380 270 L470 150 L530 200 L600 110 L700 190 L740 160 L740 270 Z" style={{ fill: mix(10, '#2C6E57') }} opacity="0.9" />
      <path d="M330 270 L430 190 L500 225 L590 160 L690 230 L740 205 L740 270 Z" style={{ fill: mix(12, '#1F5E47') }} />
      <g style={{ fill: mix(6, '#0F4434') }}>
        {backTrees.map(([x, y, h]) => <path key={`b${x}`} d={pine(x, y, h)} />)}
      </g>
      <path d="M430 270 C520 215 600 190 660 140 L740 150 L740 270 Z" style={{ fill: mix(28, '#3E9A4E') }} />
      <path
        d="M688 150 C676 175 626 182 640 205 C652 225 600 236 560 270"
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
        style={{ stroke: mix(18, '#D6ECB2') }}
        opacity="0.9"
      />
      <line x1="642" y1="148" x2="642" y2="70" strokeWidth="2.5" style={{ stroke: mix(10, '#1A2A22') }} />
      <path d="M643 72 L676 78 L668 86 L676 94 L643 90 Z" style={{ fill: 'var(--theme-primary)' }} />
      <g style={{ fill: mix(4, '#0A3326') }}>
        {frontTrees.map(([x, y, h]) => <path key={`f${x}`} d={pine(x, y, h)} />)}
      </g>
      <rect width="740" height="270" fill="url(#tv-hero-fade)" />
    </svg>
  );
};

interface HeroBannerProps {
  // Curso em andamento para "Continue estudando"; sem ele, mostra o texto de boas-vindas do produtor
  course: Course | null;
  onContinue: (course: Course) => void;
  opening?: boolean;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ course, onContinue, opening = false }) => {
  const { theme } = useAuth();
  const total = course?.totalLessons ?? 0;
  const done = Math.min(course?.apiProgress?.completedLessons ?? 0, total || Infinity);
  const percent = Math.min(Math.max(Math.round(course?.apiProgress?.percentage ?? 0), 0), 100);
  const position = course?.nextLesson?.position ?? Math.min(done + 1, total || 1);

  return (
    <section
      className="relative isolate min-h-[268px] overflow-hidden rounded-[20px] text-white"
      style={{ background: 'linear-gradient(115deg, var(--theme-hero-bg) 0%, var(--theme-hero-bg) 45%, var(--theme-hero-bg-2) 100%)' }}
    >
      {theme.wallpaperUrl ? (
        <>
          <img
            src={theme.wallpaperUrl}
            alt=""
            referrerPolicy="no-referrer"
            aria-hidden="true"
            className="absolute inset-y-0 right-0 h-full w-full object-cover md:w-[68%]"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(90deg, var(--theme-hero-bg) 32%, color-mix(in srgb, var(--theme-hero-bg) 55%, transparent) 62%, transparent 100%)' }}
          />
        </>
      ) : (
        <div className="absolute inset-0 opacity-40 md:opacity-100">
          <Landscape />
        </div>
      )}

      <div className="relative z-10 flex min-h-[268px] max-w-[500px] flex-col justify-center p-7 md:p-9">
        {course ? (
          <>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--theme-primary)]">
              <PlayCircle className="h-[18px] w-[18px]" strokeWidth={2} />
              Continue estudando
            </p>
            <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-tight md:text-[32px]">{course.title}</h2>
            {total > 0 && (
              <p className="mt-2 text-[15px] text-white/85">
                Aula {position} de {total}
                {course.nextLesson?.title ? ` · ${course.nextLesson.title}` : ''}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <button
                type="button"
                onClick={() => onContinue(course)}
                disabled={opening}
                className="theme-primary-bg flex h-12 items-center gap-2.5 rounded-xl px-6 text-[15px] font-bold text-[var(--theme-on-primary)] transition hover:brightness-105 disabled:opacity-70"
              >
                <Play className="h-4 w-4 fill-current" />
                {opening ? 'Abrindo...' : percent > 0 ? 'Continuar aula' : 'Começar curso'}
              </button>
              {total > 0 && (
                <div className="w-[176px]">
                  <div className="flex items-center justify-between text-xs text-white/85">
                    <span>{done} de {total} aulas concluídas</span>
                    <span className="font-bold text-white">{percent}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-[var(--theme-primary)]" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Sem curso em andamento: textos de boas-vindas personalizados pelo produtor */}
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--theme-primary)]">
              <Sparkles className="h-[18px] w-[18px]" />
              {theme.memberAreaTitle}
            </p>
            <div
              className="mt-4 text-[28px] font-bold leading-tight tracking-tight md:text-[32px] [&_*]:text-inherit"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(theme.primaryDescription) }}
            />
            <div
              className="mt-3 text-[15px] leading-relaxed text-white/80 [&_a]:underline [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(theme.secondaryDescription) }}
            />
          </>
        )}
      </div>
    </section>
  );
};
