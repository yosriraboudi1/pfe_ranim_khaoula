---
name: APUS ERP
description: Système de gestion d'entreprise précis et opérationnel, conçu pour la clarté comptable et la navigation sans friction.
colors:
  blueprint-blue: "#2563eb"
  blueprint-blue-dark: "#1d4ed8"
  blueprint-blue-pale: "#eff6ff"
  blueprint-blue-muted: "#93c5fd"
  drafting-navy: "#0d1b2a"
  deep-surface: "#1a1a1a"
  near-black: "#111111"
  ledger-background: "#eef2ff"
  paper-white: "#ffffff"
  graph-cream: "#f8fafc"
  text-ink: "#0f172a"
  text-slate: "#475569"
  text-muted: "#64748b"
  text-faint: "#94a3b8"
  border-subtle: "#e2e8f0"
  border-faint: "#e8eef6"
  semantic-violet: "#7c3aed"
  semantic-cyan: "#0891b2"
  semantic-green: "#059669"
  semantic-amber: "#d97706"
  semantic-indigo: "#4f46e5"
  error-red: "#ef4444"
typography:
  display:
    fontFamily: "Syne, sans-serif"
    fontSize: "2.2rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Inter, 'DM Sans', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Inter, 'DM Sans', sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Inter, 'DM Sans', Roboto, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, 'DM Sans', sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
rounded:
  sm: "9px"
  md: "12px"
  lg: "14px"
  xl: "16px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
components:
  button-primary:
    backgroundColor: "{colors.blueprint-blue}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "14px 24px"
  button-primary-hover:
    backgroundColor: "{colors.blueprint-blue-dark}"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.text-faint}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  nav-item-active:
    backgroundColor: "{colors.blueprint-blue}"
    textColor: "#ffffff"
  stat-card:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
    padding: "22px 20px 22px 24px"
  input-field:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.md}"
    padding: "14px 16px"
---

# Design System: APUS ERP

## 1. Overview

**Creative North Star: "La Salle des Plans"**

APUS ERP se présente comme une salle des plans d'architecte: un espace de travail précis où chaque module occupe sa place déterminée, chaque donnée est tracée avec intention, chaque action laisse une trace dans le registre. L'interface emprunte le vocabulaire visuel du dessin technique: grilles blueprint en fond des zones d'en-tête, navy profond (`#0d1b2a`) comme encre de tirage, bleu cobalt (`#2563eb`) pour les lignes de construction actives.

La dualité lumière/obscurité est résolue par la scène d'usage: un comptable qui travaille en plein jour sur un écran 24 pouces dans un open space lumineux utilise le thème clair, fond `#eef2ff` léger comme du papier millimétré bleuté. Le même utilisateur la nuit, ou un directeur financier qui surveille des clôtures de période, bascule vers le thème sombre où le near-black `#111111` évoque un atelier fermé, concentré.

Le système refuse délibérément tout ce qui appartient aux SaaS de croissance: pas de dégradés violets sur fond sombre, pas de glassmorphism décoratif, pas de metrics héroïques avec gradients d'accentuation. L'ERP est un outil de précision, pas une vitrine marketing. La hiérarchie vient de la structure et du poids typographique, pas d'effets visuels.

**Key Characteristics:**
- Palette architecture navale: navy profound + cobalt technique + fond papier millimétré
- Accents sémantiques par type d'entité (violet, cyan, vert, ambre, indigo): couleur = information
- Typographie bicéphale: Syne pour les identifiants de marque, Inter pour la densité opérationnelle
- Élévation physique au survol des cartes (perspective 3D + ombre colorée), plat au repos
- Mode sombre natif: noir d'encre `#111111`, surfaces ardoise `#1a1a1a`

## 2. Colors: La Palette Blueprint

La palette est construite sur un axe Navy/Bleu technique avec des accents sémantiques assignés par domaine métier.

