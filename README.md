# Boston English Center — Restaurant Complaints (Interactive Lesson Reader)

A responsive, 100% client-side digital English lesson reader built with **Next.js (App Router)**, **pure JavaScript (`.js`/`.jsx`)**, **Tailwind CSS**, **Framer Motion**, and **Lucide Icons**.

**Lesson:** A2 Advanced — Unit 4: *"Common Complaints"* — Lesson 2: **Restaurant Complaints** (17 interactive slides)

## Features

- **17 Interactive Slides** covering warm-up matching, discussion questions, dialogues with role-play masking, vocabulary study cards & flip flashcards, mixed comprehension quiz (MCQ, fill-in-the-blank, true/false), definition matching, listening audio quiz with Web Speech playback, apology language guide, sentence unjumble, category sorting, polite-phrase scenario matching, complaint email writing studio (40–60 word live counter), and wrap-up reflection.
- **Hidden-Until-Checked Answers**: Every quiz, matching, unjumble, sorting, and scenario activity keeps answers hidden until you click **Check Answers** or **Show Answers**.
- **Built-In Progress Persistence**: Current slide, activity selections, scores, learned vocabulary, discussion notes, writing draft, and reflection are persisted automatically in `localStorage`.
- **Keyboard & Accessible Navigation**: Use `ArrowLeft` / `ArrowRight` to navigate slides (automatically paused while typing in inputs/textareas), plus a slide-over index drawer and quick-jump footer dots.
- **Responsive Design**: Crafted for Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`) with zero horizontal overflow.
- **Zero Backend / Zero Env Vars**: Ready for immediate static/serverless deployment on Vercel.

## Project Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx
├── components/
│   ├── activities/
│   │   ├── ActivityActionBar.jsx
│   │   ├── DefinitionMatchSlide.jsx
│   │   ├── DialogueSlide.jsx
│   │   ├── GroupSortActivity.jsx
│   │   ├── LanguageGuideSlide.jsx
│   │   ├── ListeningQuizSlide.jsx
│   │   ├── MatchingPairsActivity.jsx
│   │   ├── MixedQuizSlide.jsx
│   │   ├── ScenarioMatchActivity.jsx
│   │   ├── UnjumbleActivity.jsx
│   │   ├── VocabularySlide.jsx
│   │   └── WritingActivity.jsx
│   ├── layout/
│   │   ├── ReaderFooter.jsx
│   │   ├── ReaderHeader.jsx
│   │   └── SlideNavigationDrawer.jsx
│   └── slides/
│       └── SlideRenderer.jsx
├── data/
│   └── lessonData.js
├── hooks/
│   └── useLessonProgress.js
└── lib/
    ├── shuffle.js
    └── speech.js
```

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts

- `npm run dev` — Start development server
- `npm run lint` — Run ESLint checks
- `npm run build` — Build production bundle
- `npm start` — Run production server locally

## Deploy to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the default Next.js build settings (no environment variables required).
4. Click **Deploy** to get your live demo URL.

## Notes on Source Content

- Obvious source typos from the original Canva deck were cleaned up (e.g., `A2 Advanced`, `practise reading`, and Slide 17's reflection prompt grammar).
- External Wordwall/YouTube references from the deck are displayed as clean reference notes alongside native client-side interactive replacements so every activity works offline without broken embeds.
