# Code to Connect — workshop starter project

**Z2C | School of Computing and Informatics | Albukhary International University**  
16 December 2026 · Faizan and Iman Nurbalqish

A fictional workshop registration app: register/sign in, submit one registration per user, read it back, and view all submissions as an authorized admin. Plain HTML, CSS and JavaScript; Vite serves/builds the frontend. Firebase Authentication and Cloud Firestore are the managed backend. No Express server or paid service is required for this demo (subject to Firebase/Vercel quotas and eligibility). Use only invented demo details.

## 0. Prerequisites
- Node.js 22.12+ (prefer the latest Node 22 LTS patch): https://nodejs.org/en/download
- Git: https://git-scm.com/downloads
- VS Code: https://code.visualstudio.com/download
- GitHub: https://github.com/signup
- Firebase: https://console.firebase.google.com/ (Google account with 2-Step Verification: https://myaccount.google.com/security)
- Vercel: https://vercel.com/signup (sign in with GitHub)

Open a new CMD after installation and run `node -v`, `npm -v`, `git --version`.

## 1. Create your Firebase project
1. In Firebase Console, choose Add/Create project. Name it `code-to-connect` (the actual project ID must be unique). Analytics is optional; skip it for the workshop.
2. On the project overview, click the Web app icon `</>`, register a web app, and copy the Firebase SDK configuration object. Firebase Hosting is not needed because we use Vercel.
3. Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.
4. Authentication → Settings → Authorized domains → add `localhost` if missing. For the demo, use the exact localhost address shown by Vite. Later add the deployed Vercel hostname if needed; do not enter the protocol or path.
5. Build → Firestore Database → Create database → choose a suitable region → start in production/locked mode. Use Cloud Firestore, not Realtime Database. In the Rules tab, replace the default rules with the entire contents of `firestore.rules` and click Publish. **Never use open/test-mode rules for a publicly deployed app.**

## 2. Connect and run locally (Windows CMD)
Extract the ZIP, open the `code-to-connect` folder in VS Code, then open a CMD terminal in that folder (the folder containing `package.json`).

```cmd
copy .env.example .env.local
npm install
```

Open `.env.local` and fill the four values from the Firebase web config. The placeholders below are examples only; use your real project values without the angle brackets.

```dotenv
VITE_FIREBASE_API_KEY=<apiKey>
VITE_FIREBASE_AUTH_DOMAIN=<authDomain>
VITE_FIREBASE_PROJECT_ID=<projectId>
VITE_FIREBASE_APP_ID=<appId>
```

The other fields in Firebase's config are not needed for the two services in this project. `src/firebase.js` already reads these values. No need to edit application code. Do not rename `.env.local` to `.env.local.txt`.

```cmd
npm run dev
```

