# Cabanga Web

Version web de l'application Cabanga, reconstruite avec **Next.js App Router**, **TypeScript**, **React**, **Axios**, **Zustand** et **Tailwind CSS**.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Axios
- Zustand
- Tailwind CSS

## Structure

```text
app/
  layout.tsx
  page.tsx
  login/page.tsx
  diary/page.tsx
  schedule/page.tsx
  holidays/page.tsx
  profile/page.tsx

components/
api/
store/
utils/
styles/
```

## Fonctionnalités

- Authentification Cabanga via OAuth PKCE
- Stockage local des tokens et du profil
- Journal de classe avec navigation par semaine et par jour
- Emploi du temps hebdomadaire
- Congés scolaires
- Profil utilisateur
- Cache local Zustand pour le diary, l'horaire et les préférences UI

## Lancer le projet

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:3000`.

## OAuth

Le flux web utilise la popup Cabanga avec l'unique redirect URI autorisée :

```text
https://app.cabanga.be/
```

L'URL d'autorisation utilise `client_id=cabanga-frontend`, `response_type=code`, `response_mode=fragment`, `scope=openid` et PKCE `S256`.

## Vérification

Commandes validées dans ce workspace :

- `npm run typecheck`
- `npm run build`
- `npm run dev`
