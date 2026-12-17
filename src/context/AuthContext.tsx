import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AUTH_STORAGE_KEY = 'aluradev_auth';
const THEME_STORAGE_KEY = 'aluradev_theme';
const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export interface PlatformTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  logoUrl: string | null;
  wallpaperUrl: string | null;
  loginWallpaperUrl: string | null;
  instructorPhotoUrl: string | null;
  instructorName: string;
  footerText: string;
  footerSubtext: string;
  memberAreaTitle: string;
  primaryDescription: string;
  secondaryDescription: string;
  loginTitle: string;
  loginSubtitle: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
}

const DEFAULT_THEME: PlatformTheme = {
  // Tema padrão Trevofy; o produtor personaliza pelo painel
  primaryColor: '#8BF62A',
  secondaryColor: '#34B818',
  backgroundColor: '#0A1218',
  surfaceColor: '#111C23',
  textColor: '#F2F5F7',
  mutedTextColor: '#8A97A0',
  logoUrl: null,
  wallpaperUrl: null,
  loginWallpaperUrl: null,
  instructorPhotoUrl: null,
  instructorName: 'Nome professor',
  footerText: '© 2026 TREVOFY. TODOS OS DIREITOS RESERVADOS.',
  footerSubtext: 'Plataforma Avançada de Treinamento e Carreira Técnico-Científica.',
  memberAreaTitle: 'CATÁLOGO OFICIAL TREVOFY',
  primaryDescription: 'Aprenda no seu ritmo. Evolua com prática.',
  secondaryDescription: 'Consulte abaixo somente os cursos disponíveis para sua conta, carregados diretamente da plataforma.',
  loginTitle: 'Bem-vindo de volta',
  loginSubtitle: 'Entre com suas credenciais para continuar seus estudos.',
  heroTitle: 'Conhecimento técnico para',
  heroHighlight: 'construir o futuro.',
  heroSubtitle: 'Acesse trilhas práticas, acompanhe sua evolução e transforme cada aula em progresso real para sua carreira.',
};

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  owner_id?: string | null;
  current_plan_id?: string | null;
  avatar_url?: string | null;
}

interface AuthSession {
  token: string;
  user?: AuthUser;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  theme: PlatformTheme;
  // Tema noturno: modo efetivo na tela e a troca escolhida pelo membro (salva no navegador)
  colorMode: ColorMode;
  toggleColorMode: () => void;
  login: (credentials: LoginCredentials) => Promise<void>;
  refreshUser: () => Promise<AuthUser>;
  logout: () => void;
}

interface LoginResponse {
  token?: string;
  message?: string;
  error?: string;
  code?: string;
}

export class LoginError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
  }
}

interface MeResponse {
  user?: AuthUser;
  message?: string;
  error?: string;
}

interface ThemeColorsResponse {
  primary_color?: string;
  secondary_color?: string;
  background_color?: string;
  surface_color?: string;
  text_color?: string;
  muted_text_color?: string;
  logo_url?: string | null;
  wallpaper_url?: string | null;
  login_wallpaper_url?: string | null;
  instructor_photo_url?: string | null;
  instructor_name?: string;
  footer_text?: string;
  footer_subtext?: string;
  member_area_title?: string;
  primary_description?: string;
  secondary_description?: string;
  login_title?: string;
  login_subtitle?: string;
  hero_title?: string;
  hero_highlight?: string;
  hero_subtitle?: string;
}

