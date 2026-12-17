import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Provider } from "react-redux";
import {
  store,
  useAppDispatch,
  useAppSelector,
  fetchProducts,
  selectProducts,
  selectCartLines,
  selectTotals,
  addToCart,
  changeQuantity,
  removeFromCart,
  setDiscount,
  clearCart,
  login,
  logout,
  addOrder,
  type Product,
} from "./store";
import "./style.css";

function ECommerce() {
  const dispatch = useAppDispatch();

  const products = useAppSelector(selectProducts);
  const status = useAppSelector(s => s.products.status);
  const error = useAppSelector(s => s.products.error);
  const cart = useAppSelector(selectCartLines);
  const totals = useAppSelector(selectTotals);
  const user = useAppSelector(s => s.auth.user);
  const orders = useAppSelector(s => s.orders.items);
  const discount = useAppSelector(s => s.cart.discount);

  const [page, setPage] = useState<
    "shop" | "cart" | "login" | "orders"
  >("shop");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [selected, setSelected] = useState<Product | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [dispatch, status]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(products.map(p => p.category))),
    ],
    [products]
  );

  const visible = useMemo(() => {
    let result = products.filter(
      p =>
        (category === "All" || p.category === category) &&
        p.title.toLowerCase().includes(search.toLowerCase())
    );

    if (sort === "low") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      result = [...result].sort(
        (a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0)
      );
    }

    return result;
  }, [products, category, search, sort]);

  function handleLogin(e: FormEvent) {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setNotice("Enter a username and password.");
      return;
    }

    dispatch(login(username.trim()));
    setPassword("");
    setNotice("Login successful.");
    setPage("shop");
  }

  function checkout() {
    if (!user) {
      setNotice("Please log in before checkout.");
      setPage("login");
      return;
    }

    if (!cart.length) return;

    dispatch(
      addOrder({
        id: `ORD-${Date.now()}`,
        date: new Date().toLocaleString(),
        items: cart.map(x => ({
          product: x.product,
          quantity: x.quantity,
        })),
        total: totals.total,
      })
    );

    dispatch(clearCart());
    setNotice("Your order has been placed.");
    setPage("orders");
  }

  return (
    <div className="a12">
      <header className="a12-header">
        <div>
          <h1>ShopEase</h1>
          <p>Redux Toolkit E-Commerce · Samadrita 2275</p>
        </div>

        <nav>
          <button onClick={() => setPage("shop")}>Shop</button>
          <button onClick={() => setPage("cart")}>
            Cart ({totals.count})
          </button>
          <button onClick={() => setPage("orders")}>
            Order history
          </button>

          {user ? (
            <button
              className="secondary"
              onClick={() => {
                dispatch(logout());
                setNotice("Logged out.");
              }}
            >
              Logout ({user})
            </button>
          ) : (
            <button
              className="secondary"
              onClick={() => setPage("login")}
            >
              Login
            </button>
          )}
        </nav>
      </header>

      {notice && <p className="a12-notice">{notice}</p>}

      {page === "shop" && (
        <>
          <section className="a12-hero">
            <span>ONLINE STORE</span>
            <h2>Discover something you love.</h2>
            <p>
              Browse, search, filter and shop products from Fake Store API.
            </p>
          </section>

          <div className="a12-toolbar">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
            />

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {categories.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="rating">Highest rated</option>
            </select>
          </div>

          {status === "loading" && (
            <p className="a12-state">Loading products...</p>
          )}

          {status === "failed" && (
            <p className="a12-state error">
              {error}
              <button onClick={() => dispatch(fetchProducts())}>
                Retry
              </button>
            </p>
          )}

          {status === "succeeded" && visible.length === 0 && (
            <p className="a12-state">No matching products.</p>
          )}

          <div className="a12-grid">
            {visible.map(p => (
              <article className="a12-product" key={p.id}>
                <img src={p.image} alt={p.title} />
                <small>{p.category}</small>
                <h3>{p.title}</h3>
                <b className="a12-price">
                  ${p.price.toFixed(2)}
                </b>
                <p className="a12-rating">
                  ★ {p.rating?.rate ?? "—"} (
                  {p.rating?.count ?? 0})
                </p>

                <div className="a12-actions">
                  <button
                    className="secondary"
                    onClick={() => setSelected(p)}
                  >
                    Details
                  </button>

                  <button onClick={() => dispatch(addToCart(p.id))}>
                    Add to cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {page === "cart" && (
        <section className="a12-panel">
          <h2>Your cart</h2>

          {!cart.length ? (
            <p>Your cart is empty.</p>
          ) : (
            cart.map(x => (
              <div className="a12-cartrow" key={x.product.id}>
                <img src={x.product.image} alt="" />

                <div>
                  <b>{x.product.title}</b>
                  <small>${x.product.price.toFixed(2)} each</small>
                </div>

                <input
                  aria-label="Quantity"
                  type="number"
                  min="1"
                  value={x.quantity}
                  onChange={e =>
                    dispatch(
                      changeQuantity({
                        productId: x.product.id,
                        quantity: Number(e.target.value),
                      })
                    )
                  }
                />

                <b>
                  ${(x.product.price * x.quantity).toFixed(2)}
                </b>

                <button
                  className="danger"
                  onClick={() =>
                    dispatch(removeFromCart(x.product.id))
                  }
                >
                  Remove
                </button>
              </div>
            ))
          )}

          <div className="a12-summary">
            <h3>Price details</h3>
            <p>Subtotal: ${totals.subtotal.toFixed(2)}</p>

            <label>
              Discount
              <select
                value={discount}
                onChange={e =>
                  dispatch(setDiscount(Number(e.target.value)))
                }
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={10}>10%</option>
                <option value={15}>15%</option>
                <option value={20}>20%</option>
              </select>
            </label>

            <p>Discount: -${totals.discount.toFixed(2)}</p>
            <p>Tax (5%): ${totals.tax.toFixed(2)}</p>
            <h2>Total: ${totals.total.toFixed(2)}</h2>

            <button disabled={!cart.length} onClick={checkout}>
              Checkout
            </button>
          </div>
        </section>
      )}

      {page === "login" && (
        <section className="a12-panel a12-login">
          <h2>Login</h2>
          <p>Demo login: use any username and password.</p>

          <form onSubmit={handleLogin}>
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Username"
            />

            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
            />

            <button type="submit">Sign in</button>
          </form>
        </section>
      )}

      {page === "orders" && (
        <section className="a12-panel">
          <h2>Order history</h2>

          {!orders.length ? (
            <p>No orders yet.</p>
          ) : (
            orders.map(order => (
              <article className="a12-order" key={order.id}>
                <div>
                  <b>{order.id}</b>
                  <small>{order.date}</small>
                </div>

                <strong>${order.total.toFixed(2)}</strong>

                <ul>
                  {order.items.map(item => (
                    <li key={item.product.id}>
                      {item.product.title} × {item.quantity}
                    </li>
                  ))}
                </ul>
              </article>
            ))
          )}
        </section>
      )}

      {selected && (
        <div
          className="a12-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="a12-modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="a12-close"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <img src={selected.image} alt={selected.title} />

            <div>
              <small>{selected.category}</small>
              <h2>{selected.title}</h2>
              <p>{selected.description}</p>
              <h3>${selected.price.toFixed(2)}</h3>

              <button
                onClick={() => {
                  dispatch(addToCart(selected.id));
                  setSelected(null);
                }}
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      )}

      <footer>
        Assignment 12 · E-Commerce Application · Samadrita 2275
      </footer>
    </div>
  );
}

export default function Assignment12() {
  return (
    <Provider store={store}>
      <ECommerce />
    </Provider>
  );
}