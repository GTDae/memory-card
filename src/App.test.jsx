import { StrictMode } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App.jsx";

const BREEDS = ["beagle", "pug", "boxer", "husky", "akita", "corgi", "dingo", "poodle", "whippet", "samoyed", "borzoi", "chow"];
const urls = (breeds, tag = "a") => breeds.map((breed) => `https://images.dog.ceo/breeds/${breed}/${tag}.jpg`);
const success = (message) => ({ ok: true, status: 200, json: async () => ({ status: "success", message }) });

const cardNames = () => within(screen.getByRole("list")).getAllByRole("button").map((b) => b.textContent);
const pick = (name) => userEvent.click(screen.getByRole("button", { name }));
const score = () => screen.getByTestId("score").textContent;
const best = () => screen.getByTestId("best").textContent;

let errors;
beforeEach(() => {
  localStorage.clear();
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn(async () => success(urls(BREEDS))));
});
afterEach(() => {
  expect(errors).not.toHaveBeenCalled();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Dog Memory", () => {
  it("shows a loading line, then twelve cards from the API", async () => {
    render(<App />);
    expect(screen.getByRole("status")).toHaveTextContent("Fetching dogs...");
    await screen.findByRole("list");
    expect(cardNames()).toHaveLength(12);
    expect([...cardNames()].sort()).toEqual(BREEDS.map((b) => b[0].toUpperCase() + b.slice(1)).sort());
    expect(score()).toBe("0 of 12");
    expect(best()).toBe("0");
  });

  it("shuffles when the cards arrive and after every pick", async () => {
    // A random source that always returns 0 gives a known, non identity order.
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<App />);
    await screen.findByRole("list");
    const first = cardNames();
    expect(first[0]).toBe("Pug"); // not the order the API sent
    await pick("Beagle");
    expect(cardNames()).not.toEqual(first);
    expect([...cardNames()].sort()).toEqual([...first].sort());
  });

  it("a new dog scores a point and raises the best score", async () => {
    render(<App />);
    await screen.findByRole("list");
    await pick("Beagle");
    await pick("Pug");
    expect(score()).toBe("2 of 12");
    expect(best()).toBe("2");
    expect(screen.getByRole("status")).toHaveTextContent("Pug. Good, that is a new one.");
  });

  it("the same dog twice resets the score and keeps the best", async () => {
    render(<App />);
    await screen.findByRole("list");
    await pick("Beagle");
    await pick("Pug");
    await pick("Beagle");
    expect(score()).toBe("0 of 12");
    expect(best()).toBe("2");
    expect(screen.getByRole("status")).toHaveTextContent("You had already picked the Beagle. Score back to 0.");
    // After the reset the same dog is new again.
    await pick("Beagle");
    expect(score()).toBe("1 of 12");
    expect(best()).toBe("2");
  });

  it("the best score is remembered across visits", async () => {
    const first = render(<App />);
    await screen.findByRole("list");
    await pick("Beagle");
    await pick("Pug");
    await pick("Boxer");
    first.unmount();

    render(<App />);
    await screen.findByRole("list");
    expect(score()).toBe("0 of 12");
    expect(best()).toBe("3");
  });

  it("picking all twelve wins, locks the board and offers new dogs", async () => {
    render(<App />);
    await screen.findByRole("list");
    for (const name of cardNames()) await pick(name);
    expect(score()).toBe("12 of 12");
    expect(best()).toBe("12");
    expect(screen.getByRole("status")).toHaveTextContent("You remembered all 12 dogs. Well done!");
    for (const card of within(screen.getByRole("list")).getAllByRole("button")) expect(card).toBeDisabled();

    fetch.mockImplementation(async () => success(urls(BREEDS, "b")));
    await userEvent.click(screen.getByRole("button", { name: "Play again with new dogs" }));
    await screen.findByRole("list");
    expect(score()).toBe("0 of 12");
    expect(best()).toBe("12");
    expect(within(screen.getByRole("list")).getAllByRole("button")[0]).toBeEnabled();
    expect(document.querySelector(".card img").src).toMatch(/b\.jpg$/);
  });

  it("New dogs fetches again and starts the score over", async () => {
    render(<App />);
    await screen.findByRole("list");
    await pick("Beagle");
    await userEvent.click(screen.getByRole("button", { name: "New dogs" }));
    await screen.findByRole("list");
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(score()).toBe("0 of 12");
    expect(best()).toBe("1");
  });

  it("says so when the fetch fails, and Try again recovers", async () => {
    fetch.mockImplementationOnce(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("The dogs could not be fetched. The Dog API answered with an error (500).");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByRole("list");
    expect(cardNames()).toHaveLength(12);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says so when the network is down", async () => {
    fetch.mockImplementationOnce(async () => {
      throw new TypeError("Failed to fetch");
    });
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Failed to fetch");
  });

  it("under StrictMode the first request is cancelled and one set of cards is shown", async () => {
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    await screen.findByRole("list");
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(fetch.mock.calls[1][1].signal.aborted).toBe(false);
    expect(cardNames()).toHaveLength(12);
  });
});