### Primary
- **Blueprint Blue** (`#2563eb`): Couleur de construction principale. Boutons d'action, éléments de nav actifs, icône de marque, liens, focus rings. Présent sur 8 à 15% de chaque écran; sa rareté relative donne du poids à chaque CTA.
- **Blueprint Blue Dark** (`#1d4ed8`): État hover/pressed sur tout ce qui porte Blueprint Blue. Transition de 200ms.
- **Blueprint Blue Pale** (`#eff6ff`): Zone de survol légère, arrière-plan des headers de profil. Jamais seul: toujours en complément d'un élément Blueprint Blue.
- **Blueprint Blue Muted** (`#93c5fd`): Icônes et textes sur fond sombre uniquement. Jamais sur fond clair (contraste insuffisant).

### Neutral
- **Drafting Navy** (`#0d1b2a`): Fond de la sidebar et des bannières de bienvenue. Ancre visuelle de l'ensemble; exprime le sérieux opérationnel.
- **Deep Surface** (`#1a1a1a`): Surface de carte en thème sombre. Premier niveau d'élévation.
- **Near Black** (`#111111`): Fond de page en thème sombre. Jamais pur noir; légèrement teinté.
- **Ledger Background** (`#eef2ff`): Fond de contenu principal en thème clair. Indigo-50 très doux: rappelle le papier millimétré bleuté.
- **Paper White** (`#ffffff`): Surfaces de carte et toolbar en thème clair.
- **Graph Cream** (`#f8fafc`): Secondaires: boutons ghost au repos, fonds d'info-items.
- **Text Ink** (`#0f172a`): Corps de texte principal, titres. Proche du noir mais légèrement bleuté.
- **Text Slate** (`#475569`): Texte secondaire, sous-titres.
- **Text Muted** (`#64748b`): Labels, meta-données, textes d'appui.
- **Text Faint** (`#94a3b8`): Items de nav inactifs, placeholders, hints.
- **Border Subtle** (`#e2e8f0`): Bordures standard, séparateurs.
- **Border Faint** (`#e8eef6`): Bordures de cartes légères. Presque imperceptibles sur fond blanc.

### Semantic Accents (couleur = type d'entité)
- **Violet Domain** (`#7c3aed`): Entités et exercices comptables.
- **Cyan Domain** (`#0891b2`): Tiers (fournisseurs, clients).
- **Green Domain** (`#059669`): Articles et statuts actifs/valides.
- **Amber Domain** (`#d97706`): Documents.
- **Indigo Domain** (`#4f46e5`): Utilisateurs et rôles.
- **Error Red** (`#ef4444`): Erreurs, suppression, alertes destructives.

### Named Rules
**La Règle du Code Couleur.** Chaque domaine métier possède sa couleur sémantique. Cette couleur apparaît dans: l'icône de la stat-card, la valeur numérique, l'ombre de survol, le badge de statut associé. Mélanger les couleurs entre domaines est interdit: un badge vert sur un composant Tiers (cyan) brise le code de lecture.

**La Règle du Bleu Unique.** Blueprint Blue est le seul bleu d'action. Les accents sémantiques (indigo, violet) ne sont jamais utilisés sur des boutons ou liens interactifs génériques: ils sont réservés à leur domaine.

## 3. Typography

**Display Font:** Syne (sans-serif géométrique bold, Google Fonts)
**Body Font:** Inter (premier choix), DM Sans (forms, login page)
**Label/Utility Font:** Inter (même famille, taille réduite, uppercase tracking)

**Character:** Syne pour les points d'identité de marque (titres de login, wordmark "APUS · ERP"): sa géométrie angulaire et son poids lourd signalent l'entrée dans le système. Inter pour le flux opérationnel: lisible à petite taille, excellent hinting, adapté aux tableaux denses.

### Hierarchy
- **Display** (Syne, 800, 2.2rem, lh 1.1, ls -0.025em): Titre principal de la page login et de la bannière de bienvenue. Jamais dans les modules internes.
- **Headline** (Inter 700, 1.5rem, lh 1.2, ls -0.015em): Titre de page dans la toolbar. Un seul par écran.
- **Title** (Inter 700, 1rem, lh 1.3): Titres de cartes, en-têtes de section, titres de colonnes de tableaux.
- **Body** (Inter 400, 0.9rem, lh 1.6): Contenu de formulaire, descriptions, texte de tableau. Largeur maximale: 65ch dans les zones de lecture.
- **Label** (Inter 700, 0.78rem, ls 0.06em, uppercase): Section headers dans la sidebar, chips de session, meta-données catégorielles. Toujours uppercase avec letter-spacing.

