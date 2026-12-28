# Java Quest

A zero-backend interactive web app for learning Java fundamentals. Built with pure HTML, CSS, and vanilla JavaScript (ES modules) — no build step, no frameworks, tested with Node's built-in test runner, and deployed via GitHub Actions to GitHub Pages.

## Features

- **12 Core Java Lessons** — concise theory, key takeaways, and copyable syntax-highlighted examples.
- **36 Interactive Exercises** — predict output, spot the bug, and fill in the blank with instant explanations.
- **Bilingual EN / RU Toggle** — switch the entire interface and lessons between English and Russian.
- **Timed Exam Mode** — 10 randomized questions with a 5-minute countdown, accuracy score, and breakdown by lesson.
- **Progress, Achievements & Weak Spots** — XP, levels, daily streaks, 6 unlockable badges, and automatic weak-spot review saved in `localStorage`.
- **Backup & Restore** — export or import your progress as JSON.
- **Lesson Search & Keyboard Shortcuts** — filter lessons in the sidebar, press `1`–`4` to answer, `Enter` for next, and `Esc` to close modals.
- **Dark & Light Themes** — clean, responsive UI.
- **CI & GitHub Pages Workflow** — automated `node --test` checks and static deployment in `.github/workflows/ci-pages.yml`.

## Curriculum

| # | Lesson | Topics |
|---|--------|--------|
| 1 | Hello, World & `main()` | Entry point, classes, `System.out.println` |
| 2 | Variables & Primitive Types | `int`, `double`, `boolean`, `char`, `String`, `final` |
| 3 | Operators & Expressions | Arithmetic, modulo, `==` vs `.equals()`, `&&` / `\|\|` |
| 4 | Conditionals | `if`, `else if`, `else`, `switch` |
| 5 | Loops | `for`, `while`, `break`, `continue` |
| 6 | Arrays | Zero indexing, `.length`, for-each loops |
| 7 | Methods | Signatures, parameters, `void`, `return` |
| 8 | OOP Basics | Classes, objects, constructors, `this` |
| 9 | Strings & `StringBuilder` | Immutability, `.equals()`, `.substring()`, `.append()` |
| 10 | Collections | `ArrayList`, `HashMap`, generics, wrapper types |
| 11 | Exceptions | `try`, `catch`, `finally`, `NullPointerException` |
| 12 | OOP Part 2 | Inheritance (`extends`), interfaces, `@Override`, polymorphism |

## Run Locally

Because the app uses ES modules (`<script type="module">`), serve it over a local HTTP server:

```bash
# Using Node (npx serve)
npx serve .

# Or using Python
python -m http.server 8000
```

Then open the URL printed in your terminal (e.g. `http://localhost:8000`).

## Run Tests

Requires Node.js 18+ (no `npm install` needed):

```bash
npm test
# or directly:
node --test
```

## Cloud Accounts & Sync (Optional, Supabase)

Java Quest works out of the box in guest mode using `localStorage`. To enable user accounts (email + password) and automatic cross-device sync on GitHub Pages with a free Supabase project:

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Open **Project Settings → API** and copy your **Project URL** and **anon / public key**.
4. Paste them into `js/core/config.js`:
   ```js
   export const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
   export const SUPABASE_ANON_KEY = 'YOUR_ANON_PUBLIC_KEY';
   ```
5. Commit and push to GitHub — users can now register, sign in, and restore progress on any device.

> **Security note:** Only use the public `anon` key in `js/core/config.js`. Never put the `service_role` key in frontend code. Row Level Security (RLS) in `supabase/schema.sql` ensures each user can only read and update their own row.

## Deploy to GitHub Pages

1. Push this repository to GitHub on the `main` branch.
2. Open **Settings → Pages → Build and deployment**.
3. Set **Source** to **GitHub Actions**.
4. The included workflow (`.github/workflows/ci-pages.yml`) automatically runs tests and deploys the site on every push to `main`.

## License

MIT
