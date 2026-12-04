import Card from "./Card.jsx";
import "../styles/CardGrid.css";

export default function CardGrid({ cards, onPick, disabled }) {
  return (
    <ul className="card-grid">
      {/* The key is the card's id, not its position. The cards change
          order after every pick and each must stay the same element. */}
      {cards.map((card) => (
        <li key={card.id}>
          <Card card={card} onPick={onPick} disabled={disabled} />
        </li>
      ))}
    </ul>
  );
}