interface ThemeResponse {
  theme?: ThemeColorsResponse & {
    colors?: ThemeColorsResponse;
  };
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const isHexColor = (value: unknown): value is string => (
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
);

const normalizeAssetUrl = (value: unknown) => {
  if (typeof value !== 'string' || !value.trim()) return null;

  try {
    const url = new URL(value);
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    return value.startsWith('/') ? value : null;
  }

  return value;
};

const normalizeThemeText = (value: unknown, fallback: string) => (
  typeof value === 'string' && value.trim() ? value.trim() : fallback
);

function readStoredTheme(): PlatformTheme {
  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  if (!storedTheme) return DEFAULT_THEME;

  try {
    const theme = JSON.parse(storedTheme) as PlatformTheme;
    return {
      primaryColor: isHexColor(theme.primaryColor) ? theme.primaryColor : DEFAULT_THEME.primaryColor,
      secondaryColor: isHexColor(theme.secondaryColor) ? theme.secondaryColor : DEFAULT_THEME.secondaryColor,
      backgroundColor: isHexColor(theme.backgroundColor) ? theme.backgroundColor : DEFAULT_THEME.backgroundColor,
      surfaceColor: isHexColor(theme.surfaceColor) ? theme.surfaceColor : DEFAULT_THEME.surfaceColor,
      textColor: isHexColor(theme.textColor) ? theme.textColor : DEFAULT_THEME.textColor,
      mutedTextColor: isHexColor(theme.mutedTextColor) ? theme.mutedTextColor : DEFAULT_THEME.mutedTextColor,
      logoUrl: normalizeAssetUrl(theme.logoUrl),
      wallpaperUrl: normalizeAssetUrl(theme.wallpaperUrl),
      loginWallpaperUrl: normalizeAssetUrl(theme.loginWallpaperUrl),
      instructorPhotoUrl: normalizeAssetUrl(theme.instructorPhotoUrl),
      instructorName: normalizeThemeText(theme.instructorName, DEFAULT_THEME.instructorName),
      footerText: normalizeThemeText(theme.footerText, DEFAULT_THEME.footerText),
      footerSubtext: normalizeThemeText(theme.footerSubtext, DEFAULT_THEME.footerSubtext),
      memberAreaTitle: normalizeThemeText(theme.memberAreaTitle, DEFAULT_THEME.memberAreaTitle),
      primaryDescription: normalizeThemeText(theme.primaryDescription, DEFAULT_THEME.primaryDescription),
      secondaryDescription: normalizeThemeText(theme.secondaryDescription, DEFAULT_THEME.secondaryDescription),
      loginTitle: normalizeThemeText(theme.loginTitle, DEFAULT_THEME.loginTitle),
      loginSubtitle: normalizeThemeText(theme.loginSubtitle, DEFAULT_THEME.loginSubtitle),
      heroTitle: normalizeThemeText(theme.heroTitle, DEFAULT_THEME.heroTitle),
      heroHighlight: normalizeThemeText(theme.heroHighlight, DEFAULT_THEME.heroHighlight),
      heroSubtitle: normalizeThemeText(theme.heroSubtitle, DEFAULT_THEME.heroSubtitle),
    };
  } catch {
    localStorage.removeItem(THEME_STORAGE_KEY);
    return DEFAULT_THEME;
  }
}

// Texto legível sobre a cor primária (escuro em cores claras como o verde Trevofy, branco nas escuras)
function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '#FFFFFF';
  const n = parseInt(m[1], 16);
  const lin = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  const darkL = 0.0318; // #143A00
  return (L + 0.05) / (darkL + 0.05) >= 1.05 / (L + 0.05) ? '#143A00' : '#FFFFFF';
}

export type ColorMode = 'light' | 'dark';
const COLOR_MODE_STORAGE_KEY = 'trevofy_color_mode';

// Fundo/superfície/textos de cada modo. As cores de marca (primária e secundária) do produtor nunca mudam.
const MODE_PALETTES: Record<ColorMode, Pick<PlatformTheme, 'backgroundColor' | 'surfaceColor' | 'textColor' | 'mutedTextColor'>> = {
  light: { backgroundColor: '#F5F8F6', surfaceColor: '#FFFFFF', textColor: '#0C0F1E', mutedTextColor: '#6B7280' },
  dark: { backgroundColor: '#0A1218', surfaceColor: '#111C23', textColor: '#F2F5F7', mutedTextColor: '#8A97A0' },
};

