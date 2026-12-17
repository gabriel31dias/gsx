import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

// Marca Trevofy padrão: trevo verde + nome na cor de texto do tema (funciona em tema claro ou escuro)
const TrevoIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg height={size} viewBox="0 0 46 50" fill="none" aria-hidden="true" className="shrink-0">
    <path d="M7 1H17.5L23 13.5L28.5 1H39Q45 1 45 7V17.5L34.5 23L45 28.5V39Q45 45 39 45H28.5L23 33.5L17.5 45H7Q1 45 1 39V28.5L11.5 23L1 17.5V7Q1 1 7 1Z" fill="#74E83A" stroke="#74E83A" strokeWidth="2" strokeLinejoin="round" />
    <path d="M22 38C22 43.5 19.5 47 15.5 48.5" stroke="#74E83A" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

const TrevofyWordmark: React.FC<{ size: number }> = ({ size }) => (
  <span role="img" aria-label="Trevofy" className="inline-flex items-center" style={{ gap: size * 0.23 }}>
    <TrevoIcon size={size} />
    <span
      className="relative whitespace-nowrap font-semibold text-[var(--theme-text)]"
      style={{ fontSize: size * 0.98, lineHeight: 1, letterSpacing: '-0.045em', marginTop: -size * 0.15 }}
    >
      trevofy
      <span className="absolute font-medium" style={{ fontSize: size * 0.2, top: size * 0.2, right: -size * 0.2, letterSpacing: 0 }}>®</span>
    </span>
  </span>
);

interface BrandLogoProps {
  compact?: boolean;
  showSubtitle?: boolean;
  iconOnly?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  showSubtitle = true,
  iconOnly = false,
  className = '',
}) => {
  const { theme } = useAuth();
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [theme.logoUrl]);

  if (theme.logoUrl && !imageFailed) {
    return (
      <img
        src={theme.logoUrl}
        alt="Logo da plataforma"
        className={`${iconOnly ? 'h-8 w-8 rounded-lg object-contain' : compact ? 'h-8 max-w-36' : 'h-10 max-w-44'} object-left ${className}`}
        onError={() => setImageFailed(true)}
      />
    );
  }

  if (iconOnly) {
    return (
      <span className={`inline-flex h-8 w-8 items-center justify-center ${className}`}>
        <TrevoIcon size={28} />
      </span>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <TrevofyWordmark size={compact ? 24 : 30} />
      {showSubtitle && (
        <div className="flex flex-col">
          <span className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--theme-muted-text)]">
            Hub de carreira
          </span>
        </div>
      )}
    </div>
  );
};
