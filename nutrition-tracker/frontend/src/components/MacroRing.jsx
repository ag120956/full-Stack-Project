const RING_COLORS = {
  calories: '#4f7a5b', // sage
  protein: '#6e8fb0', // dusty blue
  carbs: '#c9a227', // muted gold
  fat: '#b58aa5', // dusty mauve
};

const SIZE = 220;
const CENTER = SIZE / 2;
const STROKE = 14;
const GAP = 6;

const RING_ORDER = ['calories', 'protein', 'carbs', 'fat'];

function ringRadius(index) {
  return CENTER - STROKE / 2 - index * (STROKE + GAP);
}

function Ring({ radius, pct, color }) {
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(pct, 1));
  return (
    <>
      <circle
        cx={CENTER}
        cy={CENTER}
        r={radius}
        fill="none"
        stroke="#efeadf"
        strokeWidth={STROKE}
      />
      <circle
        cx={CENTER}
        cy={CENTER}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={STROKE}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${CENTER} ${CENTER})`}
        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
      />
    </>
  );
}

export default function MacroRing({ totals, goals }) {
  const metrics = {
    calories: { actual: totals.calories, goal: goals.calories, unit: '' },
    protein: { actual: totals.protein, goal: goals.protein, unit: 'g' },
    carbs: { actual: totals.carbs, goal: goals.carbs, unit: 'g' },
    fat: { actual: totals.fat, goal: goals.fat, unit: 'g' },
  };

  return (
    <div>
      <div className="plate">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          {RING_ORDER.map((key, i) => {
            const m = metrics[key];
            const pct = m.goal > 0 ? m.actual / m.goal : 0;
            return <Ring key={key} radius={ringRadius(i)} pct={pct} color={RING_COLORS[key]} />;
          })}
          <text x="50%" y="47%" textAnchor="middle" className="plate-center kcal">
            {Math.round(metrics.calories.actual)}
          </text>
          <text x="50%" y="58%" textAnchor="middle" className="plate-center kcal-label">
            OF {Math.round(metrics.calories.goal)} KCAL
          </text>
        </svg>
      </div>

      <div className="macro-legend">
        {RING_ORDER.map((key) => {
          const m = metrics[key];
          const over = m.actual > m.goal;
          return (
            <div className="macro-row" key={key}>
              <span className="macro-dot" style={{ background: RING_COLORS[key] }} />
              <span className="name">{key[0].toUpperCase() + key.slice(1)}</span>
              <span className={`value ${over ? 'over' : ''}`}>
                {Math.round(m.actual)}
                {m.unit} / {Math.round(m.goal)}
                {m.unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