### Named Rules
**La Règle Syne/Inter.** Syne n'apparaît que dans deux contextes: le wordmark "APUS · ERP" et les grandes titres d'entrée (login, page d'accueil). Dans l'application, Inter règne seul. Introduire Syne dans les modules internes dilue son impact.

## 4. Elevation

Le système utilise une élévation plate au repos et une élévation physique au survol. Les cartes au repos portent une ombre quasi-imperceptible (`0 1px 3px rgba(0,0,0,0.05)`); au survol, elles s'élèvent par transformation 3D perspective et reçoivent une ombre colorée sémantique (couleur = domaine de la carte).

**Philosophie:** l'élévation est un signal d'interactivité, pas de hiérarchie statique. Une surface élevée dit "tu peux cliquer ici." Les surfaces non interactives (toolbars, sidebars, conteneurs de page) sont planes, sans ombre.

### Shadow Vocabulary
- **Micro-ambient** (`0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)`): Cartes de contenu et stat-cards au repos. Presque invisible; sépare du fond sans alourdir.
- **Contextual** (`0 8px 30px rgba(0,0,0,0.12)`): Dialogs et panneaux flottants (dropdown profil, notifications). Présence affirmée.
- **Semantic hover** (`0 20px 44px rgba(COLOR,0.18), 0 6px 16px rgba(0,0,0,0.06)`): Stat-cards au survol. La couleur (COLOR) correspond à la teinte sémantique du domaine. Cette ombre colorée est la signature visuelle principale du hover.
- **Action blue** (`0 4px 16px rgba(37,99,235,0.3)`): Bouton primaire au repos. Intensifié à `0 6px 24px rgba(37,99,235,0.45)` au survol.

### Named Rules
**La Règle Plat-par-Défaut.** Toute surface est plate au repos. L'ombre apparaît uniquement en réponse à un état (hover, focus, flottant). Une card avec ombre permanente forte est un bug de hiérarchie, pas un choix de design.

## 5. Components

### Buttons
- **Shape:** Coins gently rounded (12px). Jamais pill pour les boutons principaux; réservé aux chips.
- **Primary** (`background: #2563eb`, `color: #fff`, `padding: 14px 24px`, `font-weight: 700`): Ombre bleue permanente `0 4px 16px rgba(37,99,235,0.3)`.
- **Hover:** `background: #1d4ed8`, ombre intensifiée, `translateY(-1px)`. Transition 200ms ease.
- **Active:** `scale(0.99) translateY(0)`. Retour tactile immédiat.
- **Disabled:** `opacity: 0.6`, curseur `not-allowed`, ombre supprimée.
- **Ghost/action secondaire:** `background: #f8fafc`, `border: 1.5px solid #e8eef6`, `color: #475569`. Hover: `border-color: #2563eb`, `background: #eff6ff`, `color: #2563eb`, lift de 2px.

### Chips / Status Badges
- **Style:** Pill (`border-radius: 999px`), padding `4px 12px`, texte 0.78rem 600.
- **Active/Valid:** `background: rgba(5,150,105,0.1)`, `color: #059669`.
- **Neutral/Inactive:** `background: rgba(148,163,184,0.15)`, `color: #94a3b8`.
- **Error/Danger:** `background: rgba(239,68,68,0.15)`, `color: #ef4444`.
- **Primary badge:** `background: #fff`, `border: 1px solid #bfdbfe`, `color: #1d4ed8`. Utilisé dans le profil dropdown.

### Cards / Stat Cards
- **Corner Style:** Gently rounded (14px sur les stat-cards, 14px sur les content-cards).
- **Background:** Paper White (`#ffffff`) en thème clair, Deep Surface (`#1a1a1a`) en thème sombre.
- **Shadow:** Micro-ambient au repos; Semantic hover au survol avec transformation `perspective(900px) rotateX(4deg) translateY(-7px)`.
- **Border:** `1.5px solid #e8eef6` (clair) / `rgba(255,255,255,0.07)` (sombre).
- **Internal Padding:** `22px 20px 22px 24px` (légèrement plus de padding à gauche pour l'accent bar).

### Inputs / Fields
- **Style:** `border: 1.5px solid #e2e8f0`, `border-radius: 12px`, fond blanc, icône de préfixe grise.
- **Focus:** `border-color: #2563eb`, anneau `box-shadow: 0 0 0 3.5px rgba(37,99,235,0.1)`. Transition 200ms.
- **Error:** `border-color: #ef4444`, anneau `box-shadow: 0 0 0 3.5px rgba(239,68,68,0.1)`.
- **Font:** 0.9rem, Inter/DM Sans, padding 14px 16px.

### Navigation (Sidebar)
- **Container:** `background: #0d1b2a`, 268px, collapsible à 68px (icônes seules).
- **Nav item default:** Texte `#94a3b8`, fond transparent, `border-radius: 12px`. Hover: fond `rgba(255,255,255,0.07)`, texte `#e2e8f0`.
- **Nav item active:** `background: #2563eb`, `color: #ffffff`. Pas de side-stripe; toute la surface change.
- **Submenu item active:** `background: rgba(37,99,235,0.15)`, `color: #93c5fd`. Actif indirect, plus doux.
- **Transition:** `background 0.18s ease, color 0.18s ease`.

### Session Chip Group (composant signature)
Groupe de sélecteurs de contexte (société + exercice) dans la toolbar. Surface `#f8fafc`, bordure `#e2e8f0`, radius 14px, padding 4px. Chaque chip: icône colorée dans un carré arrondi (bleu pour société, violet pour exercice), label uppercase 10px, valeur 13px 600. Séparateur vertical 1px entre les deux chips.

## 6. Do's and Don'ts

### Do:
- **Do** utiliser Blueprint Blue (`#2563eb`) pour tout élément d'action primaire: boutons CTA, indicateurs de focus, nav active, liens dans les formulaires.
- **Do** respecter le code couleur sémantique: vert pour Articles/actif, violet pour Entités/exercice, cyan pour Tiers, ambre pour Documents, indigo pour Utilisateurs.
- **Do** maintenir l'élévation flat au repos. Les ombres fortes sont réservées aux états hover et aux éléments flottants.
- **Do** utiliser le radius 12px comme unité standard (inputs, boutons, nav items). 14px pour les cartes. 999px pour les chips.
- **Do** utiliser Syne uniquement pour les wordmarks et titres d'entrée dans le système. Inter pour tout le reste de l'application.
- **Do** construire les variantes sombres autour de `#111111` (fond) et `#1a1a1a` (surface): jamais un noir pur `#000000`.
- **Do** utiliser `DM Sans` pour les formulaires et la page de connexion (meilleure lisibilité à petite taille dans les champs).
- **Do** garder les labels de section uppercase avec `letter-spacing: 0.06em` dans la sidebar et les en-têtes de section.

### Don't:
- **Don't** utiliser des dégradés de texte (`background-clip: text`). Jamais. Le poids et la taille font la hiérarchie.
- **Don't** glassmorphism décoratif: `backdrop-filter: blur()` n'est autorisé que sur les backdrops de dialog (`.custom-dialog-backdrop`), jamais sur les cartes de contenu.
- **Don't** utiliser des side-stripes (bordure gauche colorée `> 1px`) comme seul indicateur de statut sur les cartes. Les stat-cards actuelles utilisent une bande de 4px à titre d'accentuation de domaine; accepté dans ce contexte strict uniquement, car couplé à une ombre colorée et un changement de fond d'icône.
- **Don't** introduire de nouvelles couleurs d'accentuation au-delà des 5 couleurs sémantiques existantes (violet, cyan, vert, ambre, indigo) sans raison métier.
- **Don't** animer des propriétés de layout (width, height, top, left). Animer uniquement `transform`, `opacity`, `box-shadow`, `background-color`, `color`.
- **Don't** utiliser Syne dans les modules internes de l'application (tableaux, formulaires, listes). Son usage dans l'interface opérationnelle dilue son rôle d'identifiant de marque.
- **Don't** créer des grilles de cartes identiques (même taille, icône + titre + texte, répétées). Les stat-cards sont différenciées par couleur sémantique et animation décalée.
- **Don't** modal en premier réflexe. Les formulaires de création légers (paramètres) utilisent des panneaux inline ou des drawers avant de recourir aux dialogs plein écran.
