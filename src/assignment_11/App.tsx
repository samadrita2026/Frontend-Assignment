
import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import {
  Card,
  CardContent,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip
} from "@mui/material";

import "../App.css";

interface Order {
  id: number;
  customer: string;
  category: string;
  amount: number;
  status: string;
  date: string;
}

const initialOrders: Order[] = [
  {
    id: 1001,
    customer: "Rahul Sharma",
    category: "Electronics",
    amount: 15000,
    status: "Completed",
    date: "2026-12-01"
  },
  {
    id: 1002,
    customer: "Priya Das",
    category: "Fashion",
    amount: 4500,
    status: "Processing",
    date: "2026-12-03"
  },
  {
    id: 1003,
    customer: "Amit Roy",
    category: "Electronics",
    amount: 8000,
    status: "Pending",
    date: "2026-12-05"
  },
  {
    id: 1004,
    customer: "Sneha Sen",
    category: "Books",
    amount: 2000,
    status: "Cancelled",
    date: "2026-12-07"
  },
  {
    id: 1005,
    customer: "Arjun Paul",
    category: "Fashion",
    amount: 6500,
    status: "Completed",
    date: "2026-12-10"
  },
  {
    id: 1006,
    customer: "Riya Ghosh",
    category: "Books",
    amount: 1200,
    status: "Processing",
    date: "2026-12-12"
  }
];

const revenueData = [
  { month: "Jan", revenue: 12000, sales: 8000 },
  { month: "Feb", revenue: 18000, sales: 12000 },
  { month: "Mar", revenue: 15000, sales: 10000 },
  { month: "Apr", revenue: 25000, sales: 18000 },
  { month: "May", revenue: 22000, sales: 16000 },
  { month: "Jun", revenue: 30000, sales: 22000 }
];

const COLORS = [
  "#16a34a",
  "#3b82f6",
  "#f59e0b",
  "#ef4444"
];

function App() {
  const [orders] = useState<Order[]>(initialOrders);
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [dateRange, setDateRange] = useState("All");

  const today = new Date().toISOString().slice(0, 10);

  const filteredOrders = orders.filter((order) => {
    const categoryMatch =
      category === "All" || order.category === category;

    const statusMatch =
      status === "All" || order.status === status;

    const dateMatch =
      dateRange === "All" ||
      (dateRange === "Last 7 days" &&
        order.date >=
          new Date(Date.now() - 7 * 86400000)
            .toISOString().slice(0, 10) &&
        order.date <= today) ||
      (dateRange === "Last 30 days" &&
        order.date >=
          new Date(Date.now() - 30 * 86400000)
            .toISOString().slice(0, 10) &&
        order.date <= today);

    return categoryMatch && statusMatch && dateMatch;
  });

  const revenue = filteredOrders
    .filter((o) => o.status === "Completed")
    .reduce((sum, o) => sum + o.amount, 0);

  const sales = filteredOrders.reduce(
    (sum, o) => sum + o.amount,
    0
  );

  const customers = new Set(
    filteredOrders.map((o) => o.customer)
  ).size;

  const completed = filteredOrders.filter(
    (o) => o.status === "Completed"
  ).length;

  const processing = filteredOrders.filter(
    (o) => o.status === "Processing"
  ).length;

  const pending = filteredOrders.filter(
    (o) => o.status === "Pending"
  ).length;

  const cancelled = filteredOrders.filter(
    (o) => o.status === "Cancelled"
  ).length;

  const pieData = [
    { name: "Completed", value: completed },
    { name: "Processing", value: processing },
    { name: "Pending", value: pending },
    { name: "Cancelled", value: cancelled }
  ].filter((item) => item.value > 0);

  const getStatusColor = (value: string) => {
    switch (value) {
      case "Completed":
        return "success";
      case "Processing":
        return "info";
      case "Pending":
        return "warning";
      default:
        return "error";
    }
  };

  const resetFilters = () => {
    setCategory("All");
    setStatus("All");
    setDateRange("All");
  };

  return (
    <div className="dashboard">

      <header className="dashboard-header">
        <div>
          <h1>Order Management Dashboard</h1>
          <p>Business Analytics Overview</p>
        </div>
        <span>Samadrita 2275</span>
      </header>

      <main className="dashboard-main">

        {/* Filters */}
        <section className="filter-section">
          <h2>Filters</h2>

          <div className="filters">

            <FormControl size="small">
              <InputLabel>Date Range</InputLabel>
              <Select
                value={dateRange}
                label="Date Range"
                onChange={(e) => setDateRange(e.target.value)}
              >
                <MenuItem value="All">All Dates</MenuItem>
                <MenuItem value="Last 7 days">Last 7 days</MenuItem>
                <MenuItem value="Last 30 days">Last 30 days</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={category}
                label="Category"
                onChange={(e) => setCategory(e.target.value)}
              >
                <MenuItem value="All">All Categories</MenuItem>
                <MenuItem value="Electronics">Electronics</MenuItem>
                <MenuItem value="Fashion">Fashion</MenuItem>
                <MenuItem value="Books">Books</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={status}
                label="Status"
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="All">All Statuses</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Processing">Processing</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              onClick={resetFilters}
            >
              Reset Filters
            </Button>

          </div>
        </section>

        {/* Summary Cards */}
        <section className="stats-grid">

          <Card className="stat-card">
            <CardContent>
              <p>Total Revenue</p>
              <h2>₹{revenue.toLocaleString("en-IN")}</h2>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent>
              <p>Total Sales</p>
              <h2>₹{sales.toLocaleString("en-IN")}</h2>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent>
              <p>Total Orders</p>
              <h2>{filteredOrders.length}</h2>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent>
              <p>Total Customers</p>
              <h2>{customers}</h2>
            </CardContent>
          </Card>

        </section>

        {/* Charts */}
        <section className="chart-grid">

          <div className="chart-card">
            <h2>Revenue / Sales Trend</h2>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={3}
                />

                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#16a34a"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h2>Order Status</h2>

            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {pieData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p>No order data available.</p>
            )}
          </div>

        </section>

        {/* Recent Orders */}
        <section className="orders-section">
          <h2>Recent Orders</h2>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.category}</td>
                    <td>₹{order.amount.toLocaleString("en-IN")}</td>
                    <td>{order.date}</td>
                    <td>
                      <Chip
                        label={order.status}
                        color={getStatusColor(order.status)}
                        size="small"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <p className="empty">No orders match your filters.</p>
          )}
        </section>

      </main>

      <footer>
        React Assignment 11 | Order Management Dashboard
      </footer>

    </div>
  );
}

export default App;
