# 🗳️ VoteNow - Application web statique

Projet pédagogique (Licence 2 Informatique, Programmation Développement Web 1) pour gérer une élection simple directement dans le navigateur, sans backend ni framework.

---

## Fonctionnalités
- Page d’accueil avec statistiques (candidats, votes, électeurs uniques).
- Administration : ajout/suppression de candidats (nom + slogan).
- Vote : identifiant obligatoire, choix du candidat, blocage du double vote via localStorage.
- Résultats en temps réel : tableau, pourcentages, barre visuelle, badge gagnant.
- Stockage persistant côté navigateur (localStorage).

---

## Structure du projet
```
index.html   # Structure sémantique et sections
style.css    # Styles, mise en page responsive
app.js       # Logique métier (DOM, localStorage)
README.md    # Documentation
```

---

## Installation / Lancement
1) Télécharger ou cloner le dossier.
2) Ouvrir `index.html` dans un navigateur moderne (Chrome, Firefox, Edge, Safari).
   - Aucun serveur requis, tout fonctionne en local.

---

## Guide rapide
- Accueil : vue synthétique et boutons d’accès rapides.
- Administration : remplir nom + slogan puis “Ajouter”; suppression possible avec confirmation.
- Vote : entrer identifiant (matricule/nom), choisir un candidat, valider. Un identifiant ne peut voter qu’une seule fois (contrôle via localStorage).
- Résultats : mise à jour immédiate après chaque vote, calcul du gagnant et barres proportionnelles.

---

## Détails techniques
- HTML5 + CSS3 + JavaScript ES6 (aucun framework).
- Manipulation du DOM : `querySelector`, `classList`, `textContent`, `innerHTML`.
- Événements : `submit`, `click`.
- Stockage : `localStorage` avec trois clés :
  - `votenow_candidates` (liste des candidats)
  - `votenow_votes` (voix par candidat)
  - `votenow_voters` (identifiants ayant voté, normalisés en minuscules)
- Protection XSS basique : échappement des contenus injectés.

---

## Limitations (pédagogiques)
- Sécurité limitée au front : un utilisateur avancé peut manipuler localStorage ou changer de navigateur.
- Pas d’authentification, pas de serveur, pas de base de données.

---

## Améliorations possibles
- Export CSV/PDF des résultats.
- Minuteur de fermeture du scrutin.
- Mode sombre et accessibilité ARIA renforcée.
- Tests unitaires.

---

## Auteur
Mamadou MBAYE — Université Iba Der Thiam de Thiès, UFR SET, Département Informatique. Décembre 2025.