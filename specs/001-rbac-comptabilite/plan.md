# Implementation Plan: RBAC & Module Comptabilité APUS-ERP

**Feature Branch**: `001-rbac-comptabilite`

**Created**: 2026-05-15

## Tech Stack

- **Backend**: Java 21, Spring Boot 3.5.6, SQL Server (ERP1, port 1433), Spring Security, JJWT
- **Frontend**: Angular 20.3.5, TypeScript 5.9, Angular Material, Bootstrap 5, RxJS
- **Auth**: JWT (access token 5 min, refresh token 30 min), BCrypt, email OTP
- **Authorization**: Privilege-based (Spring `@PreAuthorize`) + Role-based navigation (Angular guards)

## Project Structure

```
APUS-ERP-BackendC/src/main/java/com/apus/erp_backend/
├── sec/
│   └── JwtService.java                         ← Step 1: add roles claim
├── config/
│   └── DataLoader.java                         ← Step 2: fix privilege assignments
│
APUS-ERP-Front/src/app/
├── core/
│   ├── services/
│   │   └── token.service.ts                    ← Step 3: getRoleNames()
│   └── guards/
│       ├── role.guard.ts                       ← Step 4: OR logic support
│       └── session-comptable.guard.ts          ← Step 6: role-aware guard
├── app-routing-module.ts                       ← Step 5: fix AND→OR for /comptabilite
├── layout/
│   ├── layout.component.ts                     ← Step 7: isAdmin(), isDAF(), etc.
│   └── layout.component.html                   ← Step 8: *ngIf updates
└── features/
    └── comptabilite/
        └── pieces-comptables/
            └── piece-comptable-form/
                └── piece-comptable-form.ts     ← Step 9: form bugs fixes
```

## Architecture Decisions

### JWT dual-claim strategy
Le JWT contiendra deux claims distincts :
- `authorities`: liste des noms de privilèges (ex: `["PIECE_READ", "COMPTE_READ", ...]`) — utilisé par Spring Security `@PreAuthorize`
- `roles`: liste des noms de rôles (ex: `["ROLE_CHEF_COMPTABLE"]`) — utilisé par le frontend Angular pour la navigation

### OR logic dans RoleGuard
Ajout d'une propriété `requiredPrivilegesAny` dans les données de route pour la logique OR (l'utilisateur a AU MOINS UN des privilèges listés). La propriété existante `requiredPrivileges` reste en logique AND.

### Session comptable role-aware
Le guard `sessionComptableGuard` vérifiera le rôle via `tokenService.hasRole()` :
- ROLE_ADMIN, ROLE_AGENT_FACTURATION, ROLE_AGENT_STOCK → `return true` immédiatement (pas de session)
- ROLE_DAF → `return true` (session gérée via app bar, pas de modal)
- ROLE_CHEF_COMPTABLE, ROLE_AGENT_COMPTABLE → comportement actuel (charge session ou redirige)

### Matrice d'accès par rôle

| Fonctionnalité | Admin | DAF | Chef Comptable | Agent Comptable | Agent Facturation | Agent Stock |
|---|---|---|---|---|---|---|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Comptabilité (menu) | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Compte Comptable CRUD | ❌ | ✅ | ✅ (CRUD) | ✅ (Read) | ❌ | ❌ |
| Journal CRUD | ❌ | ✅ | ✅ (Read) | ✅ (Read) | ❌ | ❌ |
| Tiers CRUD | ❌ | ✅ | ✅ (CRUD) | ✅ (CRUD) | ❌ | ❌ |
| Pièce Comptable CRUD | ❌ | ✅ + Valider | ✅ + Valider | ✅ sans Valider | ❌ | ❌ |
| Extrait de Compte | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Balance Générale | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Grand Livre | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Configuration Users/Rôles/Privs | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Sociétés (liste) | ❌ | ✅ (CRUD) | ✅ (Read) | ✅ (Read) | ❌ | ❌ |
| Exercices | ❌ | ✅ (CRUD) | ❌ | ❌ | ❌ | ❌ |
| Paramètres | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Documents | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Articles | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Modal session | ❌ | ❌ (app bar) | ✅ | ✅ | ❌ | ❌ |

## Phases

### Phase 1 — Setup (aucun prérequis)
Aucune installation nécessaire, le projet est déjà configuré. Vérification de l'état actuel.

### Phase 2 — Fondations bloquantes (US1 + US2)
- Corriger le RoleGuard (OR logic) → débloque l'accès comptabilité
- Ajouter `roles` claim au JWT → permet la navigation par rôle au frontend
- Corriger le DataLoader → corrige les privilèges Agent Facturation et DAF

### Phase 3 — Navigation par rôle (US3)
- Refactoriser `layout.component.ts` avec `isXxx()` methods
- Mettre à jour `layout.component.html`

### Phase 4 — Session comptable (US4)
- Refactoriser `session-comptable.guard.ts`
- Refactoriser `initComptableSessionIfNeeded()` dans layout
- Conditionner l'affichage des sélecteurs app bar

### Phase 5 — Boutons conditionnels (US5)
- Masquer Ajouter/Modifier/Supprimer dans Journal, Compte, Société selon rôle
- Masquer bouton Valider pour Agent Comptable

### Phase 6 — Bugs formulaire Pièce (US6)
- Corriger `onCompteChange()` — ne pas désactiver le tiers
- Corriger le formatage des montants
- Corriger `canValidatePiece()` — utiliser les privilèges

## Technical Constraints

- Ne pas casser le mécanisme `@PreAuthorize` existant en backend
- Maintenir la compatibilité avec `authorities` claim existant pour Spring Security
- Le TokenService doit rester agnostique du JWT library (utiliser `jwtDecode` ou parser base64)
- Aucune modification des routes Angular lazy-loaded existantes sauf `app-routing-module.ts`
