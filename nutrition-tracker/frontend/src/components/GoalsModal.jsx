import { useState } from 'react';

export default function GoalsModal({ goals, onSave, onClose }) {
  const [form, setForm] = useState({
    dailyCalories: goals.daily_calories,
    dailyProtein: goals.daily_protein,
    dailyCarbs: goals.daily_carbs,
    dailyFat: goals.daily_fat,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    for (const val of Object.values(form)) {
      if (val === '' || isNaN(Number(val)) || Number(val) < 0) {
        setError('All goals must be non-negative numbers.');
        return;
      }
    }
    setSaving(true);
    try {
      await onSave({
        dailyCalories: Number(form.dailyCalories),
        dailyProtein: Number(form.dailyProtein),
        dailyCarbs: Number(form.dailyCarbs),
        dailyFat: Number(form.dailyFat),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2>Daily goals</h2>
        {error && <div className="form-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Calories (kcal)</label>
            <input
              type="number"
              min="0"
              value={form.dailyCalories}
              onChange={(e) => update('dailyCalories', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Protein (g)</label>
            <input
              type="number"
              min="0"
              value={form.dailyProtein}
              onChange={(e) => update('dailyProtein', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Carbs (g)</label>
            <input
              type="number"
              min="0"
              value={form.dailyCarbs}
              onChange={(e) => update('dailyCarbs', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Fat (g)</label>
            <input type="number" min="0" value={form.dailyFat} onChange={(e) => update('dailyFat', e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save goals'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
