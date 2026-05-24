# Feature Specification: RBAC & Module Comptabilité APUS-ERP

**Feature Branch**: `001-rbac-comptabilite`

**Created**: 2026-05-15

**Status**: Draft

## User Scenarios & Testing

### User Story 1 - Correction des bugs critiques d'authentification/autorisation (Priority: P1)

Le JWT contient les noms de privilèges (PIECE_READ, COMPTE_READ…) dans le claim "authorities", mais le code frontend vérifie `userRoles.includes('ROLE_ADMIN')` qui ne correspond jamais. La route comptabilité exige TOUS les privilèges simultanément (AND logic) bloquant Chef Comptable et Agent Comptable. Ces deux bugs rendent l'application inutilisable pour tous les rôles non-admin.

**Why this priority**: Bugs bloquants — sans correction, aucun rôle ne peut accéder correctement au module comptabilité.

**Independent Test**: Se connecter avec le compte `chef.comptable` → doit voir le menu Comptabilité. Se connecter avec `agent.comptable` → doit voir Comptabilité. Se connecter avec `admin` → ne doit PAS voir le modal de sélection société/exercice.

**Acceptance Scenarios**:

1. **Given** un utilisateur chef.comptable connecté, **When** il navigue vers `/comptabilite`, **Then** la route est accessible sans redirection
2. **Given** un utilisateur admin connecté, **When** l'application charge, **Then** aucun modal de session comptable n'apparaît
3. **Given** un JWT contenant `PIECE_READ` dans authorities, **When** le guard vérifie l'accès, **Then** l'utilisateur peut accéder avec un seul privilège suffisant (OR logic)

---

### User Story 2 - Backend : JWT + Privileges DataLoader corrects (Priority: P2)

Le JWT doit inclure les noms de rôles (claim `roles`) en plus des privilèges (claim `authorities`). Le DataLoader doit corriger les affectations de privilèges : retirer ENTITE_* de ROLE_DAF, ajouter TIERS_READ/ARTICLE_READ/TVA_READ à ROLE_AGENT_FACTURATION.

**Why this priority**: Sans les rôles dans le JWT, le frontend ne peut pas distinguer Admin/DAF/ChefComptable etc. Le DataLoader incorrect bloque Agent Facturation de créer des documents.

**Independent Test**: Décoder le JWT d'un utilisateur connecté → doit contenir `roles: ["ROLE_CHEF_COMPTABLE"]`. Se connecter avec `agent.facturation` → doit pouvoir accéder à la liste des articles depuis les documents.

**Acceptance Scenarios**:

1. **Given** un utilisateur `daf` connecté, **When** on décode son JWT, **Then** il contient `roles: ["ROLE_DAF"]` et les privilèges correspondants dans `authorities`
2. **Given** un utilisateur `agent.facturation` connecté, **When** il crée un document, **Then** il peut voir la liste des articles et des tiers
3. **Given** un utilisateur `daf` connecté, **When** il navigue vers `/structures/entites`, **Then** l'accès est refusé (ENTITE_* retiré de DAF)

---

### User Story 3 - Navigation par rôle : layout.component.ts refactorisé (Priority: P3)

Le composant layout doit exposer des méthodes `isAdmin()`, `isDAF()`, `isChefComptable()`, `isAgentComptable()`, `isAgentFacturation()`, `isAgentStock()` basées sur les rôles du JWT. Les méthodes `hasXxxAccess()` doivent être refactorisées pour utiliser ces méthodes de rôle.

**Why this priority**: Bloque la navigation conditionnelle correcte pour tous les rôles — sans ça, tous les menus sont visibles pour tout le monde ou pour personne.

**Acceptance Scenarios**:

1. **Given** un utilisateur `admin` connecté, **When** le sidebar se charge, **Then** Admin voit : Dashboard, Configuration (sans Sociétés ni Exercices), Paramètres — pas de Comptabilité
2. **Given** un utilisateur `daf` connecté, **When** le sidebar se charge, **Then** DAF voit : Dashboard, Comptabilité (complet), Configuration (Sociétés + Exercices seulement)
3. **Given** un utilisateur `chef.comptable` connecté, **When** le sidebar se charge, **Then** Chef Comptable voit : Dashboard, Comptabilité (sans Extrait/Balance/Grand Livre), Configuration (Sociétés en lecture seule)
4. **Given** un utilisateur `agent.comptable` connecté, **When** le sidebar se charge, **Then** Agent voit : Dashboard, Comptabilité (sans Reporting), Configuration (Sociétés en lecture seule)
5. **Given** un utilisateur `agent.facturation` connecté, **When** le sidebar se charge, **Then** Agent Facturation voit : Dashboard, Documents — pas de Comptabilité ni Configuration
6. **Given** un utilisateur `agent.stock` connecté, **When** le sidebar se charge, **Then** Agent Stock voit : Dashboard, Articles — pas de Comptabilité ni Configuration

---

### User Story 4 - Session Comptable : affichage et accès par rôle (Priority: P4)

Admin, Agent Facturation, Agent Stock ne doivent jamais voir le modal ni les sélecteurs société/exercice dans l'app bar. DAF voit les sélecteurs dans l'app bar (sans modal). Chef Comptable et Agent Comptable voient le modal au premier accès.

**Why this priority**: L'affichage du modal à des rôles non comptables est une régression UX majeure.

**Acceptance Scenarios**:

