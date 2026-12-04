import { breedFromUrl, cardsFromUrls, fetchDogCards } from "./dogs.js";
import { loadBest, saveBest } from "./bestScore.js";
import { shuffle } from "./shuffle.js";

const url = (breed, file = "a.jpg") => `https://images.dog.ceo/breeds/${breed}/${file}`;

describe("shuffle", () => {
  it("keeps every item and leaves the original alone", () => {
    const original = [1, 2, 3, 4, 5, 6];
    const copy = [...original];
    const result = shuffle(original);
    expect(original).toEqual(copy);
    expect(result).not.toBe(original);
    expect([...result].sort()).toEqual(copy);
  });

  it("gives the same order for the same random numbers", () => {
    // random always 0 swaps each item with the first: a known result.
    expect(shuffle(["a", "b", "c", "d"], () => 0)).toEqual(["b", "c", "d", "a"]);
    // random just under 1 swaps each item with itself: no change.
    expect(shuffle(["a", "b", "c", "d"], () => 0.999)).toEqual(["a", "b", "c", "d"]);
  });

  it("reaches every order of three items", () => {
    const seen = new Set();
    for (let i = 0; i < 300; i += 1) seen.add(shuffle([1, 2, 3]).join(""));
    expect(seen.size).toBe(6);
  });

  it("copes with empty and single item lists", () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle(["only"])).toEqual(["only"]);
  });
});

describe("dogs", () => {
  it("reads the breed from the picture's address", () => {
    expect(breedFromUrl(url("beagle"))).toBe("Beagle");
    expect(breedFromUrl(url("spaniel-cocker"))).toBe("Cocker Spaniel");
    expect(breedFromUrl("https://example.com/x.jpg")).toBe("Dog");
  });

  it("keeps one card per breed, up to the count asked for", () => {
    const cards = cardsFromUrls([url("beagle"), url("beagle", "b.jpg"), url("pug"), url("boxer")], 2);
    expect(cards.map((card) => card.name)).toEqual(["Beagle", "Pug"]);
    expect(cards[0]).toEqual({ id: url("beagle"), name: "Beagle", image: url("beagle") });
  });

  describe("fetchDogCards", () => {
    const answer = (body, ok = true, status = 200) =>
      vi.stubGlobal("fetch", vi.fn(async () => ({ ok, status, json: async () => body })));
    afterEach(() => vi.unstubAllGlobals());

    it("returns the cards", async () => {
      answer({ status: "success", message: [url("beagle"), url("pug"), url("boxer")] });
      const cards = await fetchDogCards(2);
      expect(cards).toHaveLength(2);
      expect(fetch.mock.calls[0][0]).toBe("https://dog.ceo/api/breeds/image/random/50");
    });

    it("throws on an error status", async () => {
      answer({}, false, 503);
      await expect(fetchDogCards(2)).rejects.toThrow("(503)");
    });

    it("throws on an unexpected answer", async () => {
      answer({ status: "error", message: "nope" });
      await expect(fetchDogCards(2)).rejects.toThrow("unexpected");
    });

    it("throws when there are too few different breeds", async () => {
      answer({ status: "success", message: [url("beagle"), url("beagle", "b.jpg")] });
      await expect(fetchDogCards(2)).rejects.toThrow("enough different dogs");
    });
  });
});

describe("bestScore", () => {
  beforeEach(() => localStorage.clear());

  it("saves and loads", () => {
    expect(loadBest()).toBe(0);
    saveBest(7);
    expect(loadBest()).toBe(7);
  });

  it("ignores rubbish in storage", () => {
    localStorage.setItem("dog-memory-best", "lots");
    expect(loadBest()).toBe(0);
    localStorage.setItem("dog-memory-best", "-3");
    expect(loadBest()).toBe(0);
  });

  it("carries on when storage throws", () => {
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    expect(loadBest()).toBe(0);
    expect(() => saveBest(3)).not.toThrow();
    get.mockRestore();
    set.mockRestore();
  });
});
