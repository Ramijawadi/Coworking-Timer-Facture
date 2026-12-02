# Gestion Coworking — Temps & Facturation (Tunisie)

Application web locale (100 % frontend, hors-ligne) pour gérer les arrivées, le suivi du temps en direct et la facturation en **Dinars Tunisiens (DT / millimes)** d'un espace de coworking.

## Fonctionnalités

- **Démarrage rapide en 1 clic** : nom du client optionnel, heure d'arrivée par défaut sur `Maintenant` (modifiable manuellement au format `HH:mm`).
- **Suivi en temps réel** : chrono mis à jour chaque seconde et estimation du montant arrondi pour chaque session active.
- **Clôture & règle d'arrondi tunisienne** :
  - Calcul exact en **millimes entiers** (`1 DT = 1000 millimes`).
  - Arrondi à **0,500 DT** le plus proche, avec demi-palier arrondi **au supérieur** (`3,250 DT → 3,500 DT`, `3,750 DT → 4,000 DT`).
  - Gestion automatique du passage de minuit (si l'heure de sortie est antérieure à l'heure d'entrée, elle est comptée le lendemain).
- **Paramètres persistants** : prix par heure (défaut `3,000 DT`), nom du coworking et montant minimum optionnel. La modification du tarif n'affecte jamais les sessions déjà démarrées ou clôturées.
- **Historique & Export** : filtres par période (`Aujourd'hui`, `Cette semaine`, `Ce mois`, `Plage personnalisée`), total encaissé sur la période, suppression avec confirmation, export CSV et reçu imprimable (`window.print()`).
- **Mode clair / sombre**, raccourcis clavier (`Entrée` pour valider, `Échap` pour fermer), persistance locale via `localStorage`.

## Prérequis

- Node.js 18+ et npm

## Installation et lancement

```bash
npm install
npm run dev
```

Puis ouvrez l'URL affichée dans le terminal (par défaut `http://localhost:5173`).

## Tests unitaires et build de production

```bash
# Lancer les tests unitaires (Vitest)
npm test

# Vérifier les types TypeScript et construire le bundle de production
npm run build

# Prévisualiser le build de production
npm run preview
```

## Structure du projet

```text
src/
  components/   # Composants UI (Header, KpiCards, StartSessionForm, ActiveSessionCard, CheckoutDialog, HistoryTable, SettingsModal, ReceiptModal, ThemeToggle, Toast)
  hooks/        # Hooks React (useLocalStorage, useNow)
  lib/          # Logique pure (pricing.ts, time.ts, storage.ts, csv.ts) et tests Vitest
  types.ts      # Types TypeScript (Session, Settings, etc.)
  App.tsx       # Orchestration de l'application
```
