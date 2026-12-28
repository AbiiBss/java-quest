# Java Quest Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a zero-backend interactive web app for learning Java fundamentals with 8 lessons, 24 exercises, XP/streaks, weak-spot review, dark/light themes, and GitHub-ready docs.

**Architecture:** Vanilla HTML + CSS + ES modules with no build step. Pure logic (`progress.js`, `highlighter.js`, `lessons.js`) is cleanly separated from DOM rendering (`app.js`) so core logic is unit-tested with `node --test`.

**Tech Stack:** HTML5, CSS3 (custom properties), JavaScript (ES Modules), `localStorage`, Node.js built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-28-java-quest-design.md`

## Global Constraints
- Location: `C:\Projects\java-quest`
- Zero runtime npm dependencies, zero build step
- Code, comments, filenames, and docs in English
- Works directly on GitHub Pages

## Review Focus
1. Corrupted or non-JSON `localStorage` data must fall back to a fresh default state instead of crashing.
2. HTML special characters (`<`, `>`, `&`, `"`) inside Java code snippets (e.g. `System.out.println(a < b && c > d)`) must be escaped before syntax highlighting.
3. Answering the same day twice must not double-increment the daily streak; missing a day must reset the streak to `1` on the next activity.
4. Repeating an already-completed exercise must not farm infinite XP.
5. Empty weak-spots queue must render a friendly empty state rather than a broken card.

---

### Task 1: Project Scaffolding & Curriculum Data
**Files:**
- Create: `package.json` (`"type": "module"`, `"scripts": { "test": "node --test" }`)
- Create: `.gitignore`, `LICENSE`
- Create: `js/data/lessons.js`
- Test: `tests/lessons.test.js`

- [ ] Write `tests/lessons.test.js` checking 8 lessons, unique IDs, 3 exercises per lesson, valid `answerIndex` bounds, and valid exercise types (`output`, `bug`, `fill`).
- [ ] Run `node --test tests/lessons.test.js` to confirm failure.
- [ ] Implement `js/data/lessons.js` with 8 structured Java lessons and 24 exercises.
- [ ] Run `node --test tests/lessons.test.js` to confirm pass.

### Task 2: Java Syntax Highlighter (TDD)
**Files:**
- Create: `js/core/highlighter.js`
- Test: `tests/highlighter.test.js`

- [ ] Write `tests/highlighter.test.js` covering HTML escaping (`<`, `>`, `&`, `"`), comments, string literals, keywords, types, and numbers.
- [ ] Run `node --test tests/highlighter.test.js` to confirm failure.
- [ ] Implement `highlightJava(code)` using single-pass regex tokenization on escaped text.
- [ ] Run `node --test tests/highlighter.test.js` to confirm pass.

### Task 3: Progress & Gamification Engine (TDD)
**Files:**
- Create: `js/core/progress.js`
- Test: `tests/progress.test.js`

- [ ] Write `tests/progress.test.js` covering default state, corrupted JSON fallback, XP awarded once per exercise, level calculation, daily streak (same day, consecutive day, gap), weak-spots add/clear, and lesson completion.
- [ ] Run `node --test tests/progress.test.js` to confirm failure.
- [ ] Implement `createDefaultState`, `loadState`, `saveState`, `recordAttempt`, `clearWeakSpot`, `getLevel`, `isLessonComplete`, `resetState`.
- [ ] Run `node --test tests/progress.test.js` to confirm pass.

### Task 4: UI Shell, Styles & Interactive App
**Files:**
- Create: `index.html`
- Create: `styles/main.css`
- Create: `js/core/app.js`

- [ ] Build semantic `index.html` with header stats (XP, level, streak, weak-spots button, theme toggle), sidebar lesson map, and main workspace.
- [ ] Style with `styles/main.css` using dark/light CSS variables, responsive grid, syntax token colors, and accessible focus/feedback states.
- [ ] Implement `js/core/app.js` wiring lesson navigation, lesson theory view, exercise interaction, weak-spots review mode, empty states, keyboard shortcuts (`1`-`4`, `Enter`), theme toggle, and reset progress confirmation.

### Task 5: README, Full Verification & Initial Git Commit
**Files:**
- Create: `README.md`

- [ ] Write concise GitHub-ready `README.md` with features, curriculum table, how to run locally, how to run tests, and GitHub Pages deployment steps.
- [ ] Run `node --test` and verify all tests pass.
- [ ] Initialize git repository, commit all files cleanly, and summarize next steps for pushing to GitHub.
