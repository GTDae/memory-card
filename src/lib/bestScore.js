// The best score is kept in the browser so it survives a refresh.
// Storage can be switched off or full, so every use is wrapped.
const KEY = "dog-memory-best";

export function loadBest() {
  try {
    const value = Number(localStorage.getItem(KEY));
    return Number.isInteger(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveBest(value) {
  try {
    localStorage.setItem(KEY, String(value));
  } catch {
    // The game works without it.
  }
}