Open the localhost URL printed in the terminal (usually http://localhost:5173). Don't double-click `index.html` or use Live Server. Restart Vite if you edit environment variables. Press Ctrl+C to stop Vite. In another CMD window, `npm run build` checks the production bundle and `npm run preview` serves the built version.

## 3. Test as a student
Create an account with a demo email you control and a unique password (8+ characters). Sign in and enter a fictional name, programme and experience level. Save, then refresh. In Firebase Console → Firestore → Data, see `registrations/{uid}`. The UID is the Firebase Auth account identifier; saving again updates the same document. Sign out, create a different account, and check that it cannot view the first account's registration. Email/password authentication is used; in this teaching demo email verification is not enforced for app accounts. For production, implement verification, abuse controls and additional privacy/security checks.

## 4. Create an admin safely
1. Create a second account in the website using a different email you control, then sign out.
2. Firebase Console → Authentication → Users: copy the exact UID of that second account.
3. Firestore → Data → Start collection (or Add collection) → Collection ID: `admins` → Document ID: paste the copied UID → field `enabled`, type boolean, value `true` → Save. The rule checks **existence** of this document, not the field value. Delete the document to revoke access. Never allow a public signup form to assign admin status.
4. Sign in as that account again; the Admin dashboard appears. It can read all registrations. Sign in as the first account to confirm the admin panel is absent. Hiding the UI is not security: rules independently reject unauthorized reads and writes.

### Data model
- Firebase Authentication: email/password identity and UID. Passwords are not stored by our app in Firestore.
- `registrations/{uid}`: `name` (string), `programme` (string), `level` (string), `updatedAt` (server timestamp).
- `admins/{uid}`: an owner-created authorization marker. Browser clients may only get their own marker; they cannot create, update or delete any marker.

## 5. Git and GitHub (Windows CMD)
Configure your own identity once:

```cmd
git config --global user.name "Your Name"
git config --global user.email "Your GitHub Email"
git config --global --list
```

On GitHub create a new empty repository named `code-to-connect` (do not add README, license or .gitignore when creating it; these files already exist locally). Private or public is fine. Then run from the project folder:

```cmd
git init
git status
git add .
git status
git commit -m "Initial workshop project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/code-to-connect.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your username. Inspect `git status` before committing: `.env.local`, `node_modules` and `dist` must not appear as staged files. Follow the Git Credential Manager browser sign-in if prompted. A GitHub account password cannot be used for Git HTTPS authentication. Later edits: `git status`, `git add .`, `git commit -m "Describe change"`, `git push`. Verify files on GitHub.

## 6. Deploy on Vercel
1. Log in at https://vercel.com/ with GitHub. Add New → Project → Import your `code-to-connect` repo. Allow repository access if prompted.
2. Framework preset: Vite. Root directory: repo root (contains `package.json`). Build command: `npm run build`; output: `dist`; install: automatic. Choose Node.js 22.x in project settings if necessary.
3. Add the four `VITE_FIREBASE_...` variables from `.env.local` in Environment Variables before the initial deploy (Production; also Preview if desired). Use the exact keys and values. Do not upload `.env.local` or use Firebase service-account keys. Deploy.
4. Copy the production `.vercel.app` hostname to Firebase Authentication → Settings → Authorized domains if needed. Open the live URL and test both student and admin accounts. Firebase is still the database/auth backend; Vercel hosts the built frontend. If variables change later, redeploy to rebuild the client bundle.
5. Make a small UI change in `index.html`, commit and push to `main`. Vercel normally starts a new production deployment automatically when the Git integration is active.

## Security and architecture
Firebase web API keys identify a project and are normally visible in browser code. Vite's `VITE_` variables are embedded in the public frontend bundle. `.env.local` and Vercel settings keep configuration separate from source; they do not make a browser key secret. Access is enforced by Authentication and Firestore rules. Never put service-account private keys, Admin SDK credentials or other server secrets in any frontend variable. Consider App Check, quota monitoring, verified users, stricter policies and server-side authorization for real deployments. This is a teaching demo, not a production registration system. Do not collect actual student information.

## Troubleshooting
| Problem | Fix |
|---|---|
| `npm` or `git` not recognized | Install the tool; close and reopen CMD; check PATH. |
| Missing Firebase setup | Fill `.env.local`; check filename and four variable names; restart Vite. |
| Auth operation not allowed | Enable Email/Password in Firebase. |
| Permission denied | Publish exact rules; confirm project ID and login UID. For admin, check marker document ID. |
| No admin panel | Sign out/in after creating `admins/{uid}`; verify UID and project. |
| Vercel page missing configuration | Add all four variables in project settings and redeploy. |
| Git push rejected | Check remote URL and that repo was created empty; don't force push. |
| Vite fails to start | Verify Node 22.12+; rerun `npm install`; check internet. |

## Verification checklist
- [ ] Local app opens without missing configuration error.
- [ ] Student can sign up, sign out and sign in.
- [ ] Student can save/read/update own registration; second account sees only its own.
- [ ] Firestore Console shows persisted document.
- [ ] Admin account reads all registrations after marker creation; ordinary account cannot list all records.
- [ ] Removing admin marker revokes backend access (refresh/re-login to update UI).
- [ ] `.env.local` is ignored; no secrets are pushed to GitHub.
- [ ] `npm run build` succeeds; Vercel production URL works.

## Project files
`index.html` (structure), `src/style.css` (design), `src/main.js` (events, auth, database reads/writes), `src/firebase.js` (configuration/SDK), `firestore.rules` (backend access policy; publish manually), `.env.example` (configuration template), `.gitignore`, `package.json`, `README.md`.

## Official references
- https://firebase.google.com/docs/web/setup
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/firestore/security/get-started
- https://firebase.google.com/docs/projects/api-keys
- https://vite.dev/guide/env-and-mode
- https://vercel.com/docs/frameworks/frontend/vite
- https://vercel.com/docs/environment-variables/managing-environment-variables
- https://docs.github.com/en/get-started/git-basics
