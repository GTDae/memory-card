// One card. It is a real button, so it works with the keyboard. The caption
// names the breed, so the picture's own alt text is left empty. Otherwise a
// screen reader would say the breed twice.
export default function Card({ card, onPick, disabled }) {
  return (
    <button type="button" className="card" onClick={() => onPick(card.id)} disabled={disabled}>
      <img src={card.image} alt="" width="300" height="300" />
      <span className="card-name">{card.name}</span>
    </button>
  );
}