function isDarkColor(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return true;
  const n = parseInt(m[1], 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 128;
}

// Modo do tema do produtor (pelo fundo que ele escolheu)
const themeMode = (theme: PlatformTheme): ColorMode => (isDarkColor(theme.backgroundColor) ? 'dark' : 'light');

// A escolha do membro vale só para as cores do produtor em que foi feita:
// se o produtor muda o tema no admin, a escolha antiga é descartada e as cores novas aparecem.
const themeSignature = (theme: PlatformTheme) =>
  [theme.backgroundColor, theme.surfaceColor, theme.textColor, theme.mutedTextColor].join('|').toLowerCase();

interface StoredColorMode { mode: ColorMode; base: string }

function readStoredColorMode(): StoredColorMode | null {
  try {
    const value = JSON.parse(localStorage.getItem(COLOR_MODE_STORAGE_KEY) || 'null') as StoredColorMode | null;
    return value && (value.mode === 'light' || value.mode === 'dark') && typeof value.base === 'string' ? value : null;
  } catch {
    return null;
  }
}

// Sem escolha do membro (ou escolha igual ao modo do produtor) = cores do produtor intactas;
// no modo oposto, troca só fundo, superfície e textos.
function applyTheme(theme: PlatformTheme, mode: ColorMode) {
  const root = document.documentElement;
  const colors = mode === themeMode(theme) ? theme : { ...theme, ...MODE_PALETTES[mode] };
  root.style.setProperty('--theme-on-primary', readableOn(colors.primaryColor));
  root.style.setProperty('--theme-primary', colors.primaryColor);
  root.style.setProperty('--theme-secondary', colors.secondaryColor);
  root.style.setProperty('--theme-background', colors.backgroundColor);
  root.style.setProperty('--theme-surface', colors.surfaceColor);
  root.style.setProperty('--theme-text', colors.textColor);
  root.style.setProperty('--theme-muted-text', colors.mutedTextColor);
  root.style.colorScheme = mode;
  root.dataset.colorMode = mode;
  root.classList.add('dynamic-theme');
  // ponytail: título da aba = título cadastrado nas configs da área de membros
  document.title = theme.memberAreaTitle;
}

function readStoredSession(): AuthSession | null {
  const storedSession = localStorage.getItem(AUTH_STORAGE_KEY);

  if (!storedSession) {
    return null;
  }

  try {
    const session = JSON.parse(storedSession) as AuthSession;
    return session.token ? session : null;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

async function fetchCurrentUser(token: string): Promise<AuthUser> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error('Não foi possível validar sua sessão com o servidor.');
  }

  const data = (await response.json().catch(() => ({}))) as MeResponse;

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Sua sessão expirou. Entre novamente.');
  }

  if (!data.user) {
    throw new Error('O servidor não retornou os dados do usuário.');
  }

  return data.user;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(readStoredSession);
  const [theme, setTheme] = useState<PlatformTheme>(readStoredTheme);
  const [isLoading, setIsLoading] = useState(Boolean(session?.token));
  const [storedMode, setStoredMode] = useState<StoredColorMode | null>(readStoredColorMode);
  const preferredMode = storedMode && storedMode.base === themeSignature(theme) ? storedMode.mode : null;
  const colorMode: ColorMode = preferredMode ?? themeMode(theme);

  useEffect(() => {
    applyTheme(theme, colorMode);
  }, [theme, colorMode]);

  const toggleColorMode = () => {
    const next: StoredColorMode = { mode: colorMode === 'dark' ? 'light' : 'dark', base: themeSignature(theme) };
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, JSON.stringify(next));
    setStoredMode(next);
  };

  useEffect(() => {
    let isActive = true;

    // ponytail: theme id comes from ?id= or the first URL path segment (/:id); without it, the API returns the default theme
    const themeId = new URLSearchParams(window.location.search).get('id')
      || window.location.pathname.replace(/^\/+/, '').split('/')[0];
    const query = themeId ? `?id=${encodeURIComponent(themeId)}` : '';

    fetch(`${API_BASE_URL}/api/v1/theme${query}`, {
      // ponytail: with an id the theme is public; only fall back to the token when there's no id
      headers: !themeId && session?.token ? { Authorization: `Bearer ${session.token}` } : {},
    })
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as ThemeResponse;
        if (!response.ok || !data.theme) {
          throw new Error('Tema indisponível.');
        }

        const colors = data.theme.colors ?? data.theme;

        return {
          primaryColor: isHexColor(colors.primary_color)
            ? colors.primary_color
            : DEFAULT_THEME.primaryColor,
          secondaryColor: isHexColor(colors.secondary_color)
            ? colors.secondary_color
            : DEFAULT_THEME.secondaryColor,
          backgroundColor: isHexColor(colors.background_color)
            ? colors.background_color
            : DEFAULT_THEME.backgroundColor,
          surfaceColor: isHexColor(colors.surface_color)
            ? colors.surface_color
            : DEFAULT_THEME.surfaceColor,
          textColor: isHexColor(colors.text_color)
            ? colors.text_color
            : DEFAULT_THEME.textColor,
          mutedTextColor: isHexColor(colors.muted_text_color)
            ? colors.muted_text_color
            : DEFAULT_THEME.mutedTextColor,
          logoUrl: normalizeAssetUrl(colors.logo_url ?? data.theme.logo_url),
          wallpaperUrl: normalizeAssetUrl(colors.wallpaper_url ?? data.theme.wallpaper_url),
          loginWallpaperUrl: normalizeAssetUrl(
            colors.login_wallpaper_url ?? data.theme.login_wallpaper_url,
          ),
          instructorPhotoUrl: normalizeAssetUrl(
            colors.instructor_photo_url ?? data.theme.instructor_photo_url,
          ),
          instructorName: normalizeThemeText(
            data.theme.instructor_name,
            DEFAULT_THEME.instructorName,
          ),
          footerText: normalizeThemeText(data.theme.footer_text, DEFAULT_THEME.footerText),
          footerSubtext: normalizeThemeText(
            data.theme.footer_subtext,
            DEFAULT_THEME.footerSubtext,
          ),
          memberAreaTitle: normalizeThemeText(
            data.theme.member_area_title,
            DEFAULT_THEME.memberAreaTitle,
          ),
          primaryDescription: normalizeThemeText(
            data.theme.primary_description,
            DEFAULT_THEME.primaryDescription,
          ),
          secondaryDescription: normalizeThemeText(
            data.theme.secondary_description,
            DEFAULT_THEME.secondaryDescription,
          ),
          loginTitle: normalizeThemeText(
            data.theme.login_title,
            DEFAULT_THEME.loginTitle,
          ),
          loginSubtitle: normalizeThemeText(
            data.theme.login_subtitle,
            DEFAULT_THEME.loginSubtitle,
          ),
          heroTitle: normalizeThemeText(
            data.theme.hero_title,
            DEFAULT_THEME.heroTitle,
          ),
          heroHighlight: normalizeThemeText(
            data.theme.hero_highlight,
            DEFAULT_THEME.heroHighlight,
          ),
          heroSubtitle: normalizeThemeText(
            data.theme.hero_subtitle,
            DEFAULT_THEME.heroSubtitle,
          ),
        };
      })
      .then((nextTheme) => {
        if (!isActive) return;
        localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(nextTheme));
        setTheme(nextTheme);
      })
      .catch(() => {
        // Keep the cached theme when the endpoint is temporarily unavailable.
      });

    return () => {
      isActive = false;
    };
  }, [session?.token]);

  useEffect(() => {
    if (!session?.token) {
      setIsLoading(false);
      return;
    }

    let isActive = true;

    fetchCurrentUser(session.token)
      .then((user) => {
        if (!isActive) return;

        const validatedSession = { token: session.token, user };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(validatedSession));
        setSession(validatedSession);
      })
      .catch(() => {
        if (!isActive) return;

        localStorage.removeItem(AUTH_STORAGE_KEY);
        setSession(null);
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [session?.token]);

  const login = async ({ email, password }: LoginCredentials) => {
    let response: Response;

    try {
      response = await fetch(`${API_BASE_URL}/api/v1/auth/member/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      throw new Error('Não foi possível conectar ao servidor. Tente novamente em instantes.');
    }

    const data = (await response.json().catch(() => ({}))) as LoginResponse;

    if (!response.ok) {
      throw new LoginError(data.error || data.message || 'E-mail ou senha inválidos.', data.code);
    }

    if (!data.token) {
      throw new Error('O servidor não retornou um token de acesso.');
    }

    const user = await fetchCurrentUser(data.token);
    const nextSession = {
      token: data.token,
      user,
    };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const refreshUser = async () => {
    if (!session?.token) {
      throw new Error('Nenhuma sessão ativa.');
    }

    const user = await fetchCurrentUser(session.token);
    const refreshedSession = { token: session.token, user };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(refreshedSession));
    setSession(refreshedSession);
    return user;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
  };

  const value = useMemo<AuthContextValue>(() => ({
    session,
    isAuthenticated: Boolean(session?.token && session.user),
    isLoading,
    theme,
    colorMode,
    toggleColorMode,
    login,
    refreshUser,
    logout,
  }), [isLoading, session, theme, colorMode]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }

  return context;
};
