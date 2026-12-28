# Java Quest Design Spec

## Overview
Java Quest is a zero-backend interactive web application for learning Java fundamentals. Built with pure HTML, CSS, and vanilla JavaScript (ES modules), it runs locally in any browser and deploys directly to GitHub Pages with no build step.

## Goals
- Guide beginners step by step through core Java concepts with concise theory, highlighted examples, and interactive exercises.
- Make practice engaging with XP, levels, daily streaks, and a dedicated "Review Weak Spots" mode.
- Persist progress safely in `localStorage` without any backend or external accounts.
- Keep the codebase clean, modular, tested, and beginner-friendly so it serves as a strong first GitHub project.

## Non-Goals
- Compiling or executing arbitrary user-written Java code in the browser or on a server.
- User authentication, cloud sync, or paid APIs.
- Heavy frontend frameworks or bundlers.

## Core Features
1. **8-Lesson Java Curriculum**
   1. Hello, World & `main`
   2. Variables & Primitive Types
   3. Operators & Expressions
   4. Conditionals (`if`, `else`, `switch`)
   5. Loops (`for`, `while`)
   6. Arrays
   7. Methods
   8. OOP Basics (Classes & Objects)
2. **Interactive Exercise Types (3 per lesson, 24 total)**
   - `output`: Predict what the Java snippet prints.
   - `bug`: Identify the bug in a short snippet.
   - `fill`: Fill in the missing token/keyword.
   - Instant feedback with a clear explanation after every answer.
3. **Progress & Gamification (`localStorage`)**
   - Tracks completed lessons, answered exercises, XP, level (`1 + floor(xp / 100)`), and daily streak.
   - Records missed exercises in a `weakSpots` list; answering a weak-spot exercise correctly during review clears it.
   - Gracefully handles missing or corrupted `localStorage` data.
   - Reset progress action with confirmation.
4. **Java Syntax Highlighter**
   - Safely escapes HTML before tokenizing comments, strings, annotations, numbers, keywords, and common types.
5. **Minimal Responsive UI**
   - Dark (default) and light themes persisted in `localStorage`.
   - Collapsible lesson map on narrow screens, clear header stats, progress bar, and keyboard shortcuts (`1`-`4` to select an option, `Enter` to submit/next).
6. **GitHub-Ready Repository**
   - Clean `README.md`, `LICENSE` (MIT), `.gitignore`, and automated tests runnable via `node --test`.

## Constraints
- Project location: `C:\Projects\java-quest`.
- Zero runtime dependencies; zero build step.
- Code, comments, filenames, and technical docs in English.
- Automated unit tests use Node's built-in `node --test` runner.
