# Tasks: RBAC & Module Comptabilité APUS-ERP

**Input**: Design documents from `/specs/001-rbac-comptabilite/`

**Prerequisites**: plan.md ✅, spec.md ✅

**Organization**: Tâches groupées par User Story pour permettre une implémentation et un test indépendants.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Peut s'exécuter en parallèle (fichiers différents, pas de dépendances)
- **[Story]**: User Story concernée (US1 à US6)
- Chemins de fichiers exacts dans les descriptions

---

## Phase 1: Setup (Vérification état initial) ✅ COMPLÉTÉE

**Purpose**: Confirmer l'état des fichiers avant modification

- [x] T001 Vérifier la branche courante est `001-rbac-comptabilite` et lister les fichiers modifiés (git status)
- [x] T002 [P] Lire `APUS-ERP-BackendC/src/main/java/com/apus/erp_backend/sec/JwtService.java` pour identifier l'emplacement exact de la génération des claims JWT
- [x] T003 [P] Lire `APUS-ERP-Front/src/app/core/services/role.guard.ts` (fichier dans `core/services/`, pas `core/guards/`)
- [x] T004 [P] Lire `APUS-ERP-Front/src/app/core/services/token.service.ts` pour identifier les méthodes existantes avant d'ajouter `getRoleNames()`

**Checkpoint**: État confirmé — implémentation peut commencer ✅

---

## Phase 2: Fondations bloquantes — Bugs critiques Auth/Autorisation (Priority: P1 + P2) ✅ COMPLÉTÉE

**Goal**: Corriger les deux bugs bloquants qui empêchent toute navigation correcte, et ajouter les rôles dans le JWT.

**Independent Test**: Se connecter avec `chef.comptable` → doit accéder à `/comptabilite`. Décoder le JWT → doit contenir `roles: ["ROLE_CHEF_COMPTABLE"]`.

**⚠️ CRITIQUE**: Aucune autre User Story ne peut fonctionner sans cette phase

### Implementation US1 + US2 — Backend

- [x] T005 [US1] [US2] Modifier `AuthMetierImpl.java` (pas JwtService) : renommer claim `roles`→`authorities` (privilèges) et ajouter claim `roles` avec les noms de rôles réels (`["ROLE_CHEF_COMPTABLE"]`) — dans `login()` et `refreshToken()`
- [x] T006 [US2] Modifier `DataLoader.java` :
  - Retirer `ENTITE_READ`, `ENTITE_CREATE`, `ENTITE_UPDATE`, `ENTITE_DELETE`, `ENTITE_ASSIGN` du rôle `ROLE_DAF`
  - Ajouter `ARTICLE_READ` et `TVA_READ` au rôle `ROLE_AGENT_FACTURATION`
  - Créer `TIERS_READ/CREATE/UPDATE/DELETE` (gp24) et assigner : DAF+Chef CRUD, Agent READ

### Implementation US1 + US2 — Frontend

- [x] T007 [P] [US1] [US2] Modifier `token.service.ts` : ajout `getRoleNames()` (décode JWT, lit claim `roles`) et `hasRole(roleName)` 
- [x] T008 [P] [US1] Modifier `core/services/role.guard.ts` : ajout support `requiredPrivilegesAny` (OR explicite) ; fix admin bypass via `tokenService.hasRole('ROLE_ADMIN')`
- [x] T009 [US1] Modifier `app-routing-module.ts` : route `/comptabilite` → `requiredPrivilegesAny: ['PIECE_READ', 'COMPTE_READ', 'JOURNAL_READ']`

**Checkpoint US1+US2**: JWT contient `roles`, Chef/Agent Comptable accèdent à `/comptabilite`, Agent Facturation a les bons privilèges

---

## Phase 3: Navigation par rôle — layout.component.ts refactorisé (Priority: P3) ✅ COMPLÉTÉE

**Goal**: Exposer des méthodes de rôle dans le layout et mettre à jour tous les `*ngIf` du sidebar.

**Independent Test**: Se connecter avec chacun des 6 rôles et vérifier que seuls les menus autorisés sont visibles.

### Implementation US3

- [x] T010 [US3] Ajouter `isAdmin()`, `isDAF()`, `isChefComptable()`, `isAgentComptable()`, `isAgentFacturation()`, `isAgentStock()` dans `layout.component.ts` via `tokenService.hasRole()`
- [x] T011 [US3] Refactoriser `hasComptabiliteAccess()`, `hasConfigurationAccess()`, `hasParametresAccess()`, `hasDocumentsAccess()`, `hasArticlesAccess()` avec les méthodes `isXxx()`
- [x] T012 [US3] Ajouter `showJournalMenu()`, `showCompteComptableMenu()`, `showComptesTiersMenu()`, `showPiecesMenu()`, `showExtraitMenu()`, `showBalanceMenu()`, `showGrandLivreMenu()`, `showSocieteMenu()`, `showExerciceMenu()`, `showUsersMenu()`, `showRolesMenu()`, `showPrivilegesMenu()`, `showEntitesMenu()`, `showAffectationsMenu()`
- [x] T013 [US3] Mettre à jour tous les `*ngIf` du sidebar dans `layout.component.html` vers les nouvelles méthodes `showXxx()`

