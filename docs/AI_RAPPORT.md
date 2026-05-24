# Implémentation de l'Intelligence Artificielle dans APUS ERP

## Description générale

APUS ERP intègre un assistant intelligent conversationnel disponible sur l'ensemble des pages de l'application. Cet assistant repose sur le modèle de langage **Claude Sonnet 4.6** d'Anthropic et offre deux fonctionnalités principales : une aide contextuelle statique propre à chaque page, et un système de questions-réponses dynamique permettant à l'utilisateur d'interroger l'IA en langage naturel.

## Architecture technique

L'implémentation suit une architecture trois tiers claire :

**Côté frontend (Angular)**, un composant flottant `AiAssistantComponent` est intégré sur chaque page de l'application. Il présente un panneau à deux onglets : le premier affiche une documentation d'aide rédigée pour chaque interface, le second permet à l'utilisateur de saisir librement une question. Avant d'envoyer la requête, le composant sérialise automatiquement les données visibles dans la page (jusqu'à 30 enregistrements) pour les transmettre à l'IA en tant que contexte.

**Côté backend (Spring Boot)**, un contrôleur REST reçoit la requête contenant la question, l'identifiant de la page et les données contextuelles. Il construit un *system prompt* adapté qui instruit le modèle sur son rôle, la page consultée et les données disponibles, puis transmet la requête à l'API Anthropic. La réponse est renvoyée au frontend en **streaming** via le protocole Server-Sent Events (SSE), ce qui permet à l'utilisateur de voir la réponse s'afficher progressivement en temps réel, sans attendre la fin du traitement.

**Côté API Anthropic**, le modèle génère la réponse mot par mot en se basant exclusivement sur le contexte fourni, ce qui garantit des réponses ancrées dans les données réelles de l'application et évite toute hallucination.

## Sécurité et confidentialité

Seuls les utilisateurs authentifiés peuvent accéder à l'assistant (token JWT obligatoire). La clé API Anthropic est exclusivement stockée côté serveur via une variable d'environnement et n'est jamais exposée au frontend. Le system prompt interdit explicitement au modèle d'exposer des informations techniques internes.

## Couverture applicative

L'assistant est déployé sur plus de **36 interfaces** couvrant l'ensemble des modules de l'ERP : comptabilité (journaux, pièces comptables, grand livre, balance générale), gestion des tiers et des articles, documents commerciaux, administration des utilisateurs et des rôles, ainsi que tous les modules de paramétrage.
