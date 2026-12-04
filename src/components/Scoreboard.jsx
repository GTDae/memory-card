import "../styles/Scoreboard.css";

export default function Scoreboard({ score, best, total }) {
  return (
    <dl className="scoreboard">
      <div>
        <dt>Score</dt>
        <dd data-testid="score">
          {score}
          {total > 0 && <span className="of"> of {total}</span>}
        </dd>
      </div>
      <div>
        <dt>Best score</dt>
        <dd data-testid="best">{best}</dd>
      </div>
    </dl>
  );
}
