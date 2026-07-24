# FunBook — Application de Feed 📱

Projet fil rouge de gestion des états en **React Native / Expo**. L'application reproduit un
mini réseau social (façon Instagram) : publication de posts, feed, likes/favoris, messagerie
et profil, en consommant une API de démonstration en JSON.

---

## 🎯 Objectif du projet

Mettre en pratique les compétences vues pendant la semaine :

- Navigation par onglets (tab navigation)
- Gestion des listes (`FlatList`)
- Manipulation de médias (photos)
- Mise en page et gestion des styles
- Consommation d'une API (JSON)
- Gestion des événements de clic
- **Gestion d'état global** (le cœur du projet)

---

## ✨ Fonctionnalités

| Écran            | Fonctionnalités                                                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Feed**         | Liste des posts (photo, auteur + avatar, timestamp, compteurs likes/commentaires). Bouton `+` pour publier. Like d'un post. Tap sur l'icône commentaire → démarre une conversation avec l'auteur. |
| **Favoris**      | Affiche uniquement les posts que l'on a aimés (likés).                                                                                                                                            |
| **Messages**     | Liste des conversations (avatar, nom, aperçu du dernier message). Ouverture d'un fil de discussion.                                                                                               |
| **Conversation** | Bulles de messages (reçus à gauche, envoyés à droite), champ de saisie + envoi (local).                                                                                                           |
| **Profil**       | Avatar, nom, statistiques (posts / abonnés / abonnements), grille d'images avec bascule **« Mes posts »** / **« Sauvegardés »**.                                                                  |
| **Nouveau post** | Modale : sélection d'une photo depuis la galerie (`expo-image-picker`), aperçu, publication.                                                                                                      |

> ℹ️ **Note :** l'API est en **lecture seule**. Publier un post, liker ou envoyer un message
> modifient uniquement l'état **local** de l'app (rien n'est envoyé au serveur) — conformément
> à l'énoncé (« version de démonstration, toutes les fonctionnalités ne sont pas opérationnelles »).

---

## 🏗️ Architecture

### Gestion d'état

L'état global est centralisé dans un **Context React + `useReducer`** — pas de librairie
externe (Redux/Zustand), pour rester au plus près de l'exercice de state management.

- [`contexts/app-state.tsx`](contexts/app-state.tsx) — `AppStateProvider` + hook `useAppState()`
  - Charge les données au démarrage (`Promise.all` des 4 endpoints) → action `HYDRATE`
  - Actions du reducer : `TOGGLE_LIKE`, `ADD_POST`, `SET_THREAD`, `SEND_MESSAGE`, `START_CONVERSATION`
  - Utilisateur courant fixé à **John Doe** (`id 3`), sans authentification réelle

### Couche API

- [`services/api.ts`](services/api.ts) — fonctions typées : `fetchUsers`, `fetchProfile`, `fetchFeed`, `fetchConversations`, `fetchMessages(id)`
- [`types/api.ts`](types/api.ts) — types des réponses de l'API

### Navigation (Expo Router, file-based)

```
app/
├── _layout.tsx              # Stack racine + <AppStateProvider>
├── (tabs)/
│   ├── _layout.tsx          # 4 onglets : Feed / Favoris / Messages / Profil
│   ├── index.tsx            # Feed
│   ├── favorites.tsx        # Favoris
│   ├── messages.tsx         # Liste des conversations
│   └── profile.tsx          # Profil
├── thread/[id].tsx          # Fil de discussion (route dynamique)
└── create-post.tsx          # Modale « Nouveau post »
```

### Composants

- [`components/post-card.tsx`](components/post-card.tsx) — carte de post réutilisée par le Feed et les Favoris
- Réutilisation des composants du template : `ThemedText`, `ThemedView`, `IconSymbol`, `HapticTab`

---

## 🌐 API utilisée

Base : `https://packtpublishing.github.io/Simplifying-State-Management-in-React-Native`

| Endpoint             | Contenu                                                                                        |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| `users.json`         | Liste des utilisateurs `{ id, name, url }`                                                     |
| `john_doe.json`      | Profil courant `{ postsNumber, followersNumber, followsNumber, addedImages[], likedImages[] }` |
| `home.json`          | Posts du feed `{ itemId, authorId, timeStamp, url, likes, conversations }`                     |
| `conversations.json` | Aperçus de conversations `{ id, userId, text }`                                                |
| `messages/[id].json` | Fil d'un thread `{ id, messages: [{ id, type, text }] }`                                       |

---

## 🚀 Démarrer

1. Installer les dépendances

   ```bash
   npm install
   ```

2. Lancer l'application

   ```bash
   npx expo start
   ```

3. Ouvrir dans :
   - **Expo Go** (téléphone) — scanner le QR code _(recommandé pour tester le sélecteur de photos)_
   - Émulateur Android / simulateur iOS
   - Navigateur — appuyer sur `w`

### Scripts utiles

```bash
npm run lint      # ESLint (expo lint)
npx tsc --noEmit  # Vérification des types
```

---

## 🛠️ Stack technique

- **Expo SDK 54** · React Native 0.81 · React 19
- **Expo Router 6** (navigation par fichiers, typed routes)
- **TypeScript**
- **expo-image** (affichage des images distantes)
- **expo-image-picker** (sélection de photos pour la publication)

---

## 📝 Notes de développement

- Le like d'un post met à jour son compteur et l'ajoute/retire de l'onglet **Favoris**.
- Publier un post l'ajoute en tête du **Feed** et dans **Profil → Mes posts** (compteur incrémenté).
- Ouvrir une conversation depuis un post crée un nouveau fil si aucun n'existe pour cet auteur.
- **Astuce Expo Router :** dans un `<Link asChild>` / `<Pressable>`, passer le `style` sous forme
  d'**objet** et non de **tableau** — le mécanisme de fusion (Radix Slot) transforme les tableaux
  en clés numériques et fait planter le rendu web.
