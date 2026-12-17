import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_AVATAR, usePlatform } from '../context/PlatformContext';
import { 
  User, 
  Mail, 
  KeyRound, 
  Award, 
  Heart, 
  History, 
  Settings, 
  Camera, 
  CheckCircle, 
  Star, 
  Trash2,
  Calendar,
  CreditCard,
  Crown,
  LogIn,
  PlayCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { CertificateGenerator } from './CertificateGenerator';

export const StudentProfile: React.FC = () => {

  const { 
    currentUser, 
    updateProfile, 
    changePassword, 
    certificates, 
    courses, 
    favoriteCourseIds, 
    toggleFavorite, 
    activityLogs, 
    activitiesLoading,
    activitiesError,
    refreshActivities,
    achievementsLoading,
    achievementsError,
    refreshAchievements,
    badges,
    navigateTo,
    xpProgress,
    billing,
    billingLoading,
    refreshBilling,
    uploadAvatar,
    removeAvatar,
  } = usePlatform();

  const xp = xpProgress;

  // local states for inputs
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const [activeTab, setActiveTab] = useState<'profile' | 'favorites' | 'badges' | 'history' | 'billing'>('profile');
  const [selectedCertCourseId, setSelectedCertCourseId] = useState<string | null>(null);

  // A foto chega depois do /auth/me: acompanha o contexto enquanto o usuário não mexe.
  useEffect(() => {
    setAvatar(currentUser.avatar);
  }, [currentUser.avatar]);

  useEffect(() => {
    if (activeTab === 'history') {
      void refreshActivities();
    }

    if (activeTab === 'badges') {
      void refreshAchievements();
    }

    if (activeTab === 'billing') {
      void refreshBilling();
    }
  }, [activeTab]);

  const brl = (value: number | string) =>
    Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const paymentLabel = (method: string | null) => {
    if (method === 'pix') return 'PIX Instantâneo';
    if (method === 'credit_card') return 'Cartão de Crédito';
    return method || '—';
  };

  const formatActivityDate = (date: string) => {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return date;

    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'America/Sao_Paulo',
    }).format(parsedDate);
  };

  const getActivityIcon = (type: string) => {
    if (type === 'login') return LogIn;
    if (type === 'lesson_progress') return PlayCircle;
    if (type === 'lesson_completed') return CheckCircle;
    return History;
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    updateProfile(name, email, avatar);
    alert("Perfil de aluno atualizado com sucesso!");
  };

  const handleChangePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPass.trim() || !currentPass.trim()) {
      alert("Preencha todos os campos correspondentes!");
      return;
    }
    if (newPass !== confirmPass) {
      alert("A nova senha e confirmação diferem!");
      return;
    }
    changePassword(newPass);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    alert("Senha interna modificada com sucesso!");
  };

  // Upload da foto de perfil: valida no cliente e deixa o back validar de novo.
  const handleAvatarFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // permite reenviar o mesmo arquivo
    if (!file) return;

    setAvatarError('');
    if (!file.type.startsWith('image/')) {
      setAvatarError('Escolha um arquivo de imagem.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('A imagem precisa ter no máximo 5MB.');
      return;
    }

    setAvatarUploading(true);
    try {
      const url = await uploadAvatar(file);
      if (url) setAvatar(url);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Falha ao enviar a foto.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleAvatarRemove = async () => {
    setAvatarError('');
    setAvatarUploading(true);
    try {
      await removeAvatar();
      setAvatar(DEFAULT_AVATAR);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Falha ao remover a foto.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const favoriteCourses = courses.filter(c => favoriteCourseIds.includes(c.id));

  return (
    <div className="bg-[var(--theme-background)] min-h-screen text-[var(--theme-text)] max-w-7xl mx-auto px-4 lg:px-10 py-8 space-y-8 pb-20 animate-fadeIn">
      
      {/* Profile Header Card */}
      <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)]/80 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row items-center gap-6 z-10">
          {/* Avatar: clique abre o seletor de arquivo e envia pro back */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarUploading}
              title="Trocar foto de perfil"
              className="relative group cursor-pointer rounded-2xl disabled:cursor-wait"
            >
              <img
                referrerPolicy="no-referrer"
                src={avatar}
                alt={currentUser.name}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-[var(--theme-primary)]/30 shadow-xl"
              />
              <div className={`absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center transition-all ${avatarUploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                {avatarUploading
                  ? <Loader2 className="w-5 h-5 text-[var(--theme-text)] animate-spin" />
                  : <Camera className="w-5 h-5 text-[var(--theme-text)]" />}
              </div>
              <span className="absolute -bottom-1.5 -right-1.5 bg-[var(--theme-primary)] p-2 rounded-xl font-bold shadow-lg">
                <Camera className="w-3.5 h-3.5 text-[var(--theme-text)]" />
              </span>
            </button>

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarFile}
              className="hidden"
            />

            {avatar !== DEFAULT_AVATAR && (
              <button
                type="button"
                onClick={handleAvatarRemove}
                disabled={avatarUploading}
                className="text-[10px] font-bold text-[var(--theme-muted-text)] hover:text-red-400 transition disabled:opacity-50"
              >
                Remover foto
              </button>
            )}

            {avatarError && (
              <p className="max-w-[8rem] text-center text-[10px] text-red-400">{avatarError}</p>
            )}
          </div>

          <div className="text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--theme-text)]">{currentUser.name}</h2>
              {currentUser.membershipStatus === 'active' && (
                <span className="bg-[var(--theme-primary)]/10 border border-[var(--theme-primary)]/20 text-[var(--theme-primary)] text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full uppercase flex items-center gap-1.5 shadow">
                  <Crown className="w-3.5 h-3.5 fill-[var(--theme-primary)]/10 text-[var(--theme-primary)]" />
                  Membro Trevofy {currentUser.membershipPlan === 'Nenhum' ? 'Standard' : currentUser.membershipPlan}
                </span>
              )}
            </div>
            <p className="text-[var(--theme-muted-text)] text-xs font-mono">{currentUser.email}</p>
            <div className="flex items-center gap-1.5 text-xs text-[var(--theme-muted-text)] justify-center md:justify-start">
              <Calendar className="w-3.5 h-3.5" />
              <span>Estudante desde {currentUser.joinedAt}</span>
            </div>
          </div>
        </div>        {/* Level metrics gamification overview */}
        <div className="bg-[var(--theme-surface-2)] border border-[var(--theme-border)]/80 p-4 rounded-2xl grid grid-cols-3 gap-3 md:flex md:items-center md:gap-6 md:divide-x md:divide-[var(--theme-border)]/80 z-10 shadow-md w-full md:w-auto">
          <div className="text-center px-1 md:px-2">
            <span className="text-[9px] md:text-[10px] text-[var(--theme-muted-text)] font-bold uppercase tracking-wider block font-mono">Pontos</span>
            <span className="text-sm md:text-lg font-black text-amber-500 font-mono mt-0.5 block">{xp?.points ?? currentUser.points} XP</span>
          </div>
          <div className="text-center px-1 md:pl-6 md:pr-2 border-l border-[var(--theme-border)]/80 md:border-none">
            <span className="text-[9px] md:text-[10px] text-[var(--theme-muted-text)] font-bold uppercase tracking-wider block font-mono">Diplomas</span>
            <span className="text-sm md:text-lg font-black text-[var(--theme-primary)] font-mono mt-0.5 block">{certificates.length}</span>
          </div>
          <div className="text-center px-1 md:pl-6 md:pr-2 border-l border-[var(--theme-border)]/80 md:border-none">
            <span className="text-[9px] md:text-[10px] text-[var(--theme-muted-text)] font-bold uppercase tracking-wider block font-mono">Medalhas</span>
            <span className="text-sm md:text-lg font-black text-[var(--theme-secondary)] font-mono mt-0.5 block">
              {badges.filter(b => b.unlockedAt).length} / {badges.length}
            </span>
          </div>
        </div>
      </div>

      {/* XP / Level progression */}
      {xp && (
        <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)]/80 rounded-3xl p-5 md:p-6 shadow-md">
          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 font-black text-base font-mono shrink-0">
                {xp.level}
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-[var(--theme-text)]">Nível {xp.level}</p>
                <p className="text-[10px] text-[var(--theme-muted-text)] font-mono">{xp.points} XP acumulados</p>
              </div>
            </div>
            <span className="text-[10px] text-[var(--theme-muted-text)] font-mono">
              {xp.xp_into_level} / {xp.xp_for_next_level} XP para o nível {xp.level + 1}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--theme-surface-2)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-[var(--theme-primary)] transition-all duration-500"
              style={{ width: `${Math.min(100, xp.percent)}%` }}
            />
          </div>
        </div>
      )}

      {/* Main split tab layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Navigation layout tab sidebar */}
        <div className="w-full lg:w-[25%] flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible pb-2.5 lg:pb-0 gap-2 lg:gap-0 lg:space-y-2 shrink-0 scrollbar-none">
          {[
            { id: 'profile', label: 'Dados do Perfil', icon: Settings },
            { id: 'favorites', label: 'Meus Favoritos', icon: Heart },
            { id: 'badges', label: 'Minhas Conquistas', icon: Award },
            { id: 'history', label: 'Histórico de Estudo', icon: History },
            { id: 'billing', label: 'Plano & Cobrança', icon: CreditCard }
          ].map(tab => {
            const Icon = tab.icon;
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`whitespace-nowrap shrink-0 lg:w-full text-left font-bold text-xs px-4 py-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                  isTabActive
                  ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary)] text-[var(--theme-on-primary)] border-transparent shadow'
                  : 'bg-[var(--theme-surface)] text-[var(--theme-muted-text)] border-[var(--theme-border)] hover:text-[var(--theme-text)] hover:border-[var(--theme-border)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[var(--theme-primary)]" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active tab content area */}
        <div className="flex-grow bg-[var(--theme-surface)] border border-[var(--theme-border)]/80 rounded-3xl p-6 md:p-8 shadow-md">
          
          {/* PROFILE DATA TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* Form: Name & Email */}
              <form onSubmit={handleUpdate} className="space-y-4">
                <h3 className="font-bold text-xs text-[var(--theme-primary)] tracking-wider uppercase border-b border-[var(--theme-border)]/50 pb-2.5 font-mono">Informações Pessoais</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs text-[var(--theme-muted-text)] block font-semibold">Nome Completo</label>
                    <input 
                      type="text"
                      className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-xs text-[var(--theme-text)] focus:outline-none focus:border-[var(--theme-primary)]"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-[var(--theme-muted-text)] block font-semibold">E-mail Cadastrado</label>
                    <input 
                      type="email"
                      className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-xs text-[var(--theme-text)] focus:outline-none focus:border-[var(--theme-primary)]"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  className="bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] font-bold text-xs text-[var(--theme-on-primary)] px-5 py-2.5 rounded-xl transition cursor-pointer border border-[var(--theme-primary)]/20"
                >
                  Salvar Alterações
                </button>
              </form>

              {/* Password update segment */}
              <form onSubmit={handleChangePass} className="space-y-4 pt-4 border-t border-[var(--theme-border)]/50">
                <h3 className="font-bold text-xs text-[var(--theme-primary)] tracking-wider uppercase border-b border-[var(--theme-border)]/50 pb-2.5 font-mono">Alteração de Senha</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs text-[var(--theme-muted-text)] block font-semibold">Senha Atual</label>
                    <input 
                      type="password"
                      className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-xs text-[var(--theme-text)] focus:outline-none focus:border-[var(--theme-primary)]"
                      value={currentPass}
                      onChange={(e) => setCurrentPass(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-[var(--theme-muted-text)] block font-semibold">Nova Senha</label>
                    <input 
                      type="password"
                      className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-xs text-[var(--theme-text)] focus:outline-none focus:border-[var(--theme-primary)]"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="Mínimo 6 dígitos"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-[var(--theme-muted-text)] block font-semibold">Confirmar Nova Senha</label>
                    <input 
                      type="password"
                      className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-xs text-[var(--theme-text)] focus:outline-none focus:border-[var(--theme-primary)]"
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  className="bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] font-bold text-xs text-[var(--theme-on-primary)] px-5 py-2.5 rounded-xl transition cursor-pointer border border-[var(--theme-primary)]/20"
                >
                  Modificar Senha
                </button>
              </form>

            </div>
          )}

          {/* FAVORITES VIEW TAB */}
          {activeTab === 'favorites' && (
            <div className="space-y-6 animate-fadeIn">
              <h3 className="font-bold text-xs text-[var(--theme-primary)] tracking-wider uppercase border-b border-[var(--theme-border)]/50 pb-2.5 font-mono">Minhas Trilhas Favoritas</h3>
              
              {favoriteCourses.length === 0 ? (
                <p className="text-xs text-[var(--theme-muted-text)] italic py-6 text-center">Nenhum curso adicionado aos favoritos ainda. Volte para home e faça a curadoria!</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {favoriteCourses.map(c => (
                    <div key={c.id} className="bg-[var(--theme-surface-2)]/30 border border-[var(--theme-border)]/80 p-4 rounded-2xl flex items-center gap-4 justify-between hover:border-[var(--theme-primary)]/35 transition shadow-sm">
                      <div className="flex items-center gap-3">
                        <img 
                          referrerPolicy="no-referrer"
                          src={c.coverImage} 
                          alt={c.title} 
                          className="w-16 h-10 object-cover rounded-lg border border-[var(--theme-border)]/40"
                        />
                        <div className="text-left min-w-0 flex-1">
                          <p className="font-bold text-xs text-[var(--theme-text)] leading-tight truncate">{c.title}</p>
                          <p className="text-[10px] text-[var(--theme-muted-text)] mt-0.5">Professor {c.instructor}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => navigateTo('learning', c.id)}
                          className="px-2.5 py-1.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] transition font-bold text-[10px] uppercase tracking-wider rounded-lg cursor-pointer"
                        >
                          Acessar
                        </button>
                        <button 
                          onClick={() => toggleFavorite(c.id)}
                          className="p-1.5 hover:bg-white/5 text-[var(--theme-muted-text)] hover:text-rose-500 transition rounded-lg cursor-pointer"
                          title="Remover"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BADGES ACHIEVEMENTS TAB */}
          {activeTab === 'badges' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-[var(--theme-border)]/50 pb-2.5">
                <h3 className="font-bold text-xs text-[var(--theme-primary)] tracking-wider uppercase font-mono">Central de Conquistas e Medalhas</h3>
                <button
                  type="button"
                  onClick={() => void refreshAchievements()}
                  disabled={achievementsLoading}
                  className="flex items-center gap-1.5 text-[10px] text-[var(--theme-muted-text)] font-mono transition hover:text-[var(--theme-primary)] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${achievementsLoading ? 'animate-spin' : ''}`} />
                  Atualizar
                </button>
              </div>

              {achievementsError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                  {achievementsError}
                </div>
              )}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {achievementsLoading && badges.length === 0 ? (
                  [0, 1, 2, 3].map((item) => (
                    <div key={item} className="h-24 animate-pulse rounded-2xl border border-[var(--theme-border)]/40 bg-[var(--theme-surface-2)]/30" />
                  ))
                ) : badges.map(b => {
                  const isUnlocked = !!b.unlockedAt;
                  return (
                    <div 
                      key={b.id} 
                      className={`p-4 rounded-2xl border flex items-center gap-4 transition-all duration-300 ${
                        isUnlocked 
                        ? 'bg-[var(--theme-secondary)]/6 border-[var(--theme-secondary)]/30 text-[var(--theme-text)]' 
                        : 'bg-[var(--theme-surface-2)]/30 border-[var(--theme-border)]/40 opacity-45 text-[var(--theme-muted-text)] select-none'
                      }`}
                    >
                      <div className={`p-3 rounded-2xl ${isUnlocked ? 'bg-[var(--theme-secondary)]/20 text-[var(--theme-secondary)]' : 'bg-[var(--theme-surface)] text-[var(--theme-muted-text)]'}`}>
                        {b.icon ? (
                          <span className="block text-xl leading-none" aria-hidden="true">{b.icon}</span>
                        ) : (
                          <Award className="w-5 h-5 shrink-0" />
                        )}
                      </div>
                      <div className="text-left">
                        <div className="flex gap-2 items-center">
                          <p className="font-bold text-xs text-[var(--theme-text)] leading-none">{b.title}</p>
                          {isUnlocked && (
                            <span className="bg-[var(--theme-secondary)]/10 border border-[var(--theme-secondary)]/20 text-[var(--theme-secondary)] text-[var(--theme-secondary)] text-[8px] font-bold px-1 rounded uppercase tracking-wider font-mono">
                              Ativo
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--theme-muted-text)] mt-1">{b.description}</p>
                        {isUnlocked && (
                          <p className="text-[9px] text-[var(--theme-muted-text)] mt-1 font-mono">
                            Conquistado em {formatActivityDate(b.unlockedAt!)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* HISTORY ACTIVITY LOG TAB */}
          {activeTab === 'history' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-[var(--theme-border)]/50 pb-2 flex-wrap flex items-center justify-between">
                <h3 className="font-bold text-xs text-[var(--theme-primary)] tracking-wider uppercase font-mono">Histórico Recente de Atividades</h3>
                <button
                  type="button"
                  onClick={() => void refreshActivities()}
                  disabled={activitiesLoading}
                  className="flex items-center gap-1.5 text-[10px] text-[var(--theme-muted-text)] font-mono transition hover:text-[var(--theme-primary)] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${activitiesLoading ? 'animate-spin' : ''}`} />
                  Atualizar
                </button>
              </div>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {activitiesLoading && activityLogs.length === 0 ? (
                  <div className="space-y-3">
                    {[0, 1, 2].map((item) => (
                      <div key={item} className="h-16 animate-pulse rounded-xl border border-[var(--theme-border)]/60 bg-[var(--theme-surface-2)]/30" />
                    ))}
                  </div>
                ) : activitiesError && activityLogs.length === 0 ? (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center">
                    <p className="text-xs text-red-300">{activitiesError}</p>
                    <button
                      type="button"
                      onClick={() => void refreshActivities()}
                      className="mt-3 text-[10px] font-bold text-red-200 underline"
                    >
                      Tentar novamente
                    </button>
                  </div>
                ) : activityLogs.length === 0 ? (
                  <p className="text-xs text-[var(--theme-muted-text)] italic text-center py-6">Nenhuma atividade registrada.</p>
                ) : (
                  activityLogs.map(log => {
                    const ActivityIcon = getActivityIcon(log.type);
                    return (
                      <div key={log.id} className="p-3 bg-[var(--theme-surface-2)]/30 hover:bg-[var(--theme-surface-2)]/50 transition rounded-xl border border-[var(--theme-border)]/60 flex items-start gap-3 text-left">
                        <div className="p-1.5 bg-[var(--theme-primary)]/10 text-[var(--theme-primary)] rounded-lg mt-0.5 shrink-0">
                          <ActivityIcon className="w-3.5 h-3.5" />
                        </div>
                        <div className="text-xs flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-bold text-[var(--theme-text)]">{log.title || 'Atividade'}</p>
                            <span className="shrink-0 text-[9px] text-[var(--theme-muted-text)] font-mono">
                              {formatActivityDate(log.date)}
                            </span>
                          </div>
                          <p className="mt-1 text-[var(--theme-muted-text)]">{log.description}</p>
                          {typeof log.metadata?.percentage === 'number' && (
                            <div className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--theme-surface-2)]">
                              <div
                                className="theme-gradient h-full rounded-full"
                                style={{ width: `${Math.min(100, log.metadata.percentage)}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* BILLING / PLANS MANAGEMENT */}
          {activeTab === 'billing' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-[var(--theme-border)]/50 pb-2.5">
                <h3 className="font-bold text-xs text-[var(--theme-primary)] tracking-wider uppercase font-mono">Gerenciamento de Assinatura</h3>
                <button
                  type="button"
                  onClick={() => void refreshBilling()}
                  disabled={billingLoading}
                  className="flex items-center gap-1.5 text-[10px] text-[var(--theme-muted-text)] font-mono transition hover:text-[var(--theme-primary)] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${billingLoading ? 'animate-spin' : ''}`} />
                  Atualizar
                </button>
              </div>

              {billingLoading && !billing ? (
                <div className="h-24 animate-pulse rounded-2xl border border-[var(--theme-border)]/40 bg-[var(--theme-surface-2)]/30" />
              ) : (
                <div className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border)] p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-left">
                    <p className="text-xs text-[var(--theme-muted-text)]">Status atual da sua ementa de estudos</p>
                    <p className="text-lg font-black text-[var(--theme-text)] mt-1 uppercase tracking-tight flex items-center gap-1.5">
                      Plano {billing?.subscription?.plan_name ?? 'Grátis'}
                      {billing?.subscription && (
                        <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase font-mono">
                          Ativo
                        </span>
                      )}
                    </p>
                    {billing?.subscription ? (
                      <p className="text-xs text-[var(--theme-muted-text)] mt-1 max-w-sm leading-relaxed">
                        {brl(billing.subscription.price)}
                        {billing.subscription.expires_at && (
                          <> · Renova/expira em {formatActivityDate(billing.subscription.expires_at)}</>
                        )}
                      </p>
                    ) : (
                      <p className="text-xs text-[var(--theme-muted-text)] mt-1 max-w-sm leading-relaxed">Você ainda não tem um plano ativo.</p>
                    )}
                  </div>

                  {!billing?.subscription && (
                    <div className="flex gap-2 w-full md:w-auto">
                      <button
                        onClick={() => navigateTo('plans')}
                        className="w-full md:w-auto bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] font-bold text-xs text-[var(--theme-on-primary)] px-5 py-2.5 rounded-xl transition cursor-pointer border border-[var(--theme-primary)]/20 shadow-md"
                      >
                        Assinar um Plano
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Cartão salvo da assinatura recorrente */}
              {billing?.payment_method && (
                <div className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border)] p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-14 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                      <CreditCard className="h-5 w-5 text-[var(--theme-primary)]" />
                    </span>
                    <div>
                      <p className="text-sm font-black text-[var(--theme-text)] uppercase tracking-tight">
                        {billing.payment_method.brand ?? 'Cartão'} •••• {billing.payment_method.last4}
                      </p>
                      <p className="text-xs text-[var(--theme-muted-text)] mt-0.5">
                        {billing.payment_method.holder_name}
                        {billing.payment_method.expiration && <> · validade {billing.payment_method.expiration}</>}
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase font-mono">
                      Renovação automática
                    </span>
                    {billing.payment_method.next_charge_at && (
                      <p className="text-xs text-[var(--theme-muted-text)] mt-1.5">
                        Próxima cobrança em {formatActivityDate(billing.payment_method.next_charge_at)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Invoices Logs list (reais) */}
              <div className="space-y-3">
                <h4 className="font-bold text-[10px] text-[var(--theme-muted-text)] uppercase tracking-widest text-left font-mono">Pagamentos Realizados</h4>
                <div className="border border-[var(--theme-border)]/80 divide-y divide-[var(--theme-border)]/60 rounded-xl overflow-hidden bg-[var(--theme-surface-2)]/30 text-xs">
                  <div className="p-3 flex items-center justify-between text-[var(--theme-text)] font-extrabold bg-[var(--theme-surface)] text-[11px] font-mono">
                    <span>Plano / Data</span>
                    <span>Forma</span>
                    <span>Total</span>
                  </div>
                  {(!billing || billing.invoices.length === 0) ? (
                    <p className="p-4 text-center text-[var(--theme-muted-text)] italic">Nenhum pagamento registrado.</p>
                  ) : (
                    billing.invoices.map((inv) => (
                      <div key={inv.id} className="p-3.5 flex items-center justify-between gap-3">
                        <div className="text-left min-w-0">
                          <p className="font-bold text-[var(--theme-text)] truncate">{inv.plan_name || 'Assinatura'}</p>
                          <span className="text-[10px] text-[var(--theme-muted-text)]">{formatActivityDate(inv.date)}</span>
                        </div>
                        <span className="text-[var(--theme-muted-text)] font-medium shrink-0">{paymentLabel(inv.payment_method)}</span>
                        <span className={`font-mono font-extrabold shrink-0 ${inv.status === 'completed' ? 'text-emerald-400' : 'text-[var(--theme-muted-text)]'}`}>
                          {brl(inv.amount)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Issuing degree helper */}
      {selectedCertCourseId && (
        <CertificateGenerator 
          courseId={selectedCertCourseId} 
          onClose={() => setSelectedCertCourseId(null)} 
        />
      )}

    </div>
  );
};
