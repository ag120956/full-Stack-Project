const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function FoodLogList({ logs, onDelete }) {
  if (!logs.length) {
    return (
      <div className="empty-state">
        <span className="icon">🍽️</span>
        Nothing logged yet today. Add your first meal above.
      </div>
    );
  }

  const grouped = MEAL_ORDER.map((meal) => ({
    meal,
    entries: logs.filter((l) => l.meal_type === meal),
  })).filter((g) => g.entries.length > 0);

  return (
    <div>
      {grouped.map(({ meal, entries }) => (
        <div className="meal-group" key={meal}>
          <h3 className="meal-title">{meal}</h3>
          {entries.map((entry) => (
            <div className="entry-row" key={entry.id}>
              <div className="entry-main">
                <div>
                  <div className="food-name">{entry.food_name}</div>
                  <div className="macros">
                    P {Math.round(entry.protein)}g · C {Math.round(entry.carbs)}g · F {Math.round(entry.fat)}g
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span className="kcal-badge">{Math.round(entry.calories)} kcal</span>
                <button className="remove-btn" onClick={() => onDelete(entry.id)} aria-label={`Remove ${entry.food_name}`}>
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
