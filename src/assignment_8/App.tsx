
import { useState, useEffect } from "react";
import "./tracker.css";

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: "Income" | "Expense";
  category: string;
  date: string;
}

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem("expenseData");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"Income" | "Expense">("Expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem("expenseData", JSON.stringify(transactions));
  }, [transactions]);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyTransactions = transactions.filter((item) =>
    item.date.startsWith(currentMonth)
  );

  const income = monthlyTransactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = monthlyTransactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expenses;

  const filteredTransactions = transactions.filter(
    (item) => filter === "All" || item.category === filter
  );

  const expenseByCategory = Object.entries(
    transactions
      .filter((item) => item.type === "Expense")
      .reduce((result: Record<string, number>, item) => {
        result[item.category] =
          (result[item.category] || 0) + item.amount;
        return result;
      }, {})
  ).map(([name, value]) => ({ name, value }));

  const colors = [
    "#ef4444",
    "#3b82f6",
    "#f59e0b",
    "#10b981",
    "#8b5cf6",
    "#ec4899",
    "#64748b"
  ];

  const totalCategoryExpense = expenseByCategory.reduce(
    (sum, item) => sum + item.value,
    0
  );

  let pieOffset = 0;

  const pieGradient =
    totalCategoryExpense === 0
      ? "#e5e7eb"
      : `conic-gradient(${expenseByCategory
          .map((item, index) => {
            const start = pieOffset;
            const percentage =
              (item.value / totalCategoryExpense) * 100;
            pieOffset += percentage;

            return `${colors[index % colors.length]} ${start}% ${pieOffset}%`;
          })
          .join(", ")})`;

  const barMaximum = Math.max(income, expenses, 1);

  const dailyData = Object.entries(
    monthlyTransactions
      .filter((item) => item.type === "Expense")
      .reduce((result: Record<string, number>, item) => {
        result[item.date] =
          (result[item.date] || 0) + item.amount;
        return result;
      }, {})
  )
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const lineMaximum = Math.max(
    ...dailyData.map((item) => item.amount),
    1
  );

  const linePoints = dailyData
    .map((item, index) => {
      const x =
        dailyData.length === 1
          ? 50
          : (index / (dailyData.length - 1)) * 100;

      const y = 100 - (item.amount / lineMaximum) * 85;

      return `${x},${y}`;
    })
    .join(" ");

  const addTransaction = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim() || Number(amount) <= 0 || !date) {
      alert("Please enter valid transaction details.");
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now(),
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      date
    };

    setTransactions((previous) => [...previous, newTransaction]);

    setTitle("");
    setAmount("");
    setType("Expense");
    setCategory("Food");
    setDate(new Date().toISOString().split("T")[0]);
  };

  const deleteTransaction = (id: number) => {
    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const exportCSV = () => {
    if (transactions.length === 0) {
      alert("No transactions to export.");
      return;
    }

    const headers = ["Title", "Amount", "Type", "Category", "Date"];

    const rows = transactions.map((item) => [
      item.title,
      item.amount,
      item.type,
      item.category,
      item.date
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "expense_report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="expense-header">
        <h1>Expense Tracker</h1>
        <p>Manage your income and expenses easily</p>
        <small>Samadrita 2275</small>
      </header>

      <main className="expense-main">
        <section className="summary">
          <div className="summary-card">
            <h3>Monthly Income</h3>
            <h2 className="green">₹{income.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <h3>Monthly Expenses</h3>
            <h2 className="red">₹{expenses.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <h3>Remaining Balance</h3>
            <h2 className="blue">₹{balance.toFixed(2)}</h2>
          </div>
        </section>

        <section className="form-section">
          <h2>Add Transaction</h2>

          <form onSubmit={addTransaction}>
            <input
              type="text"
              placeholder="Transaction title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0.01"
              step="0.01"
              required
            />

            <select
              value={type}
              onChange={(e) =>
                setType(e.target.value as "Income" | "Expense")
              }
            >
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Food</option>
              <option>Shopping</option>
              <option>Travel</option>
              <option>Education</option>
              <option>Entertainment</option>
              <option>Salary</option>
              <option>Other</option>
            </select>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />

            <button type="submit">Add Transaction</button>
          </form>
        </section>

        <section className="transaction-section">
          <div className="section-heading">
            <h2>Transaction History</h2>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Food">Food</option>
              <option value="Shopping">Shopping</option>
              <option value="Travel">Travel</option>
              <option value="Education">Education</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Salary">Salary</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <p className="empty">No transactions found.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map((item) => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>₹{item.amount.toFixed(2)}</td>
                      <td>{item.type}</td>
                      <td>{item.category}</td>
                      <td>{item.date}</td>
                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => deleteTransaction(item.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <button className="export-btn" onClick={exportCSV}>
            Export CSV
          </button>
        </section>

        <section className="charts">
          <div className="chart-card">
            <h2>Expenses by Category</h2>

            {expenseByCategory.length > 0 ? (
              <>
                <div className="pie-chart" style={{ background: pieGradient }}>
                  <div className="pie-hole">
                    <strong>₹{totalCategoryExpense.toFixed(0)}</strong>
                    <span>Total</span>
                  </div>
                </div>

                <div className="chart-legend">
                  {expenseByCategory.map((item, index) => (
                    <div className="legend-item" key={item.name}>
                      <span
                        className="legend-color"
                        style={{
                          background: colors[index % colors.length]
                        }}
                      />
                      {item.name} – ₹{item.value.toFixed(2)}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="empty">No expense data available.</p>
            )}
          </div>

          <div className="chart-card">
            <h2>Income vs Expense</h2>

            <div className="bar-chart">
              <div className="bar-item">
                <span>Income</span>
                <div className="bar-track">
                  <div
                    className="bar-fill income-bar"
                    style={{ width: `${(income / barMaximum) * 100}%` }}
                  />
                </div>
                <strong>₹{income.toFixed(2)}</strong>
              </div>

              <div className="bar-item">
                <span>Expense</span>
                <div className="bar-track">
                  <div
                    className="bar-fill expense-bar"
                    style={{ width: `${(expenses / barMaximum) * 100}%` }}
                  />
                </div>
                <strong>₹{expenses.toFixed(2)}</strong>
              </div>
            </div>
          </div>

          <div className="chart-card full-chart">
            <h2>Daily Expense Trend (Current Month)</h2>

            {dailyData.length > 0 ? (
              <>
                <svg
                  className="line-chart"
                  viewBox="0 0 100 110"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Daily expense trend"
                >
                  {[15, 35, 55, 75, 95].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="100"
                      y2={y}
                      stroke="#e5e7eb"
                      strokeWidth="0.5"
                    />
                  ))}

                  {dailyData.length > 1 && (
                    <polyline
                      points={linePoints}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}

                  {dailyData.map((item, index) => {
                    const x =
                      dailyData.length === 1
                        ? 50
                        : (index / (dailyData.length - 1)) * 100;
                    const y = 100 - (item.amount / lineMaximum) * 85;

                    return (
                      <circle
                        key={item.date}
                        cx={x}
                        cy={y}
                        r="1.5"
                        fill="#ef4444"
                      />
                    );
                  })}
                </svg>

                <div className="trend-labels">
                  {dailyData.map((item) => (
                    <span key={item.date}>
                      {item.date.slice(8)}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p className="empty">
                No daily expense data available for this month.
              </p>
            )}
          </div>
        </section>
      </main>

      <footer className="expense-footer">
        <p>Expense Tracker | React Assignment 8</p>
        <p>Samadrita 2275</p>
      </footer>
    </div>
  );
}

export default App;
