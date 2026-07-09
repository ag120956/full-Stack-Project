import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client';
import MacroRing from '../components/MacroRing.jsx';
import FoodLogForm from '../components/FoodLogForm.jsx';
import FoodLogList from '../components/FoodLogList.jsx';
import GoalsModal from '../components/GoalsModal.jsx';

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

function formatLabel(dateStr) {
  const today = toDateStr(new Date());
  if (dateStr === today) return 'Today';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const [date, setDate] = useState(toDateStr(new Date()));
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [goals, setGoals] = useState(null);
  const [showGoals, setShowGoals] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [logsData, summaryData, goalsData] = await Promise.all([
        api.getLogs(token, date),
        api.getSummary(token, date),
        api.getGoals(token),
      ]);
      setLogs(logsData.logs);
      setSummary(summaryData);
      setGoals(goalsData.goals);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, date]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddLog(entry) {
    await api.addLog(token, { ...entry, logDate: date });
    await loadData();
  }

  async function handleDeleteLog(id) {
    await api.deleteLog(token, id);
    await loadData();
  }

  async function handleSaveGoals(payload) {
    await api.updateGoals(token, payload);
    await loadData();
  }

  function shiftDate(deltaDays) {
    const d = new Date(date + 'T00:00:00');
    d.setDate(d.getDate() + deltaDays);
    setDate(toDateStr(d));
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">🌿 Nourish</div>
        <div className="user-chip">
          <div className="avatar">
            {user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initials}
          </div>
          <span>{user?.name}</span>
          <button className="link-btn" onClick={logout}>
            Log out
          </button>
        </div>
      </div>

      <div className="dashboard">
        <div className="dash-header">
          <div>
            <h1>Today's plate</h1>
            <button className="text-link" onClick={() => setShowGoals(true)}>
              Edit goals
            </button>
          </div>
          <div className="date-nav">
            <button onClick={() => shiftDate(-1)} aria-label="Previous day">
              ‹
            </button>
            <span className="date-label">{formatLabel(date)}</span>
            <button onClick={() => shiftDate(1)} aria-label="Next day">
              ›
            </button>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        {loading || !summary || !goals ? (
          <div className="loading-screen" style={{ minHeight: 200 }}>
            Loading…
          </div>
        ) : (
          <div className="grid">
            <div className="card">
              <h2>Summary</h2>
              <MacroRing totals={summary.totals} goals={summary.goals} />
            </div>

            <div className="card">
              <h2>Log a meal</h2>
              <FoodLogForm onAdd={handleAddLog} />
              <FoodLogList logs={logs} onDelete={handleDeleteLog} />
            </div>
          </div>
        )}
      </div>

      {showGoals && goals && (
        <GoalsModal goals={goals} onSave={handleSaveGoals} onClose={() => setShowGoals(false)} />
      )}
    </div>
  );
}
