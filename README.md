# 🇩🇪 Goethe-Zertifikat Vokabeltrainer (A1 · A2 · B1)

> 🌐 **Live Web App:** https://diegogerwig.github.io/goethe-vokabeltrainer/

| 🇩🇪 Deutsch | 🇬🇧 English |
| :--- | :--- |
| **Überblick**<br>Interaktiver Vokabeltrainer zur Vorbereitung auf die **Goethe-Zertifikat**-Prüfungen (**A1, A2 und B1**). Die Web-App läuft direkt im Browser (PC, Tablet und Smartphone), speichert den Lernfortschritt automatisch in der Cloud und synchronisiert alle Geräte nahtlos miteinander. | **Overview**<br>Interactive vocabulary trainer designed to prepare for the **Goethe-Zertifikat** exams (**A1, A2, and B1**). The web app runs directly in the browser (desktop, tablet, and mobile), saves study progress automatically to the cloud, and stays seamlessly synced across all devices. |

---

## ✨ Funktionen · Features

| 🇩🇪 Deutsch | 🇬🇧 English |
| :--- | :--- |
| **Vollständiger Wortschatz (A1–B1)**<br>Filterbar nach Sprachniveau (`A1`, `A2`, `B1`, `Nur Fehler`) sowie nach Wortart (`Nomen`, `Verb`, `Adjektiv`, `Adverb / Otros`, `Ausdruck`). | **Complete Vocabulary (A1–B1)**<br>Filterable by CEFR level (`A1`, `A2`, `B1`, `Weak words only`) and by word type (`Nouns`, `Verbs`, `Adjectives`, `Adverbs / Other`, `Expressions`). |
| **Drei Lernmodi & Richtungen**<br>Multiple-Choice-Test (4 Optionen), Schreibmodus (mit Umlaut-Leiste `ä ö ü ß`) und Karteikarten (Flashcards) in den Richtungen `DE → ES`, `ES → DE` oder `Gemischt`. | **Three Study Modes & Directions**<br>Multiple-choice quiz (4 options), typing mode (with German umlaut bar `ä ö ü ß`), and flashcards in `DE → ES`, `ES → DE`, or `Mixed` direction. |
| **Intelligente Wiederholung (Leitner-System)**<br>5 Lernboxen pro Wort: falsch beantwortete oder schwierige Wörter erscheinen häufiger, bis sie sicher beherrscht werden. | **Adaptive Spaced Repetition (Leitner System)**<br>5 mastery boxes per word: missed or difficult words are prioritized and re-queued until mastered. |
| **Aussprache & Grammatik-Feedback**<br>Integrierte deutsche Sprachausgabe (`de-DE`), kontextbezogene Beispielsätze und detaillierte Fehlererklärungen (Artikel, Plural, trennbare/reflexive Verben). | **Pronunciation & Grammar Feedback**<br>Built-in German text-to-speech (`de-DE`), contextual example sentences, and detailed error explanations (articles, plurals, separable/reflexive verbs). |
| **Effektiver Lerntimer (max. 15 s / Wort)**<br>Es wird ausschließlich echte aktive Lernzeit pro beantwortetem Wort gezählt (gedeckelt auf maximal 15 Sekunden pro Wort); Pausen und geöffnete inaktive Tabs verfälschen die Statistik nicht. | **Effective Study Timer (max 15 s / word)**<br>Only genuine active study time per answered word is recorded (capped at 15 seconds per word); idle pauses and background tabs never inflate your stats. |
| **Fortschritt, Diagramme & Sitzungshistorie**<br>14-Tage-Verlaufsdiagramm (standardmäßig *Minuten / Tag*, umschaltbar auf *% Genauigkeit* und *Antworten*), Zeit pro Niveau, Lernserie (Streak) und vollständige Liste früherer Sitzungen. | **Progress, Charts & Session History**<br>14-day evolution chart (*Minutes / day* by default, switchable to *% Accuracy* and *Answers*), time per level, daily streak, and a full log of previous study sessions. |
| **Sanfter Dunkelmodus (Soft Dark Mode)**<br>Augenschonende, gedämpfte Schiefer- und Blautöne für längere Lerneinheiten. | **Soft Dark Mode**<br>Eye-friendly muted slate and sky-blue palette tailored for comfortable study sessions. |

---

## ☁️ Architektur & Synchronisation · Architecture & Sync

| 🇩🇪 Deutsch | 🇬🇧 English |
| :--- | :--- |
| **Hosting ohne Serverwartung**<br>Statisch gehostet über **GitHub Pages** — einfach URL aufrufen und sofort lernen, ohne lokale App oder Server starten zu müssen. | **Zero-Maintenance Hosting**<br>Statically hosted on **GitHub Pages** — just open the URL and start studying immediately, with no local server or app startup required. |
| **Verlustfreie Cloud-Synchronisation (Supabase)**<br>Authentifizierung per E-Mail/Passwort und Speicherung in Postgres (`word_progress` und `study_sessions`). Jede Sitzung erhält eine eindeutige `UUID`, sodass gleichzeitiges Lernen an mehreren Geräten am selben Tag sauber addiert wird und sich nie überschreibt. | **Lossless Cloud Sync (Supabase)**<br>Email/password authentication backed by Postgres (`word_progress` and `study_sessions`). Every study session gets a unique `UUID`, so studying on multiple devices on the same day always merges additively without overwriting data. |
| **Offline-Puffer & automatisches Speichern**<br>Änderungen werden sofort in `localStorage` gesichert, automatisch im Hintergrund mit Supabase abgeglichen und beim Schließen des Tabs per `fetch(..., { keepalive: true })` zuverlässig übertragen. | **Offline Cache & Auto-Save**<br>Progress is persisted instantly in `localStorage`, synced automatically in the background with Supabase, and flushed reliably on tab close via `fetch(..., { keepalive: true })`. |
| **Google-Sheets-Anbindung (optional)**<br>Ein privates Google Apps Script kann die effektiven Lernstunden direkt aus `study_sessions` auslesen und automatisch in eine persönliche Lerntabelle eintragen. | **Google Sheets Integration (optional)**<br>A private Google Apps Script can read effective study hours directly from `study_sessions` and log them automatically into a personal tracking spreadsheet. |

