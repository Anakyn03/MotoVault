import { useMemo, useState } from 'react';
import { summary } from '../../../js/lib/index.js';
import { useApp } from '../../context/AppContext.jsx';
import { formatINR, formatDate } from '../../utils/display.js';
import { legendBottomOptions } from '../../utils/charts.js';
import ChartCanvas from '../../components/ChartCanvas.jsx';

const CATEGORIES = ['Fuel', 'Service', 'Insurance', 'Accessories', 'Repairs', 'Trips'];
const COLORS = {
  Fuel: '#FF6A00',
  Service: '#00E5FF',
  Insurance: '#3ECF8E',
  Accessories: '#FFC53D',
  Repairs: '#FF5A5A',
  Trips: '#ADB0B8',
  General: '#7E818A',
};

export default function GarageExpenses() {
  const { garage, toast } = useApp();
  const { snapshot, addExpense } = garage;
  const [bikeId, setBikeId] = useState('');
  const [category, setCategory] = useState('Fuel');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const stats = useMemo(() => summary(snapshot), [snapshot]);
  const expenses = useMemo(
    () => [...snapshot.expenses].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [snapshot.expenses]
  );

  const thisMonth = useMemo(() => {
    const now = new Date();
    return snapshot.expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, e) => sum + (e.amountINR || 0), 0);
  }, [snapshot.expenses]);

  const costPerKm = stats.totalKm > 0 ? stats.totalSpent / stats.totalKm : 0;

  const pieData = useMemo(() => {
    if (!expenses.length) return null;
    const byCategory = new Map();
    expenses.forEach((e) => {
      const key = e.category || 'General';
      byCategory.set(key, (byCategory.get(key) || 0) + (e.amountINR || 0));
    });
    const labels = [...byCategory.keys()];
    return {
      labels,
      datasets: [
        {
          data: labels.map((label) => byCategory.get(label)),
          backgroundColor: labels.map((label) => COLORS[label] || '#ADB0B8'),
          borderWidth: 0,
        },
      ],
    };
  }, [expenses]);

  const submit = (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) {
      toast('Enter an amount greater than 0');
      return;
    }
    const id = bikeId === '' ? null : Number(bikeId);
    if (addExpense(id, category, value, note)) {
      toast('Expense added');
      setAmount('');
      setNote('');
    }
  };

  return (
    <>
      <div className="stat-cards">
        <div className="card stat-card">
          <div className="stat-card-label">This month</div>
          <div className="mono stat-card-value">{formatINR(thisMonth)}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Total spent</div>
          <div className="mono stat-card-value">{formatINR(stats.totalSpent)}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Cost / km</div>
          <div className="mono stat-card-value">{stats.totalKm > 0 ? formatINR(costPerKm) : '—'}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Expenses logged</div>
          <div className="mono stat-card-value">{stats.expenseCount}</div>
        </div>
      </div>

      <form className="card inline-form inline-form-card" onSubmit={submit}>
        <label className="field">
          Bike
          <select className="input" value={bikeId} onChange={(e) => setBikeId(e.target.value)}>
            <option value="">General (no bike)</option>
            {snapshot.bikes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nick}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Category
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Amount (₹)
          <input
            className="input"
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1200"
          />
        </label>
        <label className="field grow">
          Note
          <input
            className="input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Chain lube"
          />
        </label>
        <button type="submit" className="btn-accent btn-sm">
          Add Expense
        </button>
      </form>

      <div className="split-2">
        <div className="card panel-card">
          <h4>By category</h4>
          {pieData ? (
            <div className="chart-box">
              <ChartCanvas type="pie" data={pieData} options={legendBottomOptions} ariaLabel="Pie chart of expenses by category" />
            </div>
          ) : (
            <p className="note">No expenses yet.</p>
          )}
        </div>
        <div className="card panel-card">
          <h4>Recent expenses</h4>
          {expenses.length === 0 ? (
            <p className="note">Add an expense with the form above.</p>
          ) : (
            <div className="table-scroll">
              <table className="data-table data-table-compact">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Bike</th>
                    <th>Category</th>
                    <th>Note</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((exp) => (
                    <tr key={exp.id}>
                      <td>{formatDate(exp.date)}</td>
                      <td>{exp.nick || '—'}</td>
                      <td>{exp.category}</td>
                      <td>{exp.note || '—'}</td>
                      <td className="num">{formatINR(exp.amountINR)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
