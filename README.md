# DeutschWort — German Vocabulary A1–C2

A static, offline-friendly German vocabulary learning SPA built with HTML, CSS and vanilla JavaScript ES modules. No backend, framework, package manager or build step is required.

## Run locally

Because the app uses JavaScript modules, open it through a local static HTTP server (rather than `file://`):

```bash
cd german-vocabulary-a1-c2
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. The site itself does not make network requests. The font stack uses local system fonts, so it works offline.

## Features

- Six CEFR levels (A1–C2), with 24 starter entries per level.
- Vocabulary search and part-of-speech filtering.
- Click/keyboard-operated vocabulary cards that reveal the translation side.
- Generated 10, 20 or 40-question MCQ exams with meaning, reverse translation, article and sentence-completion questions.
- Submission review with correct/incorrect highlighting, score and a 60% practice pass mark.
- Level-based writing prompts, word/sentence counts, heuristic writing checks and optional model answers.
- Exam score history, last selected level and results stored in browser `localStorage`.
- Responsive layout and keyboard-friendly controls.

## Project structure

```text
german-vocabulary-a1-c2/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── data/
    ├── vocabulary.js
    └── written-prompts.js
```

## Add vocabulary

Edit `data/vocabulary.js`. Each level is an array of objects with this schema:

```js
{
  id: "a1-25",              // unique within the level
  word: "Tisch",            // German word without article
  article: "der",           // "der", "die", "das", or "" if not applicable
  plural: "Tische",         // plural form; use "—" or "" if not applicable/unknown
  english: "table",         // English translation
  exampleDe: "Der Tisch ist neu.",
  exampleEn: "The table is new.",
  pos: "noun"               // noun | verb | adjective | adverb
}
```

Keep IDs unique within each level. Nouns should have their article. Verbs should generally be stored as infinitives. The app uses the entry list to generate questions automatically.

## Add written prompts

Edit `data/written-prompts.js`. Each level has an array of:

```js
{
  prompt: "Schreiben Sie 3–5 Sätze über Ihren Alltag.",
  model: "Ich stehe um sieben Uhr auf. ..."
}
```

Add more prompt objects to vary practice. The model answer is revealed only when the learner clicks the model-answer button.

## Progress and privacy

Exam history and the last selected level are saved in `localStorage` on the current browser/device. Clearing browser site data removes that local progress. No account or server is involved.

## Deploy to GitHub Pages

1. Create a GitHub repository and upload the contents of this folder to its root.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for the Pages URL to become available.

## Deploy to Netlify

Drag the project folder into Netlify's manual deploy area, or connect the Git repository. No build command is needed; publish directory is `.`.

## Important limitations

- The vocabulary lists are starter learning material, not an exhaustive CEFR syllabus.
- The written checker uses small rule lists and a dictionary-derived noun heuristic. It cannot reliably assess full German grammar, meaning, style or CEFR level.
- The MCQ generator uses the supplied translations and examples; ambiguous translations can occur. Extend or review the data as you grow the app.