---

## 📁 Projektstruktur · Project Structure

| 🇩🇪 Deutsch | 🇬🇧 English |
| :--- | :--- |
| `index.html` — Hauptseite für GitHub Pages.<br>`app.js` — Spiellogik, Leitner-Algorithmus, 15-s-Timer und automatische Supabase-Synchronisation.<br>`styles.css` — Sanftes Dark-Mode-Design (responsiv für Desktop & Mobilgeräte).<br>`words.js` — Kuratierte Goethe-Wortschatzdatenbank (A1, A2, B1).<br>`config.js` — Öffentliche Supabase-URL und `Publishable Key`.<br>`supabase_schema.sql` — Postgres-Tabellen, Indizes und strikte RLS-Richtlinien.<br>`DEPLOY.md` — Kurzanleitung für Einrichtung und Deployment. | `index.html` — Main entry page for GitHub Pages.<br>`app.js` — Quiz engine, Leitner spaced repetition, 15-s effective timer, and automatic Supabase sync.<br>`styles.css` — Soft dark-mode stylesheet (responsive for desktop & mobile).<br>`words.js` — Curated Goethe vocabulary dataset (A1, A2, B1).<br>`config.js` — Public Supabase project URL and `Publishable Key`.<br>`supabase_schema.sql` — Postgres tables, indexes, and strict RLS policies.<br>`DEPLOY.md` — Quick setup and deployment guide. |

---

## ⌨️ Tastenkürzel · Keyboard Shortcuts

| 🇩🇪 Deutsch | 🇬🇧 English |
| :--- | :--- |
| `1` – `4` — Antwort im Multiple-Choice-Modus wählen (oder Karteikarte bewerten `1–3`).<br>`Enter` — Antwort prüfen / nächste Karte laden.<br>`Leertaste` — Antwort im Flashcard-Modus aufdecken.<br>`H` — Hinweis / Beispielsatz ein- oder ausblenden.<br>`R` — Deutsche Aussprache erneut abspielen. | `1` – `4` — Select an option in Multiple Choice (or grade a flashcard `1–3`).<br>`Enter` — Check typed answer / advance to next card.<br>`Space` — Reveal answer in Flashcard mode.<br>`H` — Toggle hint / example sentence.<br>`R` — Replay German pronunciation. |

---

## 🚀 Schnellstart · Quick Setup

| 🇩🇪 Deutsch | 🇬🇧 English |
| :--- | :--- |
| **1. Datenbank in Supabase anlegen**<br>In Supabase unter **SQL Editor → New query** die Datei `supabase_schema.sql` ausführen. | **1. Create the Database in Supabase**<br>In Supabase, open **SQL Editor → New query** and run `supabase_schema.sql`. |
| **2. Projekt konfigurieren**<br>In `config.js` die eigene `SUPABASE_URL` und den öffentlichen `SUPABASE_PUBLISHABLE_KEY` eintragen. | **2. Configure the Project**<br>Add your `SUPABASE_URL` and public `SUPABASE_PUBLISHABLE_KEY` to `config.js`. |
| **3. Über GitHub Pages veröffentlichen**<br>Repository auf GitHub hochladen und unter **Settings → Pages → Branch: `main` (`/ (root)`)** aktivieren. | **3. Publish on GitHub Pages**<br>Push the repository to GitHub and enable **Settings → Pages → Branch: `main` (`/ (root)`)**. |

---

## 🔒 Sicherheit & Datenschutz · Security & Privacy

| 🇩🇪 Deutsch | 🇬🇧 English |
| :--- | :--- |
| **Row Level Security (RLS)**<br>Alle Tabellen erzwingen striktes RLS (`(select auth.uid()) = user_id`), und anonymer Zugriff (`anon`) ist vollständig gesperrt. | **Row Level Security (RLS)**<br>All tables enforce strict RLS (`(select auth.uid()) = user_id`), and unauthenticated (`anon`) access is completely revoked. |
| **Keine geheimen Schlüssel im Frontend**<br>Im Repository befindet sich ausschließlich der für Browser vorgesehene `sb_publishable_...`-Schlüssel. Geheime Schlüssel (`sb_secret_...`) bleiben lokal bzw. privat. | **No Secret Keys in Frontend**<br>Only the browser-safe `sb_publishable_...` key is stored in the repository. Secret keys (`sb_secret_...`) are never committed. |
| **Privater Modus**<br>Nach dem Erstellen des eigenen Kontos kann in Supabase unter *Authentication → Sign In / Providers* die Option *Allow new users to sign up* deaktiviert werden. | **Private Personal Mode**<br>After creating your account, you can disable *Allow new users to sign up* under *Authentication → Sign In / Providers* in Supabase. |
