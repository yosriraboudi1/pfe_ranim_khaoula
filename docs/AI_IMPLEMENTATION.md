# Documentation technique — Implémentation IA dans APUS ERP

## Table des matières

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture générale](#2-architecture-générale)
3. [Flux de données complet](#3-flux-de-données-complet)
4. [Backend — AssistantController](#4-backend--assistantcontroller)
5. [Backend — DTO de requête](#5-backend--dto-de-requête)
6. [Frontend — AssistantService](#6-frontend--assistantservice)
7. [Frontend — AiAssistantComponent](#7-frontend--aiassistantcomponent)
8. [Contenu d'aide statique — HELP_CONTENT](#8-contenu-daide-statique--help_content)
9. [Intégration dans les pages](#9-intégration-dans-les-pages)
10. [Configuration et variables d'environnement](#10-configuration-et-variables-denvironnement)
11. [Sécurité](#11-sécurité)
12. [Pages couvertes](#12-pages-couvertes)
13. [Diagramme de séquence](#13-diagramme-de-séquence)

---

## 1. Vue d'ensemble

APUS ERP intègre un assistant IA conversationnel disponible sur **toutes les pages** de l'application. Cet assistant utilise le modèle **Claude Sonnet 4.6** d'Anthropic pour répondre aux questions des utilisateurs en **temps réel** via une technique de **streaming** (Server-Sent Events).

### Capacités principales

| Fonctionnalité | Description |
|---|---|
| Aide statique | Documentation contextuelle par page affichée instantanément |
| Q&A dynamique | Questions libres auxquelles Claude répond en se basant sur les données réelles de la page |
| Streaming temps réel | La réponse s'affiche mot par mot sans attendre la fin du traitement |
| Conscience du contexte | L'IA connaît la page ouverte et les données visibles par l'utilisateur |
| Annulation | La requête est annulée si l'utilisateur ferme le panneau avant la fin |

---

## 2. Architecture générale

```
┌─────────────────────────────────────────────────────────────┐
│                     APUS ERP Frontend                       │
│                      (Angular 20)                           │
│                                                             │
│  ┌──────────────────┐      ┌───────────────────────────┐   │
│  │  Page Component  │─────>│    AiAssistantComponent   │   │
│  │ (ex: ArticleList)│      │  (bouton flottant + panel) │   │
│  │                  │      │                           │   │
│  │ @Input pageContext│      │  Onglet 1 : Aide statique │   │
│  │ (données visibles)│      │  Onglet 2 : Chat Claude   │   │
│  └──────────────────┘      └────────────┬──────────────┘   │
│                                          │                   │
│                                 AssistantService             │
│                             (fetch + SSE parsing)            │
└─────────────────────────────────┬───────────────────────────┘
                                  │ POST /api/assistant/ask
                                  │ Authorization: Bearer <JWT>
                                  │ Content-Type: application/json
                                  ▼
┌─────────────────────────────────────────────────────────────┐
│                   APUS ERP Backend                          │
│                  (Spring Boot 3.5.6)                         │
│                                                             │
│              AssistantController                            │
│         POST /api/assistant/ask                             │
│         produces: text/event-stream                         │
│                                                             │
│   1. Construit le System Prompt (interfaceId + contexte)   │
│   2. Appelle l'API Anthropic via Java HttpClient           │
│   3. Lit le stream SSE ligne par ligne                      │
│   4. Retransmet chaque chunk texte via SseEmitter          │
└─────────────────────────────────┬───────────────────────────┘
                                  │ HTTPS POST (streaming)
                                  │ x-api-key: sk-ant-...
                                  │ anthropic-version: 2023-06-01
                                  ▼
                    ┌─────────────────────────┐
                    │     API Anthropic        │
                    │  claude-sonnet-4-6       │
                    │  https://api.anthropic   │
                    │  .com/v1/messages        │
                    └─────────────────────────┘
```

---

## 3. Flux de données complet

```
Utilisateur tape une question
         │
         ▼
AiAssistantComponent.ask()
  - Vérifie que la question n'est pas vide
  - Passe l'état à 'loading'
  - Vide la réponse précédente
         │
         ▼
AssistantService.ask(interfaceId, question, pageContext)
  - Récupère le JWT depuis TokenService
  - Ouvre un AbortController pour pouvoir annuler
  - Exécute un fetch() POST vers /api/assistant/ask
  - Retourne un Observable<string>
         │
         ▼
POST /api/assistant/ask  (JSON body)
{
  "interfaceId": "articles",
  "question":    "Quel est le prix de l'article ART001 ?",
  "pageContext": "- ART001 : Papier A4 - prix: 12.50 TND\n- ART002 : ..."
}
         │
         ▼
AssistantController.ask()  (Spring Boot)
  - Crée un SseEmitter (timeout infini)
  - Lance un thread async (ExecutorService)
  - Construit le System Prompt :
      "Tu es l'assistant IA de APUS ERP.
       L'utilisateur consulte : 'articles'.
       Données visibles : [pageContext]
       IMPORTANT : Base tes réponses UNIQUEMENT sur ces données."
  - Construit le body JSON pour Anthropic :
      { model, max_tokens, stream: true, system, messages }
  - Envoie la requête HTTP via Java HttpClient
         │
         ▼
API Anthropic (claude-sonnet-4-6)
  - Reçoit la requête avec stream: true
  - Génère la réponse mot par mot
  - Envoie des événements SSE :
      data: {"type":"content_block_delta","delta":{"text":"Le"}}
      data: {"type":"content_block_delta","delta":{"text":" prix"}}
      ...
      data: {"type":"message_stop"}
         │
         ▼
AssistantController  (lit le stream ligne par ligne)
  - Parse chaque événement SSE
  - Extrait le texte de "content_block_delta"
  - Retransmet via emitter.send({"text": "Le"})
  - Arrête sur "message_stop" ou "[DONE]"
         │
         ▼
AssistantService  (frontend)
  - Lit le ReadableStream chunk par chunk
  - Parse les événements SSE : data: {"text":"Le"}
  - Émet chaque texte via subscriber.next("Le")
         │
         ▼
AiAssistantComponent
  - answer.update(prev => prev + chunk)
  - Angular re-rend le template automatiquement
  - L'utilisateur voit le texte apparaître en temps réel
         │
         ▼
Stream terminé → state.set('answered')
```

---

## 4. Backend — AssistantController

**Fichier :** `APUS-ERP-BackendC/src/main/java/com/apus/erp_backend/web/AssistantController.java`

### Endpoint

```
POST /api/assistant/ask
Content-Type: application/json
Produces: text/event-stream
```

### Configuration injectée

```java
@Value("${anthropic.api.key}")    private String apiKey;
@Value("${anthropic.api.url}")    private String apiUrl;
@Value("${anthropic.model}")      private String model;
@Value("${anthropic.max-tokens:1024}") private int maxTokens;
```

### Infrastructure technique

```java
// Pool de threads pour le traitement asynchrone (non bloquant)
private final ExecutorService executor = Executors.newCachedThreadPool();

// Client HTTP Java natif (pas de dépendance externe SDK)
private final HttpClient httpClient = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(10))
    .build();
```

### Méthode principale : `ask()`

```java
@PostMapping(value = "/ask", produces = "text/event-stream")
public SseEmitter ask(@RequestBody AssistantRequestDto request) {
    SseEmitter emitter = new SseEmitter(0L); // 0 = pas de timeout

    executor.submit(() -> {
        // 1. Construction du prompt système
        String systemPrompt = buildSystemPrompt(request.interfaceId(), request.pageContext());

        // 2. Corps de la requête Anthropic
        Map<String, Object> body = Map.of(
            "model",      model,           // claude-sonnet-4-6
            "max_tokens", maxTokens,       // 1024
            "stream",     true,            // active le streaming SSE
            "system",     systemPrompt,
            "messages",   List.of(Map.of(
                "role",    "user",
                "content", request.question()
            ))
        );

        // 3. Requête HTTP vers Anthropic
        HttpRequest httpRequest = HttpRequest.newBuilder()
            .uri(URI.create(apiUrl))
            .header("x-api-key",         apiKey)
            .header("anthropic-version", "2023-06-01")
            .header("content-type",      "application/json")
            .header("accept",            "text/event-stream")
            .POST(HttpRequest.BodyPublishers.ofString(bodyJson))
            .build();

        // 4. Lecture ligne par ligne du stream SSE
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(response.body()))) {
            String line;
            StringBuilder dataBuffer = new StringBuilder();

            while ((line = reader.readLine()) != null) {
                if (line.startsWith("data:")) {
                    dataBuffer.append(line, 5, line.length());
                } else if (line.isEmpty() && dataBuffer.length() > 0) {
                    String payload = dataBuffer.toString().trim();
                    // Parse le JSON et extrait le texte
                    if ("content_block_delta".equals(type)) {
                        String text = delta.path("text").asText();
                        emitter.send(SseEmitter.event().data({"text": text}));
                    }
                    if ("message_stop".equals(type)) break;
                }
            }
        }
        emitter.complete();
    });

    return emitter; // Retourné immédiatement, traitement en fond
}
```

### Méthode : `buildSystemPrompt()`

```java
private String buildSystemPrompt(String interfaceId, String pageContext) {
    String base = """
        Tu es l'assistant IA intégré à APUS ERP, un logiciel de comptabilité.
        L'utilisateur consulte actuellement la page : "%s".
        Réponds toujours en français, de façon concise et pratique.
        N'expose aucune information technique interne (clés, tokens, configurations).
        """.formatted(interfaceId);

    if (pageContext != null && !pageContext.isBlank()) {
        base += "\nDonnées actuellement visibles :\n"
              + pageContext
              + "\nIMPORTANT : Base tes réponses UNIQUEMENT sur ces données réelles. "
              + "Utilise les codes et noms exacts. "
              + "Ne mentionne pas de données absentes.\n";
    }
    return base;
}
```

**Rôle du System Prompt :**
- Donne à Claude son identité (assistant APUS ERP)
- Lui communique la page consultée (ex: `articles`, `journal`, `piece`)
- Lui fournit les données réelles visibles dans le tableau/formulaire
- Lui interdit d'inventer des données ou d'exposer des informations techniques
- Force les réponses en français

---

## 5. Backend — DTO de requête

**Fichier :** `APUS-ERP-BackendC/src/main/java/com/apus/erp_backend/web/dto/update/AssistantRequestDto.java`

```java
public record AssistantRequestDto(
    String interfaceId,   // Identifiant de la page : "articles", "journal", "piece"...
    String question,      // Question posée par l'utilisateur
    String pageContext    // Données sérialisées de la page courante (max ~30 lignes)
) {}
```

### Exemple de payload JSON envoyé

```json
{
  "interfaceId": "articles",
  "question": "Quel article a le prix le plus élevé ?",
  "pageContext": "- ART001 : Papier A4 - prix: 12.50 TND - TVA: 19%\n- ART002 : Stylo BIC - prix: 2.00 TND - TVA: 19%\n- ART003 : Imprimante HP - prix: 450.00 TND - TVA: 19%"
}
```

---

## 6. Frontend — AssistantService

**Fichier :** `APUS-ERP-Front/src/app/core/services/assistant.service.ts`

Service singleton Angular injectable partout dans l'application.

### Injection

```typescript
@Injectable({ providedIn: 'root' })
export class AssistantService {
  private readonly tokenService = inject(TokenService);
  private readonly endpoint = `${environment.apiBaseUrl}/assistant/ask`;
```

### Méthode principale : `ask()`

```typescript
ask(interfaceId: string, question: string, pageContext: string = ''): Observable<string> {
  return new Observable<string>(subscriber => {
    const token = this.tokenService.accessToken();
    const abortController = new AbortController(); // Pour annuler le stream

    fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ interfaceId, question, pageContext }),
      signal: abortController.signal  // Lié à l'AbortController
    })
    .then(response => {
      const reader  = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer    = '';

      function pump(): void {
        reader.read().then(({ done, value }) => {
          if (done) { subscriber.complete(); return; }

          buffer += decoder.decode(value, { stream: true });

          // Les événements SSE sont séparés par \n\n
          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const event of events) {
            const dataLine = event.split('\n').find(l => l.startsWith('data:'));
            const payload  = dataLine?.slice(5).trim();

            if (payload === '[DONE]') { subscriber.complete(); return; }

            const parsed = JSON.parse(payload) as { text?: string };
            if (parsed.text) subscriber.next(parsed.text); // Émet le chunk
          }

          pump(); // Récursion : lit le prochain chunk
        });
      }

      pump();
    });

    // Teardown RxJS : annule si l'Observable est unsubscribed
    return () => abortController.abort();
  });
}
```

### Points techniques importants

| Aspect | Implémentation |
|---|---|
| **Streaming** | `fetch()` natif avec `ReadableStream` et `getReader()` |
| **Parsing SSE** | Split par `\n\n`, extraction de la ligne `data:` |
| **Annulation** | `AbortController` lié au signal `fetch` + teardown RxJS |
| **Auth** | JWT Bearer token depuis `TokenService` |
| **Réactivité** | Retourne un `Observable<string>` qui émet chunk par chunk |

---

## 7. Frontend — AiAssistantComponent

**Fichier :** `APUS-ERP-Front/src/app/shared/components/ai-assistant/`

Composant Angular standalone avec **ChangeDetectionStrategy.OnPush** pour les performances.

### API du composant

```typescript
@Input({ required: true }) interfaceId!: string;  // ID de la page actuelle
@Input() pageContext: string = '';                  // Données de la page (optionnel)
```

### États du panneau

```typescript
type PanelState = 'idle' | 'loading' | 'answered' | 'error';

isOpen  = signal(false);           // Panneau ouvert/fermé
state   = signal<PanelState>('idle'); // État du chat
answer  = signal('');              // Réponse accumulée (chunk par chunk)
question = '';                     // Valeur du textarea
```

### Méthode `ask()` — gestion du streaming

```typescript
ask(): void {
  const q = this.question.trim();
  if (!q || this.state() === 'loading') return;

  this.state.set('loading');
  this.answer.set('');

  this.assistantService.ask(this.interfaceId, q, this.pageContext)
    .pipe(takeUntil(this.destroy$))  // Annulation automatique à la destruction
    .subscribe({
      next:     chunk  => this.answer.update(prev => prev + chunk), // Concatène
      error:    ()     => this.state.set('error'),
      complete: ()     => this.state.set('answered')
    });
}
```

### Template HTML — structure du panneau

```
┌─────────────────────────────────┐
│  🤖  Assistant APUS        [×]  │   ← Header avec bouton fermer
├─────────────────────────────────┤
│  [ Aide ] [ Poser une question ]│   ← MatTabGroup
├─────────────────────────────────┤
│                                 │
│  Onglet "Aide" :                │
│  - Titre de la page             │
│  - Description fonctionnelle    │
│  - Mode d'emploi                │
│                                 │
│  Onglet "Poser une question" :  │
│  ┌─────────────────────────┐    │
│  │ Réponse Claude (stream) │    │   ← Apparaît mot par mot
│  │ avec curseur clignotant │    │
│  └─────────────────────────┘    │
│  ┌─────────────────────────┐    │
│  │  Textarea question...   │    │
│  └─────────────────────────┘    │
│  [Réinitialiser]  [  Envoyer  ] │
│  Ctrl+Entrée pour envoyer       │
└─────────────────────────────────┘
```

### Bouton flottant (FAB)

```html
<button class="ai-fab" mat-fab color="accent"
        (click)="toggle()"
        matTooltip="Aide et assistant IA">
  <mat-icon>{{ isOpen() ? 'close' : 'help_outline' }}</mat-icon>
</button>
```

Placé en position `fixed` en bas à droite de chaque page, visible en permanence.

---

## 8. Contenu d'aide statique — HELP_CONTENT

**Fichier :** `APUS-ERP-Front/src/app/shared/constants/help-content.ts`

Dictionnaire TypeScript indexé par `interfaceId`. Chaque entrée contient :

```typescript
export interface HelpContent {
  title:       string;  // Nom de la page
  description: string;  // Description fonctionnelle
  howToUse:    string;  // Guide d'utilisation
}

export const HELP_CONTENT: Record<string, HelpContent> = {
  'journal': {
    title: 'Journaux Comptables',
    description: 'Un journal comptable enregistre chronologiquement toutes les opérations...',
    howToUse: 'Cliquez sur "Ajouter un journal" pour en créer un...'
  },
  'articles': { ... },
  'piece': { ... },
  // 33 autres interfaces...
};
```

L'onglet "Aide" affiche cette information **instantanément**, sans appel API.

---

## 9. Intégration dans les pages

### Pattern d'intégration standard

Chaque page intègre le composant de deux façons :

**1. Dans le template HTML :**

```html
<!-- En bas du template, avant la fermeture du conteneur principal -->
<app-ai-assistant
  interfaceId="articles"
  [pageContext]="assistantContext">
</app-ai-assistant>
```

**2. Dans le composant TypeScript :**

```typescript
// Getter qui sérialise les données visibles pour le contexte de l'IA
get assistantContext(): string {
  return this.dataSource.data
    .slice(0, 30)  // Max 30 lignes pour limiter la taille du prompt
    .map((a: Article) =>
      `- ${a.codeArticle} : ${a.designationArticle} - prix: ${a.prixVente} TND`
    )
    .join('\n');
}
```

### Exemples de contexte par page

**Page Articles (`interfaceId: "articles"`) :**
```
- ART001 : Papier A4 - prix: 12.50 TND
- ART002 : Stylo BIC - prix: 2.00 TND
- ART003 : Imprimante HP - prix: 450.00 TND
```

**Page Comptes Comptables (`interfaceId: "comptes-comptables"`) :**
```
- 6011 : Achats matières premières - Type: C (Charge)
- 4011 : Fournisseurs - Type: P (Passif)
- 5121 : Banque - Type: A (Actif)
```

**Page Balance Générale (`interfaceId: "balance-generale"`) :**
```
- Compte 6011 : débit total: 15000, crédit total: 0, solde débiteur: 15000
- Compte 4011 : débit total: 0, crédit total: 8500, solde créditeur: 8500
```

---

## 10. Configuration et variables d'environnement

### Backend — `application.properties`

```properties
# Configuration assistant IA
anthropic.api.key=${ANTHROPIC_API_KEY:}
anthropic.api.url=https://api.anthropic.com/v1/messages
anthropic.model=claude-sonnet-4-6
anthropic.max-tokens=1024

# Timeout infini pour le streaming SSE
spring.mvc.async.request-timeout=0
```

### Backend — `.env`

```env
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **Important :** Ce fichier ne doit jamais être commité dans Git. Il doit être dans `.gitignore`.

### Frontend — `environment.ts`

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api'
};
```

L'endpoint IA est résolu automatiquement : `${environment.apiBaseUrl}/assistant/ask`.

### Paramètres du modèle Claude

| Paramètre | Valeur | Description |
|---|---|---|
| `model` | `claude-sonnet-4-6` | Modèle Sonnet — bon équilibre vitesse/qualité |
| `max_tokens` | `1024` | Longueur max de la réponse |
| `stream` | `true` | Active le streaming SSE |
| `anthropic-version` | `2023-06-01` | Version stable de l'API |

---

## 11. Sécurité

### Authentification des requêtes IA

```
Requête frontend → Backend
Header: Authorization: Bearer <JWT>
→ Spring Security valide le token AVANT d'atteindre AssistantController
→ Seuls les utilisateurs connectés peuvent utiliser l'assistant
```

### Protection des données dans le prompt

Le System Prompt contient explicitement :
```
N'expose aucune information technique interne (clés, tokens, configurations système).
```

### Isolation des données

```
Base tes réponses UNIQUEMENT sur ces données réelles.
Ne mentionne pas de données qui n'y figurent pas.
```
→ Claude ne peut pas parler de données d'autres utilisateurs ou tables.

### Pas de persistance des conversations

Chaque appel à `/api/assistant/ask` est **stateless** :
- Pas d'historique stocké en base
- Chaque requête est indépendante
- La conversation repart de zéro à chaque `reset()`

### Clé API protégée

- La clé Anthropic est **uniquement côté backend** (variable d'environnement)
- Le frontend ne connaît jamais la clé API
- Les requêtes Anthropic passent exclusivement par le backend

---

## 12. Pages couvertes

L'assistant IA est intégré sur **36+ interfaces** de l'application :

### Comptabilité
| Page | interfaceId | Contexte fourni |
|---|---|---|
| Journaux Comptables | `journal` | Code, libellé, type de chaque journal |
| Plan Comptable | `comptes-comptables` | Numéro, libellé, type de compte |
| Pièces Comptables | `piece` | Référence, journal, date, statut, montants |
| Vue pièce | `piece-view` | Détail des écritures débit/crédit |
| Écritures Comptables | `ecritures` | Toutes les écritures avec comptes et montants |
| Extrait de Compte | `extrait-de-compte` | Mouvements et soldes d'un compte |
| Grand Livre | `grand-livre` | Écritures par compte sur période |
| Balance Générale | `balance-generale` | Totaux débit/crédit/solde par compte |

### Tiers & Documents
| Page | interfaceId |
|---|---|
| Comptes Tiers | `tiers` |
| Formulaire tiers | `tiers-form` |
| Documents commerciaux | `documents` |
| Formulaire document | `document-form` |
| Types de document | `type-document` |
| Catalogue articles | `articles` |

### Structure & Administration
| Page | interfaceId |
|---|---|
| Tableau de bord | `dashboard` |
| Sociétés | `societe` |
| Exercices comptables | `exercice` |
| Utilisateurs | `utilisateurs` |
| Rôles | `roles` |
| Privilèges | `privileges` |
| Entités | `entites` |
| Profil | `profile` |

### Paramètres
| Page | interfaceId |
|---|---|
| Devises | `devise` |
| TVA | `tva` |
| Pays | `pays` |
| Codes postaux | `code-postal` |
| Formes juridiques | `forme-juridique` |
| Types d'identité | `type-identite` |
| Activités société | `activite-societe` |

---

## 13. Diagramme de séquence

```
Utilisateur          Frontend              Backend              Anthropic API
    │                    │                     │                      │
    │  Clique FAB        │                     │                      │
    │──────────────────>│                     │                      │
    │                    │  isOpen = true      │                      │
    │                    │  (panneau s'ouvre)  │                      │
    │                    │                     │                      │
    │  Saisit question   │                     │                      │
    │──────────────────>│                     │                      │
    │                    │                     │                      │
    │  Clique "Envoyer"  │                     │                      │
    │──────────────────>│                     │                      │
    │                    │  state = 'loading'  │                      │
    │                    │  answer = ''        │                      │
    │                    │                     │                      │
    │                    │  POST /assistant/ask│                      │
    │                    │  { interfaceId,     │                      │
    │                    │    question,        │                      │
    │                    │    pageContext }     │                      │
    │                    │────────────────────>│                      │
    │                    │                     │  buildSystemPrompt() │
    │                    │                     │  POST /v1/messages   │
    │                    │                     │  { stream: true }    │
    │                    │                     │─────────────────────>│
    │                    │                     │                      │  Génère
    │                    │                     │  data: {"text":"Le"} │  la réponse
    │                    │                     │<─────────────────────│  mot par mot
    │                    │  data: {"text":"Le"}│                      │
    │                    │<────────────────────│                      │
    │  "Le"              │                     │  data: {"text":" prix"│
    │<──────────────────│  answer = "Le"      │<─────────────────────│
    │                    │                     │                      │
    │  "Le prix"         │  data: {text: prix} │  data: {"text":" est"}│
    │<──────────────────│<────────────────────│<─────────────────────│
    │  ...               │  ...                │  ...                 │
    │                    │                     │  data: message_stop  │
    │                    │                     │<─────────────────────│
    │                    │                     │  emitter.complete()  │
    │                    │  subscriber.complete│                      │
    │                    │<────────────────────│                      │
    │                    │  state = 'answered' │                      │
    │  [Réponse complète]│                     │                      │
    │<──────────────────│                     │                      │
```

---

## Résumé des fichiers clés

| Rôle | Fichier |
|---|---|
| Contrôleur backend | `web/AssistantController.java` |
| DTO requête | `web/dto/update/AssistantRequestDto.java` |
| Service frontend | `core/services/assistant.service.ts` |
| Composant UI | `shared/components/ai-assistant/ai-assistant.component.ts` |
| Template UI | `shared/components/ai-assistant/ai-assistant.component.html` |
| Aide statique | `shared/constants/help-content.ts` |
| Configuration | `resources/application.properties` |
| Clé API | `.env` (non commité) |

---

*Documentation générée le 2026-05-20 — APUS ERP v1.0 — Modèle IA : claude-sonnet-4-6*
