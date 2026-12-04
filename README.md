# Dog Memory

A memory game. Twelve dogs are shown. Pick each one once. After every pick the cards are shuffled. Pick a dog you have already picked and the score goes back to 0.

![The Dog Memory game, a grid of twelve dog photos](docs/screenshot.jpg)

Built for [The Odin Project](https://www.theodinproject.com/lessons/node-path-react-new-memory-card)'s React course.

**Live:** https://gtdae.github.io/memory-card/

## What it does

- Fetches dog pictures from the [Dog API](https://dog.ceo/dog-api/), which needs no key, and keeps one card per breed.
- Shows the current score and the best score. The best score is kept in the browser.
- Shuffles the cards when they arrive and after every pick.
- Says what happened after each pick, in a line screen readers announce.
- Handles a failed fetch with a message and a Try again button.

## How it is built

- `src/lib/` holds the logic with no React in it: `shuffle.js`, `dogs.js` and `bestScore.js`.
- `src/App.jsx` holds the state and fetches in a `useEffect` whose clean-up cancels the request.
- The score is not stored. It is the number of dogs picked so far.
- `src/components/` has `Scoreboard`, `CardGrid` and `Card`. Styles are in `src/styles/`.

## Run it

```
npm install
npm run dev
npm test
```

23 tests with Vitest and React Testing Library. The tests never call the real API.