**Checkpoint US3**: Chaque rôle voit exactement les menus définis dans la matrice d'accès

---

## Phase 4: Session Comptable par rôle (Priority: P4) ✅ COMPLÉTÉE

**Goal**: Le modal et les sélecteurs app bar n'apparaissent qu'aux rôles concernés.

**Independent Test**: Admin, Agent Facturation, Agent Stock ne voient jamais les sélecteurs ni le modal. DAF, Chef/Agent Comptable voient les sélecteurs dans l'app bar. Chef/Agent Comptable voient aussi le modal.

### Implementation US4

- [x] T014 [US4] Modifier `session-comptable.guard.ts` : injecter `TokenService`, bypass immédiat pour Admin/AgentFacturation/AgentStock, bypass DAF (app bar), Chef/Agent Comptable → comportement existant
- [x] T015 [US4] `initComptableSessionIfNeeded()` dans layout : early return si Admin || AgentFacturation || AgentStock
- [x] T016 [US4] `needsSessionDisplay()` dans layout : `return this.isDAF() || this.isChefComptable() || this.isAgentComptable()` — DAF, Chef et Agent Comptable voient les sélecteurs société/exercice dans la navbar
- [x] T017 [US4] App bar HTML : `*ngIf` mis à jour avec `needsSessionDisplay()` pour les sélecteurs société/exercice
- [x] BUGFIX `dashboard.component.ts` : `checkAndShowSessionDialog()` — bypass modal pour Admin/DAF/Facturation/Stock (modal uniquement pour Chef/Agent Comptable)
- [x] BUGFIX `DataLoader.java` : remplacer tous les `setPrivileges()`/`setRoles()` par `clear()+addAll()` pour corriger le bug Hibernate PersistentSet (stale join table entries)
- [x] BUGFIX `layout.component.ts` : `hasConfigurationAccess()` étendu à Chef/Agent Comptable ; `showExerciceMenu()` étendu à Chef/Agent Comptable

**Checkpoint US4**: Admin/Facturation/Stock — aucun sélecteur ni modal. DAF — sélecteurs app bar, pas de modal. Chef/Agent Comptable — sélecteurs app bar + modal à la première connexion.

---

## Phase 5: Boutons d'action conditionnels dans les composants (Priority: P5) ✅ COMPLÉTÉE

**Goal**: Masquer les boutons Ajouter/Modifier/Supprimer/Valider selon le rôle dans les composants concernés.

**Independent Test**: Agent Comptable navigue vers Journal → les boutons d'action sont absents. Chef Comptable voit une pièce → le bouton Valider est visible.

### Implementation US5

- [x] T018 [P] [US5] `journal-list.html` avait déjà `*ngIf="canCreateJournal()"`, `*ngIf="canUpdateJournal()"`, `*ngIf="canDeleteJournal()"`. Corrigé `hasPrivilege()` dans `journal-list.ts` : `authorities.includes('ROLE_ADMIN')` → `tokenService.hasRole('ROLE_ADMIN')`

- [x] T019 [P] [US5] `comptes-comptables.component.html` avait déjà `*ngIf="canCreateCompte()"`, `*ngIf="canUpdateCompte()"`, `*ngIf="canDeleteCompte()"`. Corrigé `hasPrivilege()` dans `comptes-comptables.component.ts` : même fix ROLE_ADMIN

- [x] T020 [P] [US5] `societe-list.component.html` avait déjà `*ngIf="canCreateSociete()"`, `*ngIf="canUpdateSociete()"`, `*ngIf="canDeleteSociete()"`. Corrigé `hasPrivilege()` dans `societe-list.component.ts` : même fix ROLE_ADMIN. Composant dans `structure-management/` (pas `structures/`)

- [x] T021 [US5] Corrigé `canValidatePiece()` dans `piece-comptable-form.ts` : `authorities.includes('ROLE_ADMIN')` → `tokenService.hasRole('ROLE_ADMIN')` — `authorities.includes('PIECE_VALIDATE')` était déjà correct

**Checkpoint US5**: Chaque rôle voit uniquement les boutons d'action correspondant à ses privilèges

---

## Phase 6: Corrections bugs formulaire Pièce Comptable (Priority: P6) ✅ COMPLÉTÉE

**Goal**: Corriger les 3 bugs dans le formulaire de saisie des pièces comptables.

**Independent Test**: Saisir une écriture avec compte 401, sélectionner le compte → le champ tiers reste actif. Taper "100" dans un champ montant → valeur conservée "100" sans division.

### Implementation US6

- [x] T022 [US6] Corrigé `onCompteChange()` dans `piece-comptable-form.ts` : supprimé `tiersCtrl.disable({ emitEvent: false })` — le champ tiers reste actif quand un compte est sélectionné ; `setValue(null)` conservé pour vider la sélection en cas de changement de compte

