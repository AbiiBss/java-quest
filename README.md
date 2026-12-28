# Java Quest

A zero-backend interactive web app for learning Java fundamentals. Built with pure HTML, CSS, and vanilla JavaScript (ES modules) — no build step, no frameworks, ready for GitHub Pages.

## Features

- **8 Core Java Lessons** — concise theory, key takeaways, and copyable syntax-highlighted examples.
- **24 Interactive Exercises** — predict output, spot the bug, and fill in the blank with instant explanations.
- **Progress Tracking** — XP, levels, daily streaks, and lesson completion saved locally in `localStorage`.
- **Weak Spots Review** — automatically queues missed exercises so you can retry and clear them.
- **Dark & Light Themes** — clean, responsive UI with keyboard shortcuts (`1`-`4` to answer, `Enter` for next).
- **Unit-Tested Core Logic** — pure modules tested with Node's built-in `node --test` runner.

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

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save and wait ~1 minute for your live link.

## Project Structure

```text
java-quest/
├── index.html              # App shell
├── styles/main.css         # Dark/light themes and responsive layout
├── js/
│   ├── data/lessons.js     # 8 lessons and 24 exercises
│   └── core/
│       ├── app.js          # DOM rendering and interaction wiring
│       ├── highlighter.js  # HTML-safe Java syntax highlighter
│       └── progress.js     # XP, levels, streaks, weak spots, storage
└── tests/                  # Node built-in unit tests
```

## License

[MIT](LICENSE)
