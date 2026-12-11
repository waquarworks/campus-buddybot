# HelpingBuddy (BuddyBot) — Mumbai University Campus & Study Companion

A warm, handcrafted campus & study assistant web app built for Mumbai University (MU) students, supporting both **Previous (CBCS / Rev-2019 'C' Scheme)** and **New (NEP 2020)** syllabi.

## Features
- 👤 **Student Profile & Campus Database** — Save your name, college, MU faculty, syllabus scheme, and semester in a persistent IndexedDB database (`BuddyBotCampusDB`) with JSON backup/restore and optional local Node database sync (`/api/db`).
- 📅 **1. Daily Timetable** — Share your weekly or daily class schedule in chat or via the Timetable Editor and get today/tomorrow guidance.
- 📝 **2. Exams & Syllabus** — Complete MU syllabus comparison (CBCS / Rev-2019 vs. NEP 2020) across Science & IT, Engineering & Tech, Commerce & Mgmt, Arts & Media, Law, and Pharmacy & Education, plus exam date tracking.
- 📚 **3. Study Notes** — Quick topic summaries and study links for Programming, Statistics, DBMS, Accountancy/Finance, and AI/ML.
- 🎉 **4. Campus Events** — Browse upcoming workshops, fests, and hackathons with registration links, or add your own.
- ☕ **5. Take a 10-Sec Break** — Jokes, motivational boosts, and an interactive 10-second breathing reset timer.

## Run Locally
```bash
npm start
```
Open `http://127.0.0.1:3000` in your browser (or use it live on **GitHub Pages**).

## Run Tests
```bash
npm test
```
