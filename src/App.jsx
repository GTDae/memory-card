import { useEffect, useState } from "react";
import CardGrid from "./components/CardGrid.jsx";
import Scoreboard from "./components/Scoreboard.jsx";
import { loadBest, saveBest } from "./lib/bestScore.js";
import { fetchDogCards } from "./lib/dogs.js";
import { shuffle } from "./lib/shuffle.js";
import "./styles/App.css";

const CARD_COUNT = 12;

export default function App() {
  // "loading", "ready" or "error".
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [cards, setCards] = useState([]);
  // The ids picked so far this round. The score is its length, so the score
  // is not kept in state as well.
  const [pickedIds, setPickedIds] = useState([]);
  // A function here runs once, on the first render only.
  const [best, setBest] = useState(loadBest);
  const [message, setMessage] = useState("Pick each dog once. Never pick the same dog twice.");
  // Bumping this number asks for a new set of dogs.
  const [round, setRound] = useState(1);

  const score = pickedIds.length;
  const hasWon = status === "ready" && score === cards.length;

  // Fetching is a side effect, so it lives in an Effect. It runs when the
  // component mounts and again whenever round changes.
  useEffect(() => {
    const controller = new AbortController();

    fetchDogCards(CARD_COUNT, { signal: controller.signal })
      .then((newCards) => {
        // An answer that lands after the clean-up belongs to an old request.
        if (controller.signal.aborted) return;
        // Shuffled as they arrive, so the first board is in random order.
        setCards(shuffle(newCards));
        setPickedIds([]);
        setStatus("ready");
      })
      .catch((error) => {
        // An aborted request is this Effect's own clean-up, not a failure.
        if (error.name === "AbortError") return;
        setErrorMessage(error.message);
        setStatus("error");
      });

    // The clean-up cancels a request that is no longer wanted. StrictMode
    // mounts twice in development, and this is what stops two answers
    // racing each other.
    return () => controller.abort();
  }, [round]);

  const newDogs = () => {
    setStatus("loading");
    setMessage("Pick each dog once. Never pick the same dog twice.");
    setRound(round + 1);
  };

  const handlePick = (id) => {
    const card = cards.find((item) => item.id === id);

    if (pickedIds.includes(id)) {
      setMessage(`You had already picked the ${card.name}. Score back to 0.`);
      setPickedIds([]);
    } else {
      const nextPicked = [...pickedIds, id];
      setPickedIds(nextPicked);
      if (nextPicked.length > best) {
        setBest(nextPicked.length);
        saveBest(nextPicked.length);
      }
      setMessage(
        nextPicked.length === cards.length
          ? `You remembered all ${cards.length} dogs. Well done!`
          : `${card.name}. Good, that is a new one.`,
      );
    }

    setCards(shuffle(cards));
  };

  return (
    <>
      <header className="top">
        <h1>Dog Memory</h1>
        <Scoreboard score={score} best={best} total={cards.length} />
      </header>

      <main>
        {/* Screen readers hear this line each time it changes. */}
        <p className="message" role="status">
          {status === "loading" ? "Fetching dogs..." : status === "error" ? "" : message}
        </p>

        {status === "error" && (
          <div className="problem" role="alert">
            <p>The dogs could not be fetched. {errorMessage}</p>
            <button type="button" onClick={newDogs}>
              Try again
            </button>
          </div>
        )}

        {status === "ready" && (
          <>
            <CardGrid cards={cards} onPick={handlePick} disabled={hasWon} />
            <div className="actions">
              <button type="button" onClick={newDogs}>
                {hasWon ? "Play again with new dogs" : "New dogs"}
              </button>
            </div>
          </>
        )}
      </main>

      <footer className="credit">
        <p>
          Built by GTDae for <a href="https://www.theodinproject.com/">The Odin Project</a>.
          Pictures from the <a href="https://dog.ceo/dog-api/">Dog API</a>.
        </p>
      </footer>
    </>
  );
}
