# 🪙 Buie Bucks

Summer 2026 reward tracker for Evelyn, Watson, and Wren.

## Stack
- **Frontend**: React + Vite
- **Database**: Firebase Realtime Database (free tier)
- **Hosting**: Vercel (free tier)

---

## Setup (one-time, ~30 min)

### 1. Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it `buie-bucks` → create
3. In the left sidebar, click **Realtime Database** → **Create database**
   - Start in **test mode** (you can lock it down later)
   - Pick any region (us-central1 is fine)
4. Click the ⚙️ gear → **Project settings** → scroll to **Your apps** → click the `</>` web icon
5. Register the app (name it anything), then copy the `firebaseConfig` object values

### 2. Environment Variables

Create a `.env.local` file in the project root (never commit this):

```
VITE_FIREBASE_API_KEY=your_value
VITE_FIREBASE_AUTH_DOMAIN=your_value
VITE_FIREBASE_DATABASE_URL=your_value
VITE_FIREBASE_PROJECT_ID=your_value
VITE_FIREBASE_APP_ID=your_value
```

### 3. Deploy to Vercel

1. Push this repo to GitHub (already done ✅)
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo
3. Before deploying, add each `VITE_*` variable in **Environment Variables**
4. Click **Deploy** — done!

Your app will be live at `https://buie-bucks.vercel.app` (or similar).

---

## Local Development

```bash
npm install
npm run dev
```

---

## Firebase Security Rules (optional, after launch)

Once you're happy with the app, lock down the database in Firebase console → Realtime Database → Rules:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

For now test mode is fine — the data is non-sensitive and the URL isn't public.
