import { useEffect, useMemo, useState } from 'react';

const defaultCategories = [
  'Food',
  'Electricity',
  'House Rent',
  'Clothing',
  'Inflation Cost',
  'Economic Crisis',
];

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

export default function App() {
  const [salaryMonthly, setSalaryMonthly] = useState(() => Number(localStorage.getItem('salaryMonthly')) || 0);
  const [salaryYearly, setSalaryYearly] = useState(() => Number(localStorage.getItem('salaryYearly')) || 0);
  const [categories, setCategories] = useState(() => {
    const stored = localStorage.getItem('categories');
    return stored ? JSON.parse(stored) : defaultCategories;
  });
  const [categoryInput, setCategoryInput] = useState('');
  const [expenseCategory, setExpenseCategory] = useState(defaultCategories[0]);
  const [expenseDescription, setExpenseDescription] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenses, setExpenses] = useState(() => {
    const stored = localStorage.getItem('expenses');
    return stored ? JSON.parse(stored) : [];
  });
  const [commentInput, setCommentInput] = useState('');
  const [comments, setComments] = useState(() => {
    const stored = localStorage.getItem('comments');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem('salaryMonthly', String(salaryMonthly));
  }, [salaryMonthly]);

  useEffect(() => {
    localStorage.setItem('salaryYearly', String(salaryYearly));
  }, [salaryYearly]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    if (salaryMonthly && !salaryYearly) {
      setSalaryYearly(salaryMonthly * 12);
    }
  }, []);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
    [expenses]
  );

  const remainingMonthly = salaryMonthly - totalSpent;
  const yearlyBalance = salaryYearly - totalSpent * 12;

  const categoryTotals = useMemo(() => {
    return categories.map((category) => {
      const total = expenses
        .filter((expense) => expense.category === category)
        .reduce((sum, item) => sum + Number(item.amount), 0);
      return { category, total };
    });
  }, [categories, expenses]);

  const topCategory = categoryTotals.reduce((best, category) => {
    if (!best || category.total > best.total) return category;
    return best;
  }, null);

  const addCategory = () => {
    const trimmed = categoryInput.trim();
    if (!trimmed) return;
    if (categories.includes(trimmed)) {
      setCategoryInput('');
      return;
    }
    setCategories([trimmed, ...categories]);
    setExpenseCategory(trimmed);
    setCategoryInput('');
  };

  const addExpense = () => {
    if (!expenseDescription.trim() || !expenseAmount || Number(expenseAmount) <= 0) return;
    setExpenses([
      {
        id: Date.now(),
        category: expenseCategory,
        description: expenseDescription.trim(),
        amount: Number(expenseAmount),
        date: new Date().toLocaleDateString(),
      },
      ...expenses,
    ]);
    setExpenseDescription('');
    setExpenseAmount('');
  };

  const addComment = () => {
    const trimmed = commentInput.trim();
    if (!trimmed) return;
    setComments([
      {
        id: Date.now(),
        text: trimmed,
      },
      ...comments,
    ]);
    setCommentInput('');
  };

  return (
    <div className="page-shell">
      <header className="hero-card">
        <div>
          <span className="eyebrow">MoneyFlow Tracker</span>
          <h1>Beautiful expense tracking for your monthly life.</h1>
          <p>
            Track spending with elegant category summaries, salary insights and
            smart expense planning. Add categories like Inflation Cost and
            Economic Crisis, then watch where your money is flowing.
          </p>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <strong>{formatCurrency(totalSpent)}</strong>
            <span>Spent this month</span>
          </div>
          <div className="hero-stat">
            <strong>{formatCurrency(Math.max(remainingMonthly, 0))}</strong>
            <span>Remaining this month</span>
          </div>
          <div className="hero-stat">
            <strong>{formatCurrency(Math.max(yearlyBalance, 0))}</strong>
            <span>Estimated yearly balance</span>
          </div>
        </div>
      </header>

      <main className="layout-grid">
        <section className="panel accent-panel">
          <h2>Salary & Targets</h2>
          <p>Enter your monthly salary and see how much you earn per year.</p>
          <div className="form-grid">
            <label>
              Monthly salary
              <input
                type="number"
                value={salaryMonthly}
                min="0"
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setSalaryMonthly(value);
                  setSalaryYearly(value * 12);
                }}
                placeholder="5000"
              />
            </label>
            <label>
              Yearly salary
              <input
                type="number"
                value={salaryYearly}
                min="0"
                onChange={(event) => setSalaryYearly(Number(event.target.value))}
                placeholder="60000"
              />
            </label>
          </div>
          <div className="summary-card">
            <strong>{formatCurrency(totalSpent)}</strong>
            <span>Total monthly expenses</span>
          </div>
          <div className="summary-card">
            <strong>{topCategory ? topCategory.category : 'Add expenses'}</strong>
            <span>Highest spending area</span>
          </div>
        </section>

        <section className="panel">
          <div className="section-header">
            <div>
              <h2>Build categories</h2>
              <p>Add categories that fit your budget and lifestyle.</p>
            </div>
            <button onClick={addCategory}>Add Category</button>
          </div>

          <div className="form-grid">
            <label className="full-width">
              New category
              <input
                type="text"
                value={categoryInput}
                onChange={(event) => setCategoryInput(event.target.value)}
                placeholder="Travel, Savings, Coffee..."
              />
            </label>
          </div>

          <div className="category-wrap">
            {categories.map((category) => (
              <span key={category} className="chip">
                {category}
              </span>
            ))}
          </div>

          <div className="section-header" style={{ marginTop: '2rem' }}>
            <div>
              <h2>Log an expense</h2>
              <p>Track each cost and see it reflected instantly.</p>
            </div>
            <button onClick={addExpense}>Add Expense</button>
          </div>

          <div className="form-grid">
            <label>
              Category
              <select
                value={expenseCategory}
                onChange={(event) => setExpenseCategory(event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Description
              <input
                type="text"
                value={expenseDescription}
                onChange={(event) => setExpenseDescription(event.target.value)}
                placeholder="Groceries, rent, utilities..."
              />
            </label>
            <label>
              Amount
              <input
                type="number"
                value={expenseAmount}
                min="0"
                onChange={(event) => setExpenseAmount(event.target.value)}
                placeholder="120"
              />
            </label>
          </div>
        </section>

        <section className="panel">
          <h2>Expense breakdown</h2>
          <p>See how each category contributes to your monthly spend.</p>
          <div className="category-breakdown">
            {categoryTotals.map((item) => (
              <div key={item.category} className="breakdown-item">
                <div>
                  <strong>{item.category}</strong>
                  <span>{formatCurrency(item.total)}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min((item.total / (totalSpent || 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="expense-list">
            {expenses.length === 0 ? (
              <p className="muted">Add your first expense to begin tracking.</p>
            ) : (
              expenses.map((expense) => (
                <article key={expense.id} className="expense-card">
                  <div>
                    <strong>{expense.description}</strong>
                    <span>{expense.category}</span>
                  </div>
                  <div>
                    <strong>{formatCurrency(expense.amount)}</strong>
                    <span>{expense.date}</span>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <section className="panel accent-panel comments-panel">
          <h2>What users say</h2>
          <p>Share feedback and let others know how attractive and helpful the app feels.</p>

          <div className="comment-input">
            <textarea
              rows="3"
              value={commentInput}
              onChange={(event) => setCommentInput(event.target.value)}
              placeholder="This app helped me understand my spending..."
            />
            <button onClick={addComment}>Post Comment</button>
          </div>

          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="muted">No comments yet. Be the first to praise the design!</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="comment-card">
                  <p>{comment.text}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
