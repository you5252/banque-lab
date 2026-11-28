# 🅰️ Front BanqueLab (Angular 22)

Interface minimale au-dessus de `account-service` : elle est volontairement simple pour que les tests UI (Selenium, Playwright) puissent démarrer tout de suite, et elle laisse des tâches Angular à faire (voir plus bas).

## 🚀 Lancer

Pré-requis : `docker compose up -d`, `account-service` démarré sur le port 8081 et la base remplie par `scripts/generate-data.sql` (sinon les comptes de démo n'existent pas).

```bash
cd frontend
npm install
npm start          # http://localhost:4200
npm test           # tests unitaires Vitest
```

Les appels `/api/...` sont redirigés vers `http://localhost:8081` par `proxy.conf.json`.

## 🗺️ Ce qui existe

| Écran | URL | Fichiers |
|---|---|---|
| Mes comptes (comptes de démo + recherche par UUID) | `/` | `src/app/pages/home` |
| Détail d'un compte | `/comptes/:id` | `src/app/pages/account-detail` |
| Nouveau virement | `/virement` ou `/virement?from=<uuid>` | `src/app/pages/transfer` |

`src/app/core` contient les types de l'API, le service `AccountApi` et la traduction des erreurs (`ProblemDetail`).

## 🧪 Pour la testeuse : les `data-testid`

Sélecteur CSS à utiliser : `[data-testid="..."]`. Ces identifiants sont un contrat : ils ne changent pas sans prévenir.

| Écran | `data-testid` | Élément |
|---|---|---|
| Menu | `nav-logo`, `nav-accueil`, `nav-virement` | liens du menu |
| Mes comptes | `accueil-titre` | titre de la page |
| | `compte-demo` | une ligne par compte de démo (3) |
| | `compte-demo-lien-1`, `-2`, `-50` | lien vers le détail du compte |
| | `recherche-id`, `recherche-valider` | champ UUID et bouton « Consulter » |
| Détail | `compte-chargement` | message pendant le chargement |
| | `compte-id`, `compte-iban`, `compte-solde`, `compte-statut` | données du compte |
| | `compte-faire-virement` | lien vers le virement, compte source pré-rempli |
| | `compte-erreur-titre`, `compte-erreur-detail` | erreur de l'API (ex. « Compte introuvable ») |
| | `compte-retour` | retour à l'accueil |
| Virement | `virement-compte-source`, `virement-compte-destinataire`, `virement-montant` | champs |
| | `virement-valider` | bouton « Valider le virement » |
| | `virement-erreur-formulaire` | « Tous les champs sont obligatoires. » |
| | `virement-erreur-titre`, `virement-erreur-detail` | erreur de l'API (ex. « Solde insuffisant », « Compte non actif ») |
| | `virement-succes`, `virement-succes-montant`, `virement-reference` | confirmation du virement |
| | `virement-voir-compte` | lien vers le compte débité |

Deux pièges à connaître :

- **Montants** : l'affichage est au format français (`1 000 000,00 €`) avec des espaces insécables, difficiles à comparer dans un test. `compte-solde` et `virement-succes-montant` portent donc aussi la valeur brute dans l'attribut `data-montant` (ex. `999989.5`).
- **Statut** : le texte est traduit (`Actif`, `Bloqué`, `Clôturé`) ; la valeur de l'API (`ACTIVE`, `BLOCKED`, `CLOSED`) est dans l'attribut `data-statut`.

Les données arrivent après un appel réseau : il faut attendre l'élément (`WebDriverWait` + `visibilityOfElementLocated`) avant de le lire.

## 🛠️ Tâches Angular à faire (DEV)

Chaque tâche est repérée dans le code par un commentaire `TÂCHE Fx`. Elles sont classées de la plus simple à la plus longue ; une tâche = une branche = une PR. Règle commune : ne pas casser les `data-testid` existants, et en ajouter sur chaque nouvel élément important.

### F1 · `computed()` : ne pas proposer de virement depuis un compte inactif
Dans `account-detail.ts`, ajouter `estActif = computed(...)` à partir de `compte.value()`. Dans le template, n'afficher « Faire un virement » que si le compte est actif, sinon un message `data-testid="compte-virement-indisponible"`. Bonus : une couleur de badge par statut avec `[class.xxx]`.
✅ Le compte n°50 n'a plus de bouton de virement.

### F2 · Un pipe maison pour l'IBAN
`ng generate pipe core/iban` : `FR7600000000000000000000001` devient `FR76 0000 0000 0000 0000 0000 001`. L'utiliser dans le détail du compte.
✅ Le pipe a son test unitaire (cas nominal, chaîne vide, IBAN déjà espacé).

### F3 · Validation du formulaire de virement (Reactive Forms typés)
Aujourd'hui seul `required` est vérifié et le message est global. Ajouter : format UUID (`Validators.pattern`), montant strictement positif avec 2 décimales au maximum, et un validateur **de groupe** « le compte à créditer doit être différent du compte à débiter ». Afficher un message précis sous chaque champ une fois le champ touché (`data-testid="virement-erreur-montant"`, etc.) et relier le message au champ avec `aria-describedby`.
✅ Aucune requête ne part tant que le formulaire est invalide.

### F4 · Écran de confirmation
Après un virement réussi, naviguer vers une nouvelle route (`/virement/confirmation`) qui affiche le récapitulatif et le **nouveau solde** du compte débité (`httpResource`). Choisir comment transmettre le résultat : état du `Router`, ou service avec un `signal`. Que se passe-t-il si on recharge la page (F5) ? Prévoir ce cas.
✅ Le bloc `virement-succes` de `transfer.html` a disparu ; prévenir la testeuse du changement de parcours.

### F5 · Tests unitaires Vitest
`core/account-api.spec.ts` sert de modèle. Écrire les tests de `Transfer` (formulaire invalide → pas d'appel ; succès ; erreur API affichée) en remplaçant `AccountApi` par un faux (`{ provide: AccountApi, useValue: ... }`), puis ceux de `versErreurApi` et de `AccountDetail` (avec `HttpTestingController`).
✅ `npm test` passe, avec au moins 10 tests.

### F6 · Intercepteur HTTP fonctionnel
Écrire un `HttpInterceptorFn` qui tient un compteur de requêtes en cours dans un service à `signal`, et afficher une barre de chargement globale dans `app.html`. Le brancher avec `provideHttpClient(withInterceptors([...]))` dans `app.config.ts`.
✅ La barre apparaît pendant un virement (tester en limitant le débit dans les outils du navigateur).

### F7 · Migration vers Signal Forms
Réécrire le formulaire de virement avec la nouvelle API de formulaires basée sur les signals (voir `docs/GUIDE-ANGULAR-6-A-22.md`, § 7), en conservant les mêmes règles et les mêmes `data-testid`. Noter dans `docs/journal.md` ce qui est plus simple et ce qui l'est moins.
✅ Les tests de F5 et les tests UI de la testeuse passent sans modification.

### F8 · Page « Historique » (dépend de la tâche back S1-2)
Une fois l'endpoint d'historique paginé disponible : page `/comptes/:id/historique` avec `@for ... track`, `@empty`, pagination pilotée par un `signal` de numéro de page, et un lien depuis le détail du compte.
✅ On parcourt les opérations d'un compte page par page.

### F9 · Chargement différé
Passer les routes en `loadComponent` et comparer la taille du bundle initial avant et après (`npm run build`).
✅ Les chiffres sont notés dans `docs/journal.md`.
