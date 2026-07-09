const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// GET /api/logs?date=YYYY-MM-DD
router.get('/', (req, res) => {
  const date = req.query.date || todayStr();
  const logs = db
    .prepare('SELECT * FROM food_logs WHERE user_id = ? AND log_date = ? ORDER BY created_at ASC')
    .all(req.userId, date);
  res.json({ date, logs });
});

// POST /api/logs
router.post('/', (req, res) => {
  const { logDate, mealType, foodName, calories, protein, carbs, fat } = req.body;

  const date = logDate || todayStr();
  if (!MEAL_TYPES.includes(mealType)) {
    return res.status(400).json({ error: `Meal type must be one of: ${MEAL_TYPES.join(', ')}` });
  }
  if (!foodName || !foodName.trim()) {
    return res.status(400).json({ error: 'Food name is required.' });
  }
  const nums = { calories, protein, carbs, fat };
  for (const [key, val] of Object.entries(nums)) {
    if (val === undefined || val === null || isNaN(Number(val)) || Number(val) < 0) {
      return res.status(400).json({ error: `${key} must be a non-negative number.` });
    }
  }

  const result = db
    .prepare(
      `INSERT INTO food_logs (user_id, log_date, meal_type, food_name, calories, protein, carbs, fat)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.userId, date, mealType, foodName.trim(), Number(calories), Number(protein), Number(carbs), Number(fat));

  const log = db.prepare('SELECT * FROM food_logs WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ log });
});

// DELETE /api/logs/:id
router.delete('/:id', (req, res) => {
  const log = db.prepare('SELECT * FROM food_logs WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!log) return res.status(404).json({ error: 'Log entry not found.' });

  db.prepare('DELETE FROM food_logs WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// GET /api/logs/summary?date=YYYY-MM-DD
router.get('/summary/day', (req, res) => {
  const date = req.query.date || todayStr();
  const goals = db.prepare('SELECT * FROM goals WHERE user_id = ?').get(req.userId) || {
    daily_calories: 2000,
    daily_protein: 120,
    daily_carbs: 250,
    daily_fat: 65,
  };

  const totals = db
    .prepare(
      `SELECT
         COALESCE(SUM(calories), 0) AS calories,
         COALESCE(SUM(protein), 0) AS protein,
         COALESCE(SUM(carbs), 0) AS carbs,
         COALESCE(SUM(fat), 0) AS fat,
         COUNT(*) AS entryCount
       FROM food_logs WHERE user_id = ? AND log_date = ?`
    )
    .get(req.userId, date);

  res.json({
    date,
    totals,
    goals: {
      calories: goals.daily_calories,
      protein: goals.daily_protein,
      carbs: goals.daily_carbs,
      fat: goals.daily_fat,
    },
  });
});

module.exports = router;
