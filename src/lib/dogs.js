// Dog pictures from the Dog API, https://dog.ceo/dog-api/. No key needed.
const API = "https://dog.ceo/api/breeds/image/random/";

// The API allows up to 50 pictures per request. Asking for more than the
// game needs leaves room to drop repeats of one breed.
const BATCH = 50;

// The breed is in the picture's address: .../breeds/spaniel-cocker/abc.jpg
// "spaniel-cocker" becomes "Cocker Spaniel".
export function breedFromUrl(url) {
  const match = /\/breeds\/([^/]+)\//.exec(url);
  if (!match) return "Dog";
  return match[1]
    .split("-")
    .reverse()
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// One card per breed, so no two cards look like the same dog.
export function cardsFromUrls(urls, count) {
  const cards = [];
  const seen = new Set();
  for (const url of urls) {
    const breed = breedFromUrl(url);
    if (seen.has(breed)) continue;
    seen.add(breed);
    cards.push({ id: url, name: breed, image: url });
    if (cards.length === count) break;
  }
  return cards;
}

// Fetches count cards. Throws an Error with a readable message if the
// request fails, the answer is not what was expected, or too few breeds
// came back to play with.
export async function fetchDogCards(count, { signal } = {}) {
  const response = await fetch(API + BATCH, { signal });
  if (!response.ok) {
    throw new Error(`The Dog API answered with an error (${response.status}).`);
  }

  const data = await response.json();
  if (data.status !== "success" || !Array.isArray(data.message)) {
    throw new Error("The Dog API sent something unexpected.");
  }

  const cards = cardsFromUrls(data.message, count);
  if (cards.length < count) {
    throw new Error("The Dog API did not send enough different dogs.");
  }
  return cards;
}
