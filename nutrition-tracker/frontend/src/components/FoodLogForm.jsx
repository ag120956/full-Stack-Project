import { useState } from 'react';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const emptyForm = {
  mealType: 'breakfast',
  foodName: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
};

export default function FoodLogForm({ onAdd }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.foodName.trim()) {
      setError('Enter a food name.');
      return;
    }
    const numericFields = ['calories', 'protein', 'carbs', 'fat'];
    for (const field of numericFields) {
      if (form[field] === '' || isNaN(Number(form[field])) || Number(form[field]) < 0) {
        setError('Calories, protein, carbs, and fat must be non-negative numbers.');
        return;
      }
    }

    setSubmitting(true);
    try {
      await onAdd({
        mealType: form.mealType,
        foodName: form.foodName.trim(),
        calories: Number(form.calories),
        protein: Number(form.protein),
        carbs: Number(form.carbs),
        fat: Number(form.fat),
      });
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="log-form" onSubmit={handleSubmit}>
      <div className="field">
        <label>Food</label>
        <input
          placeholder="Grilled chicken salad"
          value={form.foodName}
          onChange={(e) => update('foodName', e.target.value)}
        />
      </div>
      <div className="field">
        <label>Meal</label>
        <select value={form.mealType} onChange={(e) => update('mealType', e.target.value)}>
          {MEAL_TYPES.map((m) => (
            <option key={m} value={m}>
              {m[0].toUpperCase() + m.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Kcal</label>
        <input type="number" min="0" value={form.calories} onChange={(e) => update('calories', e.target.value)} />
      </div>
      <div className="field">
        <label>Protein (g)</label>
        <input type="number" min="0" value={form.protein} onChange={(e) => update('protein', e.target.value)} />
      </div>
      <div className="field">
        <label>Carbs (g)</label>
        <input type="number" min="0" value={form.carbs} onChange={(e) => update('carbs', e.target.value)} />
      </div>
      <div className="field">
        <label>Fat (g)</label>
        <input type="number" min="0" value={form.fat} onChange={(e) => update('fat', e.target.value)} />
      </div>
      <button className="btn-add" type="submit" disabled={submitting}>
        {submitting ? 'Adding…' : 'Add'}
      </button>
      {error && <div className="form-error" style={{ gridColumn: '1 / -1' }}>{error}</div>}
    </form>
  );
}
