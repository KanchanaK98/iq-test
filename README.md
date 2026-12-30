# Noggin Quest

A phone-first brain-challenge game with a playful IQ-style score. React, TypeScript and Vite.
There is no backend: progress stays in the player's browser. The score is for entertainment only.

The kids area at `/kids` is for ages 3 to 5: spoken questions, no timer, no score, and stickers to collect.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs everything (once) |
| `npm run dev` | Starts the game on your computer |
| `npm run dev -- --host` | The same, and phones on your Wi-Fi can open it |
| `npm test` | Runs all tests, including the "one correct answer" checks |
| `npm run build` | Checks types and makes the website in `dist` |

## Put it online for free (Cloudflare Pages)

You need a free Cloudflare account: https://dash.cloudflare.com/sign-up

### Before the first deploy

1. Pick a project name, such as `noggin-quest`. The address becomes `https://<name>.pages.dev`.
2. Open `.env` and set `VITE_SITE_URL` to that address. Link previews on social media need it.

Choose option A or B. A project made with option B cannot be connected to GitHub later.

### Option A: from GitHub (updates itself after every push)

1. Create an empty repository on GitHub.
2. In this folder, run these commands with your own repository address:

   ```
   git init -b main
   git add .
   git commit -m "Noggin Quest"
   git remote add origin https://github.com/<you>/<repository>.git
   git push -u origin main
   ```

3. In the Cloudflare dashboard, open **Workers & Pages** and choose **Create application**.
4. Cloudflare shows Workers first. Look for **Continue to Pages** (or **Get started**) near the bottom.
5. Choose **Import an existing Git repository**, select GitHub, then your repository, then **Begin setup**.
6. Enter these settings:
   - Project name: the name you picked
   - Production branch: `main`
   - Build command: `npm run build`
   - Build output directory: `dist`
7. Choose **Save and Deploy**.

### Option B: from your computer (no GitHub)

```
npx wrangler login
npx wrangler pages project create noggin-quest --production-branch main
npm run build
npx wrangler pages deploy dist --project-name noggin-quest --branch main
```

Use your own project name in place of `noggin-quest`. For each update, run only the last two commands again.

### After the deploy

1. If Cloudflare gave you a different address, correct `VITE_SITE_URL` in `.env` and deploy again.
2. Open the site on your phone and play a round.
3. On the results screen, copy the challenge link and open it in a private window. It should ask
   "Can you beat ... points?".
4. Paste the site address into a chat app to check the preview image.

Do not add a `404.html` file. Cloudflare Pages sends unknown paths to the game only while there is none,
and challenge links depend on that.

## Where to change things

| What | Where |
|---|---|
| Timers, pass mark, score ranges, names | `src/config.ts` (the game name is also in `index.html` and `public/site.webmanifest`) |
| Kids area: questions, pictures, spoken lines | `src/kids/` (questions in `games.ts`, drawings in `pictures.tsx`) |
| Words for "odd one out" and "word links" | `src/game/content/` |
| Puzzle generators, one file per category | `src/game/generators/` |
| Points and badges | `src/game/scoring.ts`, `src/game/badges.ts` |
| Colours | the top of `src/styles.css` |

Tests prove that each generated puzzle has one answer. For word questions they only check against the word
lists, so read new words with care: could a second option also be right?

Changing a generator or a word list also changes the questions behind existing challenge links and today's
daily challenge.
