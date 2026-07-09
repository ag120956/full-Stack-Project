const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/goals
router.get('/', (req, res) => {
  let goals = db.prepare('SELECT * FROM goals WHERE user_id = ?').get(req.userId);
  if (!goals) {
    db.prepare('INSERT INTO goals (user_id) VALUES (?)').run(req.userId);
    goals = db.prepare('SELECT * FROM goals WHERE user_id = ?').get(req.userId);
  }
  res.json({ goals });
});

// PUT /api/goals
router.put('/', (req, res) => {
  const { dailyCalories, dailyProtein, dailyCarbs, dailyFat, dailyWaterMl } = req.body;

  const fields = { dailyCalories, dailyProtein, dailyCarbs, dailyFat, dailyWaterMl };
  for (const [key, val] of Object.entries(fields)) {
    if (val !== undefined && (isNaN(Number(val)) || Number(val) < 0)) {
      return res.status(400).json({ error: `${key} must be a non-negative number.` });
    }
  }

  const current = db.prepare('SELECT * FROM goals WHERE user_id = ?').get(req.userId);
  if (!current) {
    db.prepare('INSERT INTO goals (user_id) VALUES (?)').run(req.userId);
  }

  db.prepare(
    `UPDATE goals SET
       daily_calories = COALESCE(?, daily_calories),
       daily_protein = COALESCE(?, daily_protein),
       daily_carbs = COALESCE(?, daily_carbs),
       daily_fat = COALESCE(?, daily_fat),
       daily_water_ml = COALESCE(?, daily_water_ml)
     WHERE user_id = ?`
  ).run(dailyCalories, dailyProtein, dailyCarbs, dailyFat, dailyWaterMl, req.userId);

  const goals = db.prepare('SELECT * FROM goals WHERE user_id = ?').get(req.userId);
  res.json({ goals });
});

module.exports = router;
