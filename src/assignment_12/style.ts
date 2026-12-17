
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f4f6fb;
  color: #202638;
}

.app {
  max-width: 1250px;
  margin: auto;
  padding: 22px;
}

header {
  background: #172554;
  color: white;
  padding: 20px 24px;
  border-radius: 14px;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

h1 {
  margin: 0 0 6px;
}

header small,
.muted {
  opacity: 0.75;
}

nav {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

button {
  border: 0;
  border-radius: 7px;
  padding: 10px 14px;
  background: #2563eb;
  color: white;
  cursor: pointer;
}

button:hover {
  background: #1d4ed8;
}

input,
select {
  padding: 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  max-width: 100%;
}

nav form {
  display: flex;
  gap: 5px;
}

.notice {
  background: #dbeafe;
  padding: 12px;
  border-radius: 8px;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin: 22px 0;
}

.toolbar input {
  flex: 1;
}

.grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(220px, 1fr)
  );
  gap: 16px;
}

.product,
.summary,
.order {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 3px 12px #17255412;
}

.product img {
  height: 150px;
  width: 100%;
  object-fit: contain;
}

.product h3 {
  font-size: 16px;
  min-height: 38px;
}

.product details {
  font-size: 13px;
  margin: 12px 0;
}

.product button {
  width: 100%;
}

.cartrow {
  display: grid;
  grid-template-columns: 65px 1fr 75px 90px auto;
  align-items: center;
  gap: 12px;
  background: white;
  padding: 12px;
  margin: 10px 0;
  border-radius: 10px;
}

.cartrow img {
  width: 55px;
  height: 55px;
  object-fit: contain;
}

.danger {
  background: #dc2626;
}

.summary {
  margin: 20px 0 20px auto;
  max-width: 360px;
}

.summary h2 {
  color: #1d4ed8;
}

.error {
  color: #b91c1c;
}

.order {
  margin: 12px 0;
}

footer {
  text-align: center;
  padding: 25px;
  color: #64748b;
}

@media (max-width: 650px) {
  .toolbar {
    flex-direction: column;
  }

  .cartrow {
    grid-template-columns: 50px 1fr 65px;
  }

  .cartrow b,
  .cartrow .danger {
    grid-column: 2 / 4;
  }

  .cartrow img {
    width: 45px;
  }
}
