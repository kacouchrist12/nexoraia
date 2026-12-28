import { categories, demoAgents, type Agent } from '@/data/agents';

/**
 * Moteur interne du Welcome Assistant : compréhension des réponses du client
 * (mots-clés français) et recommandation d'agents à partir du catalogue réel.
 * Conçu pour être remplacé plus tard par un moteur IA sans changer l'interface.
 */

export type EntityType = 'company' | 'individual';

export interface WelcomeAnswers {
  preferredName: string | null;
  entityType: EntityType | null;
  categoryId: string | null;
  tasks: string | null;
}

export const emptyAnswers: WelcomeAnswers = {
  preferredName: null,
  entityType: null,
  categoryId: null,
  tasks: null,
};

const categoryKeywords: Record<string, string[]> = {
  marketing: ['marketing', 'publicité', 'pub', 'réseaux sociaux', 'reseaux sociaux', 'campagne', 'contenu', 'rédaction', 'redaction', 'article', 'newsletter', 'seo', 'visibilité', 'visibilite', 'branding', 'annonce'],
  vente: ['vente', 'vendre', 'prospect', 'prospection', 'client', 'clients', 'devis', 'crm', 'commercial', 'négociation', 'negociation', 'conversion', 'leads'],
  immobilier: ['immobilier', 'immobilier ', 'locataire', 'loyer', 'bail', 'annonce immobilière', 'biens', 'visite', 'agence immobilière'],
  finance: ['finance', 'financier', 'budget', 'comptabilité', 'comptabilite', 'facture', 'factures', 'trésorerie', 'tresorerie', 'chiffres', 'analytique', 'dépenses', 'depenses', 'fiscal', 'impôt', 'impot'],
  administration: ['administration', 'administratif', 'documents', 'document', 'courrier', 'organisation', 'organiser', 'planning', 'agenda', 'réunion', 'reunion', 'compte rendu', 'classement'],
  'service-client': ['service client', 'support', 'sav', 'assistance', 'réponse', 'reponse', 'réponses', 'reponses', 'ticket', 'réclamation', 'reclamation', 'chatbot', 'faq', 'satisfaction'],
  rh: ['rh', 'ressources humaines', 'recrutement', 'recruter', 'candidat', 'candidats', 'candidature', 'employé', 'employe', 'employés', 'employes', 'collaborateur', 'onboarding', 'intégration', 'integration', 'paie'],
  education: ['éducation', 'education', 'formation', 'cours', 'apprentissage', 'apprendre', 'étudiant', 'etudiant', 'étudiants', 'etudiants', 'élève', 'eleve', 'quiz', 'pédagogie', 'pedagogie', 'enseignement', 'tutorat'],
  informatique: ['informatique', 'code', 'codage', 'développement', 'developpement', 'site web', 'application', 'bug', 'technique', 'technologie', 'it', 'serveur', 'logiciel'],
  automatisation: ['automatisation', 'automatiser', 'automatique', 'workflow', 'processus', 'tâches répétitives', 'taches repetitives', 'répétitif', 'repetitif', 'flux', 'gain de temps', 'productivité', 'productivite'],
  creativite: ['créativité', 'creativite', 'design', 'graphisme', 'logo', 'visuel', 'visuels', 'image', 'images', 'maquette', 'identité visuelle', 'identite visuelle', 'brainstorming', 'idées', 'idees', 'créatif', 'creatif'],
};

export function analyzeTextForCategories(text: string): Map<string, number> {
  const scores = new Map<string, number>();
  const normalized = ` ${text.toLowerCase()} `;
  for (const [categoryId, keywords] of Object.entries(categoryKeywords)) {
    let hits = 0;
    for (const kw of keywords) {
      if (normalized.includes(kw)) hits += 1;
    }
    if (hits > 0) scores.set(categoryId, hits);
  }
  return scores;
}

/**
 * Recommande jusqu'à 3 agents du catalogue réel à partir des réponses.
 * Priorité : catégorie choisie directement (+3), mots-clés des tâches (+1 par mot-clé),
 * avis clients pour départager les agents d'une même catégorie.
 */
export function recommendAgents(answers: WelcomeAnswers, max = 3): Agent[] {
  const scores = analyzeTextForCategories(answers.tasks ?? '');
  if (answers.categoryId) {
    scores.set(answers.categoryId, (scores.get(answers.categoryId) ?? 0) + 3);
  }

  const rankedCategories = [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  const picked: Agent[] = [];
  for (const categoryId of rankedCategories) {
    const best = demoAgents
      .filter((a) => a.category === categoryId && !picked.includes(a))
      .sort((a, b) => b.rating - a.rating);
    picked.push(...best.slice(0, categoryId === rankedCategories[0] ? 2 : 1));
    if (picked.length >= max) break;
  }

  if (picked.length === 0) {
    return [...demoAgents].sort((a, b) => b.rating - a.rating).slice(0, max);
  }
  return picked.slice(0, max);
}

export function categoryDisplayName(categoryId: string | null): string | null {
  if (!categoryId) return null;
  return categories.find((c) => c.id === categoryId)?.name ?? null;
}
