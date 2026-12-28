# Project memory

## Product intent & audience

- Nexora AI: platform for browsing and acquiring AI agents; French-speaking users.
- Delivered: full client space (Espace client) with dashboard, « Mes agents IA », « Mon abonnement », profile settings, dedicated navigation.
- Library: 11 categories (Business, Marketing, Vente, Gestion, Finance, RH, Immobilier, Éducation, Productivité, Création de contenu, IA/automatisation); 9 free templates; no account required.
- Marketplace: same 11 categories, 22 fictional demo agents.

## Brand personality & voice

- Professional, elegant, modern; French copy with CTAs like « Acquérir cet agent », « Découvrir », « Télécharger ».
- Demo content clearly labeled « Démo » — never fabricate sales, reviews, testimonials, payments, or downloadable files; explicit demo/empty states instead.
- Auth errors user-friendly and specific, never technical.

## Visual design & UX direction

- Palette: dark navy + bright blue + white, consistent across marketplace, library, auth, client space.
- Gradient photo cards, overlay text, aligned card footers, generous airy spacing.
- Responsive: 1–4 column grids; marketplace UX (live search, category filters, sort, counter, reset) mirrored in the library.
- Client space: bandeau « Espace client » + sub-navigation (Tableau de bord, Mes agents IA, Catalogue, Mon abonnement, Mon profil, Déconnexion); loading/error/empty states per section.
- Agent detail page is a reusable template (specialty, rating, features, benefits, price, placeholder purchase button, similar agents).

## Decisions, constraints & rationale

- Incremental workflow: never rebuild/delete existing pages/features; one stage per prompt; preserve design and colors.
- Client space routes: `/espace-client`, `/espace-client/agents`, `/espace-client/abonnement`, `/profil`.
- No invented data: abonnement/paiements display only real data; agent statuses (Actif / En attente / Suspendu); « Ouvrir l'agent » only for active agents; evolutive structure for future NEXORA AI Factory agents.
- Profile: name/email/password edit, FR/EN language preference (LanguageContext, `updateProfileLanguage`), secure session section with logout.
- Stack: React + TypeScript + Tailwind (vite-react); `@/` alias imports; lucide-react icons; no extra UI/icon packages.
- **Base de données réinitialisée (demande utilisateur)** : l'ancien projet Supabase `kdcpzawiodkziojjrtyi` a été déconnecté ; les coordonnées hardcodées dans `src/lib/supabase.ts` ont été retirées, configuration revenue à l'origine (attend les coordonnées de la plateforme). Aucune trace de l'ancien projet dans le bundle.
- En l'absence de base attachée, signup/login sont désactivés dans l'aperçu (comportement normal). Les pages, le design et les fonctionnalités non-auth restent intacts.
- Avant la déconnexion : base Supabase avec 4 tables (profils, user_agents, subscriptions, payments) + storage avatars, RLS par `auth.uid()`, auth via `supabase.auth`, routes protégées Espace client/Espace administrateur. Ces choix d'architecture restent la référence si une nouvelle base est reconnectée.
- Contraintes de sécurité à conserver : jamais de `service_role` exposé, `.env` dans `.gitignore`, ne jamais révéler de clés secrètes; pas de mots de passe/données sensibles en dur.

## Open questions & assumptions

- Si une nouvelle base est reconnectée (Bolt par défaut ou autre Supabase) : comptes créés pendant les tests à recréer ; vérifier que schéma/RLS sont recréés conformément à l'architecture précédente.
- Payments non implémentés; système réel de notes/avis TBD; activation du toggle FR/EN TBD.
- Téléchargements réels des templates (Storage) et catalogue/templates en base non câblés — données en fichiers locaux.
- Admin CRUD pour la bibliothèque/templates et intégration NEXORA AI Factory reportés.
- Test end-to-end de signup/login/reset à refaire après reconnexion d'une base.