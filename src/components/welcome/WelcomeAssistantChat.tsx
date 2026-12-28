import { useMemo, useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot, Send, SkipForward, RefreshCw, Sparkles, ArrowRight, X, Star,
} from 'lucide-react';
import {
  analyzeTextForCategories, categoryDisplayName, emptyAnswers, recommendAgents,
  type WelcomeAnswers,
} from '@/lib/welcomeAssistant';
import { formatPrice, categories } from '@/data/agents';

type Step =
  | { kind: 'ask-name' }
  | { kind: 'ask-type' }
  | { kind: 'ask-domain'; useFreeText: boolean }
  | { kind: 'ask-tasks' }
  | { kind: 'done' };

interface Msg {
  from: 'bot' | 'user';
  text: string;
}

interface Props {
  knownName: string | null;
  onClose?: () => void;
}

export default function WelcomeAssistantChat({ knownName, onClose }: Props) {
  const buildInitialStep = (): Step =>
    knownName ? { kind: 'ask-type' } : { kind: 'ask-name' };

  const [step, setStep] = useState<Step>(buildInitialStep);
  const [answers, setAnswers] = useState<WelcomeAnswers>({
    ...emptyAnswers,
    preferredName: knownName,
  });
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>(() => {
    const hello = knownName
      ? `Bonjour ${knownName} et bienvenue sur NEXORA AI !`
      : 'Bonjour et bienvenue sur NEXORA AI !';
    return [
      {
        from: 'bot',
        text: `${hello} Je suis votre assistant personnel d'accueil et d'orientation. Mon rôle : comprendre vos besoins et vous guider vers les agents IA les plus adaptés à votre activité. Pas de jargon, pas d'engagement — juste les bonnes solutions pour vous.`,
      },
    ];
  });
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, step]);

  const addBot = (text: string) => setMessages((m) => [...m, { from: 'bot', text }]);
  const addUser = (text: string) => setMessages((m) => [...m, { from: 'user', text }]);

  const recommendations = useMemo(
    () => (step.kind === 'done' ? recommendAgents(answers) : []),
    [step, answers]
  );

  function restart() {
    setAnswers({ ...emptyAnswers });
    setStep(buildInitialStep());
    setMessages([
      {
        from: 'bot',
        text: `Reprenons ! Je suis votre assistant personnel d'accueil et d'orientation. Que souhaitez-vous automatiser ou améliorer aujourd'hui ? Répondez librement, ou passez les questions qui ne vous concernent pas.`,
      },
    ]);
  }

  function submit(rawText: string) {
    const text = rawText.trim();
    if (!text) return;
    addUser(text);
    setInput('');

    if (step.kind === 'ask-name') {
      const name = text.split(' ')[0];
      setAnswers((a) => ({ ...a, preferredName: name }));
      addBot(
        `Enchanté, ${name} ! Pour mieux vous orienter : vous représentez une entreprise, ou vous travaillez pour votre compte ?`
      );
      setStep({ kind: 'ask-type' });
      return;
    }

    if (step.kind === 'ask-type') {
      const isCompany = /entreprise|société|societe|boîte|boite|équipe|equipe|collaborateur|marque|agence|startup|start-up|revient|collectivit/i.test(text);
      setAnswers((a) => ({ ...a, entityType: isCompany ? 'company' : 'individual' }));
      addBot(
        isCompany
          ? 'Bien noté, vous nous représentez au nom d’une entreprise. Et quel est votre domaine d’activité ? (Par exemple : commerce, immobilier, formation, conseil…)'
          : 'Bien noté ! Et quel est votre domaine d’activité ou votre métier ? (Par exemple : commerçant, agent immobilier, formateur, indépendant…)'
      );
      setStep({ kind: 'ask-domain', useFreeText: true });
      return;
    }

    if (step.kind === 'ask-domain') {
      const found = analyzeTextForCategories(text);
      const best = [...found.entries()].sort((a, b) => b[1] - a[1])[0];
      setAnswers((a) => ({ ...a, categoryId: best?.[0] ?? null }));
      addBot(
        best
          ? `Très clair : ${categoryDisplayName(best[0])?.toLowerCase()}. Dernière question — quelles tâches aimeriez-vous automatiser, ou quelles difficultés voulez-vous résoudre ?`
          : 'Merci. Et concrètement, quelles tâches aimeriez-vous automatiser, ou quelles difficultés souhaitez-vous résoudre au quotidien ?'
      );
      setStep({ kind: 'ask-tasks' });
      return;
    }

    if (step.kind === 'ask-tasks') {
      setAnswers((a) => ({ ...a, tasks: text }));
      addBot(
        'Parfait, j’ai une vision claire de vos besoins. Voici les agents du catalogue NEXORA AI qui vous correspondent le mieux :'
      );
      setStep({ kind: 'done' });
      return;
    }
  }

  function chooseDomain(categoryId: string) {
    addUser(categoryDisplayName(categoryId) ?? categoryId);
    setAnswers((a) => ({ ...a, categoryId }));
    addBot(
      `Très bien, ${categoryDisplayName(categoryId)?.toLowerCase()}. Dernière question — quelles tâches aimeriez-vous automatiser, ou quelles difficultés voulez-vous résoudre ?`
    );
    setStep({ kind: 'ask-tasks' });
  }

  function skip() {
    if (step.kind === 'ask-name') {
      addBot('Pas de souci, continuons sans ! Vous représentez une entreprise, ou vous travaillez pour votre compte ?');
      setStep({ kind: 'ask-type' });
      return;
    }
    if (step.kind === 'ask-type') {
      addBot('Très bien. Quel est votre domaine d’activité ou votre métier ?');
      setStep({ kind: 'ask-domain', useFreeText: true });
      return;
    }
    if (step.kind === 'ask-domain') {
      addBot('Et concrètement, quelles tâches aimeriez-vous automatiser au quotidien ?');
      setStep({ kind: 'ask-tasks' });
      return;
    }
    if (step.kind === 'ask-tasks') {
      addBot('D’accord ! Voici les agents les mieux notés du catalogue, pour vous donner un aperçu :');
      setStep({ kind: 'done' });
    }
  }

  function goBackToDomainChoice() {
    setStep({ kind: 'ask-domain', useFreeText: true });
    addBot('Dans quel domaine souhaitez-vous explorer les solutions ? Choisissez ci-dessous :');
  }

  const inputPlaceholder =
    step.kind === 'ask-name' ? 'Votre prénom (ou passez)'
    : step.kind === 'ask-type' ? 'Entreprise ou compte personnel…'
    : step.kind === 'ask-domain' ? 'Votre activité, votre métier…'
    : step.kind === 'ask-tasks' ? 'Décrivez vos tâches ou difficultés…'
    : 'Reposez-moi une question ou demandez d’autres recommandations';

  const canFreeInput = step.kind !== 'done';

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-night-100 bg-white shadow-card">
      {/* Header */}
      <div className="flex items-center gap-3 bg-night-950 px-5 py-4">
        <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-glow-500/20 text-glow-300">
          <Bot size={20} />
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-night-950 bg-emerald-400" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-bold text-white">NEXORA Welcome Assistant</p>
          <p className="text-xs text-white/60">Votre guide personnel vers les bons agents IA</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Fermer l'assistant"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-night-50/50 px-4 py-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <p
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.from === 'user'
                  ? 'rounded-br-md bg-glow-500 text-white'
                  : 'rounded-bl-md border border-night-100 bg-white text-night-900'
              }`}
            >
              {m.text}
            </p>
          </div>
        ))}

        {/* Domain quick-picks (only when assistant asked the domain question) */}
        {step.kind === 'ask-domain' && (
          <div className="flex flex-wrap gap-2 pl-1 pt-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => chooseDomain(c.id)}
                className="rounded-full border border-night-200 bg-white px-3 py-1.5 text-xs font-semibold text-night-800 transition hover:border-glow-400 hover:text-glow-600"
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {/* Recommendations */}
        {step.kind === 'done' && (
          <div className="space-y-3 pt-1">
            {recommendations.map((agent) => (
              <Link
                key={agent.id}
                to={`/agents/${agent.id}`}
                className="block rounded-2xl border border-night-100 bg-white p-4 transition hover:border-glow-400 hover:shadow-cardHover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 font-bold text-night-950">
                      {agent.name}
                      <span className="flex items-center gap-0.5 text-xs font-semibold text-amber-500">
                        <Star size={12} fill="currentColor" />
                        {agent.rating.toFixed(1)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-night-600">{agent.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-night-50 px-3 py-1 text-xs font-bold text-night-950">
                    {formatPrice(agent.price)}
                  </span>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-glow-600">
                  Voir l'agent
                  <ArrowRight size={12} />
                </span>
              </Link>
            ))}
            <p className="flex items-start gap-2 rounded-xl border border-night-100 bg-white px-4 py-3 text-xs leading-relaxed text-night-600">
              <Sparkles size={14} className="mt-0.5 shrink-0 text-glow-600" />
              Ces agents sont des offres de démonstration du catalogue — leur activation viendra avec
              NEXORA AI Factory. Vous pouvez reprendre cette conversation à tout moment depuis le
              tableau de bord.
            </p>
            <div className="flex gap-2">
              <button
                onClick={restart}
                className="btn-secondary flex-1 !py-2.5 text-sm"
              >
                <RefreshCw size={15} />
                Reprendre / recommencer
              </button>
              {onClose && (
                <button onClick={onClose} className="btn-primary flex-1 !py-2.5 text-sm">
                  Terminer
                </button>
              )}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-night-100 bg-white px-4 py-3">
        {canFreeInput ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={inputPlaceholder}
              className="flex-1 rounded-xl border border-night-200 bg-night-50/60 px-4 py-2.5 text-sm text-night-950 placeholder:text-night-400 focus:border-glow-400 focus:outline-none focus:ring-2 focus:ring-glow-400/30"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="btn-primary !px-4 !py-2.5 disabled:opacity-40"
              aria-label="Envoyer"
            >
              <Send size={16} />
            </button>
            <button
              type="button"
              onClick={skip}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-night-500 transition hover:bg-night-50 hover:text-night-800"
            >
              <SkipForward size={14} />
              Passer
            </button>
          </form>
        ) : (
          <button
            onClick={goBackToDomainChoice}
            className="btn-secondary w-full !py-2.5 text-sm"
          >
            <RefreshCw size={15} />
            Poser une nouvelle question
          </button>
        )}
      </div>
    </div>
  );
}