- [x] T023 [US6] Corrigé `onMontantBlur()` dans `piece-comptable-form.ts` : supprimé la division `/ Math.pow(10, nbrDecimal)` — `numberValue = Number(raw)` directement ; `formatMontant()` (qui fait `toFixed(nbrDecimal)`) était déjà correct, la division était le seul bug ("100" → "100.000" au lieu de "0.100")

- [x] T024 [US6] ~~Corriger `canValidatePiece()`~~ — **déjà fait en T021 (Phase 5)**

**Checkpoint US6**: Saisie de pièce comptable fonctionnelle pour tous les rôles autorisés

---

## Phase 7: Polish & Validation finale ✅ COMPLÉTÉE (avec corrections)

**Purpose**: Vérification complète de la matrice d'accès et corrections mineures

- [x] T025 [P] `admin` → mrygel ✅
- [x] T026 [P] `daf` → mrygel ✅
- [x] T027 [P] `chef.comptable` → Exercices read-only corrigé (boutons Modifier/Clôturer/Ajouter masqués via `canCreateExercice()` + `canUpdateExercice()` dans `exercice-list.component.ts` et HTML)
- [x] T028 [P] `agent.comptable` → même correction Exercices read-only ✅
- [x] T029 [P] `agent.facturation` → module Articles **intentionnellement invisible** : TVA_READ et ARTICLE_READ retirés du DataLoader — agent.facturation voit Dashboard + Documents uniquement
- [x] T030 [P] `agent.stock` → mrygel ✅
- [ ] T031 Vérifier JWT de chaque utilisateur sur jwt.io — confirmer claim `roles` correct
- [ ] T032 Vérifier qu'aucune régression sur login/logout, CRUD de base

---

## Dependencies & Execution Order

### Dépendances entre phases

- **Phase 1 (Setup)**: Aucune dépendance — commencer immédiatement
- **Phase 2 (Fondations)**: Dépend de Phase 1 — **BLOQUE toutes les autres phases**
- **Phase 3 (Navigation)**: Dépend de Phase 2 (T007 doit être fait avant T010)
- **Phase 4 (Session)**: Dépend de Phase 2 (T007) et Phase 3 (T010)
- **Phase 5 (Boutons)**: Dépend de Phase 2 (T007) — peut s'exécuter en parallèle avec Phase 3/4
- **Phase 6 (Form bugs)**: Indépendante — peut commencer dès Phase 1 terminée
- **Phase 7 (Tests)**: Dépend de toutes les phases précédentes

### Dépendances inter-tâches critiques

- **T007** (TokenService.getRoleNames) → bloque T010, T014, T015, T016, T021, T024
- **T008** (RoleGuard OR logic) → bloque T009
- **T010** (layout isAdmin/isDAF...) → bloque T011, T012, T013, T015, T016

### Parallélisation

Dans Phase 2 :
- T005 (JwtService backend) et T007 (TokenService frontend) peuvent se faire en parallèle
- T006 (DataLoader) peut se faire en parallèle avec T007, T008

Dans Phase 5 :
- T018, T019, T020 peuvent se faire en parallèle (fichiers différents)

Dans Phase 7 :
- T025 à T031 peuvent tous se faire en parallèle

---

## Parallel Example: Phase 2

```
Parallèle 1 (différents fichiers simultanément):
  - T005: JwtService.java (backend) — ajouter claim roles
  - T007: token.service.ts (frontend) — ajouter getRoleNames()
  - T008: role.guard.ts (frontend) — ajouter OR logic
  - T006: DataLoader.java (backend) — corriger privilèges

Séquentiel après:
  - T009: app-routing-module.ts (dépend de T008)
```

---

## Implementation Strategy

### MVP (Phase 2 uniquement)

1. Compléter Phase 1 (Setup)
2. Compléter Phase 2 (Fondations) — **STOP ici et valider**
3. Vérifier que Chef Comptable et Agent Comptable accèdent à `/comptabilite`
4. Vérifier que le JWT contient les rôles

### Livraison incrémentale

1. Phase 1+2 → Accès comptabilité corrigé (MVP)
2. + Phase 3 → Navigation par rôle correcte
3. + Phase 4 → Session comptable role-aware
4. + Phase 5 → Boutons conditionnels
5. + Phase 6 → Formulaire pièce fonctionnel
6. Phase 7 → Validation complète

---

## Notes

- `[P]` = tâches parallélisables (fichiers différents, pas de dépendances entre elles)
- `[US1]` à `[US6]` = User Story correspondante dans spec.md
- Commencer toujours par lire le fichier cible avant de le modifier
- Tester après chaque phase avant de passer à la suivante
- En cas de régression sur les tests de login/logout, vérifier T005 (claim JWT ne doit pas écraser `authorities`)
- Les composants de journal/compte/société sont à localiser avec Grep avant modification (T018-T020)
