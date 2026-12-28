import { useEffect, useState } from 'react';
import { Bot, Sparkles, X } from 'lucide-react';
import WelcomeAssistantChat from '@/components/welcome/WelcomeAssistantChat';

const storageKey = (uid: string) => `nexora-welcome-greeted-${uid}`;

export default function WelcomeAssistantCard({ userId, knownName }: { userId: string; knownName: string | null }) {
  const [open, setOpen] = useState(false);
  const [autoTriggered, setAutoTriggered] = useState(false);

  useEffect(() => {
    // Auto-greet only once per account on this device; afterwards the
    // assistant stays reachable from the dashboard card.
    if (!localStorage.getItem(storageKey(userId))) {
      setOpen(true);
      setAutoTriggered(true);
      localStorage.setItem(storageKey(userId), '1');
    }
  }, [userId]);

  return (
    <>
      <button
        onClick={() => { setAutoTriggered(false); setOpen(true); }}
        className="group relative w-full overflow-hidden rounded-2xl bg-night-950 p-6 text-left transition hover:shadow-cardHover"
      >
        <span className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-glow-500/20 blur-2xl transition group-hover:bg-glow-500/30" />
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-glow-500/20 text-glow-300">
            <Bot size={24} />
          </span>
          <div className="flex-1">
            <p className="flex items-center gap-2 font-bold text-white">
              Welcome Assistant
              <Sparkles size={14} className="text-glow-300" />
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-white/60">
              Décrivez votre activité et vos besoins : je vous oriente vers les agents IA
              les plus adaptés du catalogue.
            </p>
          </div>
          <span className="hidden rounded-xl bg-glow-500 px-4 py-2 text-sm font-semibold text-white sm:block">
            Discuter
          </span>
        </div>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-night-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="NEXORA Welcome Assistant"
        >
          <div className="relative w-full max-w-xl">
            {!autoTriggered && (
              <button
                onClick={() => setOpen(false)}
                className="absolute -top-10 right-0 flex items-center gap-1.5 text-sm font-semibold text-white/80 transition hover:text-white"
              >
                <X size={16} />
                Fermer
              </button>
            )}
            <WelcomeAssistantChat
              knownName={knownName}
              onClose={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
