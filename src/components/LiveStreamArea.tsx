import React, { useState, useEffect } from 'react';
import { Radio, Users, Send, MapPin, Sparkles, MessageSquare } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export const LiveStreamArea: React.FC = () => {
  const { currentUser, addPoints } = usePlatform();
  const [chatMessages, setChatMessages] = useState([
    { id: 1, user: 'Rodrigo Brandão', msg: 'Melhor aula interativa que assisti hoje!', time: '22:31' },
    { id: 2, user: 'Maria Antônia', msg: 'Estou com dificuldades de configurar a porta do Postgres local.', time: '22:32' },
    { id: 3, user: 'Carlos Henrique', msg: 'O instrutor vai disponibilizar esse layout no GitHub?', time: '22:32' },
  ]);
  const [typedMessage, setTypedMessage] = useState('');
  const [viewerCount, setViewerCount] = useState(1480);

  // Simulate incoming chat messages
  useEffect(() => {
    const chatInterval = setInterval(() => {
      const mockNames = ['Júlio Verne', 'Helena Mota', 'Tadeu Salles', 'Vanessa Costa', 'Ana Julia'];
      const mockQuotes = [
        'Sensacional essa explicação sobre conciliação e renderização!',
        'No TypeScript de alta performance precisa utilizar herança de tipos?',
        'Nossa, que design incrível desse portal Trevofy!',
        'PIX copiado! Acabei de assinar o plano Master Premium.',
        'Trevofy é mil vezes melhor que concorrentes clássicos 🎉'
      ];

      const rollName = mockNames[Math.floor(Math.random() * mockNames.length)];
      const rollQuote = mockQuotes[Math.floor(Math.random() * mockQuotes.length)];
      const nowH = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

      setChatMessages(prev => [...prev, { id: Date.now(), user: rollName, msg: rollQuote, time: nowH }].slice(-15));
      setViewerCount(v => v + Math.floor(Math.random() * 11) - 5);
    }, 4500);

    return () => clearInterval(chatInterval);
  }, []);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      user: currentUser.name,
      msg: typedMessage,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMessage]);
    setTypedMessage('');
    addPoints(10); // Reward active live participation point
  };

  return (
    <div className="bg-[var(--theme-background)] min-h-screen text-[var(--theme-text)] max-w-7xl mx-auto px-4 lg:px-10 py-8 space-y-6 pb-20 animate-fadeIn">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--theme-border)]/50 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--theme-primary)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--theme-primary)]"></span>
            </span>
            <span className="text-xs text-[var(--theme-primary)] font-extrabold tracking-widest uppercase font-mono">TRANSMISSÃO EM TEMPO REAL (LIVE)</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--theme-text)] text-[var(--theme-text)]">Live Class: Arquitetura de Software em Cloud Run</h2>
        </div>

        <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] px-3.5 py-1.5 rounded-xl font-bold text-xs text-[var(--theme-primary)] flex items-center gap-2 w-fit">
          <Users className="w-4 h-4 text-[var(--theme-primary)]" />
          <span>{viewerCount} Assistindo agora</span>
        </div>
      </div>

      {/* Main split: stream player and chat sidebar */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Stream Simulator Panel */}
        <div className="flex-1 space-y-4">
          <div className="relative aspect-[16/9] w-full bg-[var(--theme-surface-2)] rounded-2xl border border-[var(--theme-border)] shadow-2xl flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--theme-background)] via-[var(--theme-primary)]/10 to-black/80" />
            
            {/* Live Indicator Icon */}
            <span className="absolute top-4 left-4 bg-[var(--theme-primary)] text-[var(--theme-on-primary)] font-extrabold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-md flex items-center gap-1.5 shadow">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span>AO VIVO</span>
            </span>

            {/* Simulated Speaker View */}
            <div className="z-10 text-center space-y-4 max-w-sm px-4">
              <div className="w-20 h-20 bg-gradient-to-tr from-[var(--theme-primary)] to-[var(--theme-secondary)] p-1 rounded-3xl mx-auto shadow-2xl">
                <img 
                  referrerPolicy="no-referrer"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" 
                  alt="Live Host" 
                  className="w-full h-full object-cover rounded-[20px]"
                />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[var(--theme-muted-text)] font-medium">Instrutora Responsável</p>
                <p className="font-extrabold text-base text-[var(--theme-text)]">Marina Rocha de Alencar</p>
                <p className="text-xs text-[var(--theme-primary)] flex items-center gap-1 justify-center">
                  <MapPin className="w-3.5 h-3.5 text-[var(--theme-primary)]" />
                  São Paulo Campus HQ
                </p>
              </div>

              <div className="bg-[var(--theme-surface)]/90 border border-[var(--theme-border)]/60 p-3 rounded-xl text-xs text-[var(--theme-muted-text)] leading-relaxed text-center font-sans">
                <span>Esta live aula interativa abordará a integração nativa de APIs REST estruturadas no Cloud Run da GCP.</span>
              </div>
            </div>
          </div>

          <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] p-5 rounded-2xl flex items-center gap-4 text-xs text-[var(--theme-muted-text)] text-[var(--theme-muted-text)] shadow-md">
            <div className="p-2.5 bg-[var(--theme-primary)]/10 text-[var(--theme-primary)] rounded-xl">
              <Sparkles className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <p className="font-bold text-[var(--theme-text)] mb-0.5">Pontuação Ativa Ativada!</p>
              <p className="leading-relaxed">Envie dúvidas ou feedbacks construtivos no painel do chat para receber pontos de experiência extra no seu perfil escolar!</p>
            </div>
          </div>
        </div>

        {/* Realtime Live Chat block */}
        <div className="w-full lg:w-80 bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-4 flex flex-col justify-between h-[520px] shadow-2xl">
          <div className="flex items-center gap-1.5 border-b border-[var(--theme-border)]/50 pb-2.5 mb-3">
            <MessageSquare className="w-4 h-4 text-[var(--theme-primary)]" />
            <span className="font-bold text-xs text-[var(--theme-text)]">Chat Interativo Real-Time</span>
          </div>

          {/* Messages wrapper */}
          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[360px] text-xs">
            {chatMessages.map(item => (
              <div key={item.id} className="space-y-0.5 leading-relaxed">
                <div className="flex items-baseline justify-between gap-2">
                  <strong className="text-[var(--theme-primary)] font-bold block truncate max-w-40">{item.user}</strong>
                  <span className="text-[9px] text-[var(--theme-muted-text)] font-mono">{item.time}</span>
                </div>
                <p className="text-[var(--theme-text)] font-normal">{item.msg}</p>
              </div>
            ))}
          </div>

          {/* Form write input */}
          <form onSubmit={handleSendChat} className="flex gap-2 pt-3 border-t border-[var(--theme-border)]/60 mt-2">
            <input 
              type="text"
              value={typedMessage}
              onChange={(e) => setTypedMessage(e.target.value)}
              placeholder="Digite aqui para enviar ao chat..."
              className="flex-grow bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[var(--theme-primary)] text-[var(--theme-text)] placeholder-[var(--theme-muted-text)]"
            />
            <button 
              type="submit"
              className="p-2 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] text-[var(--theme-on-primary)] rounded-xl transition cursor-pointer shrink-0 border border-[var(--theme-primary)]/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
};