1. **Given** un utilisateur `admin` connecté, **When** il accède à n'importe quelle page, **Then** aucun sélecteur société/exercice n'apparaît dans l'app bar
2. **Given** un utilisateur `daf` connecté, **When** il accède au module comptabilité, **Then** les sélecteurs apparaissent dans l'app bar (pas de modal)
3. **Given** un utilisateur `chef.comptable` connecté sans session, **When** il navigue vers `/comptabilite`, **Then** le modal de sélection s'ouvre
4. **Given** un utilisateur `agent.facturation` connecté, **When** l'app charge, **Then** aucun appel API à `/session-comptable/current` n'est effectué

---

### User Story 5 - Boutons d'action conditionnels dans les composants (Priority: P5)

Les boutons Ajouter/Modifier/Supprimer doivent être masqués selon le rôle dans : Journal (Chef/Agent Comptable en lecture seule), Compte Comptable (Agent Comptable en lecture seule), Société (Chef/Agent Comptable en lecture seule). Le bouton Valider dans Pièce Comptable doit être masqué pour Agent Comptable.

**Why this priority**: Sans cette protection UI, les utilisateurs voient des boutons qui génèrent des erreurs 403 en backend.

**Acceptance Scenarios**:

1. **Given** un utilisateur `agent.comptable` connecté, **When** il consulte la liste des journaux, **Then** les boutons Ajouter/Modifier/Supprimer sont cachés
2. **Given** un utilisateur `chef.comptable` connecté, **When** il consulte une pièce comptable, **Then** le bouton Valider est visible
3. **Given** un utilisateur `agent.comptable` connecté, **When** il consulte une pièce comptable, **Then** le bouton Valider est caché

---

### User Story 6 - Correction bugs formulaire Pièce Comptable (Priority: P6)

Trois bugs dans piece-comptable-form.ts : (1) `onCompteChange()` désactive le tiers quand un compte est sélectionné — incorrect en comptabilité ; (2) le formatage des montants divise par 10^decimals ; (3) `canValidatePiece()` vérifie `authorities.includes('ROLE_ADMIN')` au lieu des privilèges.

**Why this priority**: Ces bugs rendent la saisie de pièces comptables incorrecte ou impossible.

**Acceptance Scenarios**:

1. **Given** un utilisateur saisit une écriture avec compte 401, **When** il sélectionne le compte, **Then** le champ tiers reste actif et sélectionnable
2. **Given** un utilisateur tape "100" dans le champ montant (devise 3 décimales), **When** il quitte le champ, **Then** la valeur affichée reste "100.000" et non "0.100"
3. **Given** un utilisateur DAF avec le privilège PIECE_VALIDATE connecté, **When** il consulte une pièce, **Then** le bouton Valider est visible et fonctionnel

---

### Edge Cases

- Que se passe-t-il si un utilisateur a plusieurs rôles (ex: ROLE_DAF + ROLE_CHEF_COMPTABLE) ?
- Comment gérer la navigation si le refresh token expire pendant une session comptable active ?
- Si Agent Facturation tente d'accéder directement à `/comptabilite` via URL, le guard doit rediriger vers `/dashboard`

## Requirements

### Functional Requirements

- **FR-001**: Le JWT DOIT contenir un claim `roles` avec les noms de rôles en plus du claim `authorities` avec les privilèges
- **FR-002**: Le DataLoader DOIT affecter les bons privilèges à chaque rôle selon la matrice définie
- **FR-003**: Le RoleGuard DOIT supporter la logique OR (`requiredPrivilegesAny`) en plus de la logique AND existante
- **FR-004**: Le layout DOIT afficher les menus selon le rôle de l'utilisateur connecté
- **FR-005**: Le modal de session comptable DOIT s'afficher uniquement pour Chef Comptable et Agent Comptable
- **FR-006**: Les sélecteurs société/exercice dans l'app bar DOIVENT s'afficher uniquement pour DAF
- **FR-007**: Les boutons d'action (Ajouter/Modifier/Supprimer/Valider) DOIVENT être conditionnels selon les privilèges
- **FR-008**: Le formulaire Pièce Comptable DOIT permettre la saisie du tiers indépendamment du compte
- **FR-009**: Le montant dans le formulaire Pièce DOIT être formaté correctement sans division par 10^decimals

### Key Entities

- **Rôle**: ROLE_ADMIN, ROLE_DAF, ROLE_CHEF_COMPTABLE, ROLE_AGENT_COMPTABLE, ROLE_AGENT_FACTURATION, ROLE_AGENT_STOCK
- **Privilège**: 92 privilèges définis dans le DataLoader (PIECE_READ, COMPTE_READ, JOURNAL_READ, etc.)
- **Session Comptable**: Société + Exercice sélectionnés, stockés côté serveur

## Success Criteria

### Measurable Outcomes

- **SC-001**: Les 6 comptes de test (admin, daf, chef.comptable, agent.comptable, agent.facturation, agent.stock) accèdent exactement aux pages autorisées et pas aux autres
- **SC-002**: Aucun bouton d'action n'est visible pour un rôle non autorisé
- **SC-003**: Le modal de session n'apparaît pas pour Admin, Agent Facturation, Agent Stock
- **SC-004**: La saisie d'une pièce comptable complète (avec tiers) fonctionne sans bug de formatage ni de désactivation

## Assumptions

- Les 6 utilisateurs de test créés par DataLoader existent en base avec les mots de passe par défaut
- Le backend Spring Boot est démarré et accessible sur le port configuré
- La base SQL Server contient les données de référence (sociétés, exercices, journaux, comptes)
- Un seul rôle métier par utilisateur (la gestion multi-rôles est hors scope)
