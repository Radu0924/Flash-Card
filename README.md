# MemoSnap — AI-Powered Flashcards

A full-stack flashcard application that lets you create study decks, manually add cards, or **generate them instantly from any text using Google Gemini AI**. Built with React + Supabase with a dark, polished UI.

## What the App Does

- **Deck Management** — Create and delete study decks from the home screen.
- **AI Card Generation** — Paste any text (notes, slides, articles) and Gemini 2.5 Flash generates flashcards from it. Choose how many cards to generate (5, 8, 12, or 15), preview them, then add to your deck.
- **Manual Card Creation** — Add individual cards with a front (question) and back (answer).
- **Full CRUD** — Create, read, update, and delete both decks and cards. Inline editing for cards.
- **Study Mode** — Flip-card interface with progress tracking. Cards are shuffled (Fisher-Yates). Mark each card as "Got it" or "Not yet". End-of-session summary shows known vs. to-review count. Keyboard shortcuts: `Space` to flip, `→` got it, `←` not yet.
- **Persistent Storage** — All data stored in Supabase (PostgreSQL). Progress (`known` status) is saved per card automatically.

## LLMs / Tools Used

- **Antigravity (by Google DeepMind)** — Primary development assistant for writing components, debugging and iterating on the UI design.
- **Google Gemini 2.5 Flash** — Integrated directly into the app for AI flashcard generation from user-pasted text.

## A Hallucination I Encountered

**Problem: Gemini wrapping JSON output in markdown code fences**

When prompting Gemini to return flashcards as a JSON array, the model frequently wrapped the response in ` ```json ... ``` ` markdown fences — even when the prompt explicitly said "no markdown, no backticks." This caused `JSON.parse()` to fail silently, and the first few times it happened the error was cryptic ("Unexpected token" with no indication the issue was extra characters around the JSON).

**How I solved it:**  
I asked antigravity to build a robust parsing function (`parseCardsJSON` in `src/lib/gemini.js`) that:
1. Strips markdown code fences (`\`\`\`json` / `\`\`\``) before parsing
2. Falls back to regex-extracting the first `[...]` block if direct parse fails (handles leading/trailing prose)
3. Only then throws a user-friendly error

This three-step approach handles the most common Gemini output hallucinations and hasn't failed since.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5 |
| Styling | Tailwind CSS 4, custom CSS variables, DM Mono + Playfair Display fonts |
| Database | Supabase (PostgreSQL) with Row Level Security |
| AI | Google Gemini 2.5 Flash API |
| Icons | Lucide React |

## Prerequisites

> **Important:** This app requires a **Supabase** account with valid API keys to function. Without a configured Supabase project, the app will not load any data. A **Gemini API key** is optional — only needed for the AI card generation feature.

## Setup

### 1. Clone & install

```bash
git clone <repository-url>
cd Assessment-Flash-Cards
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open the **SQL Editor** in your Supabase dashboard.
3. Paste the contents of `schema.sql` and run it. This creates the `decks` and `cards` tables with RLS policies.

### 3. (Optional) Get a Gemini API key

AI generation requires a Google Gemini API key. Get one free at [aistudio.google.com](https://aistudio.google.com/apikey). The app works fully without it — you just won't be able to use the "Generate AI" feature.

### 4. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```

### 5. Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
src/
├── App.jsx                  # Root component, view routing
├── main.jsx                 # Entry point
├── index.css                # Global styles + Tailwind + CSS variables
├── components/
│   └── GenerateModal.jsx    # AI generation modal (text input → preview → confirm)
├── lib/
│   ├── supabase.js          # Supabase client
│   └── gemini.js            # Gemini API integration + JSON parser
└── pages/
    ├── Home.jsx             # Deck listing + creation
    ├── DeckView.jsx         # Cards list, add/edit/delete, AI generate
    └── StudyMode.jsx        # Flip-card study with progress tracking
```
