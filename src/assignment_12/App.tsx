
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import type { RootState, AppDispatch } from "./store";

import {
  fetchProducts,
  productSelectors,
  addToCart,
  changeQuantity,
  removeFromCart,
  setDiscount,
  clearCart,
  login,
  logout,
  placeOrder,
  selectCartLines,
  selectCartTotals
} from "./store";

export default function App() {
  const dispatch = useDispatch<AppDispatch>();

  const products = useSelector(
    productSelectors.selectAll
  );

  const status = useSelector(
    (state: RootState) => state.products.status
  );

  const error = useSelector(
    (state: RootState) => state.products.error
  );

  const user = useSelector(
    (state: RootState) => state.auth.user
  );

  const orders = useSelector(
    (state: RootState) => state.orders.items
  );

  const lines = useSelector(selectCartLines);
  const totals = useSelector(selectCartTotals);

  const discount = useSelector(
    (state: RootState) => state.cart.discount
  );

  const [categories, setCategories] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [page, setPage] = useState<
    "shop" | "cart" | "orders"
  >("shop");

  const [email, setEmail] = useState("");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [dispatch, status]);

  const cats = useMemo(
    () => [
      "All",
      ...new Set(products.map(product => product.category))
    ],
    [products]
  );

  const shown = useMemo(() => {
    let result = products.filter(
      product =>
        (categories === "All" ||
          product.category === categories) &&
        product.title
          .toLowerCase()
          .includes(search.toLowerCase())
    );

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    }

    if (sort === "az") {
      result.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    return result;
  }, [products, categories, search, sort]);

  const checkout = () => {
    if (!user) {
      alert("Please login before checkout.");
      return;
    }

    if (!lines.length) return;

    dispatch(
      placeOrder({
        id: "ORD-" + Date.now(),
        date: new Date().toLocaleString(),
        items: lines.map(item => ({
          productId: item.product!.id,
          quantity: item.quantity
        })),
        total: totals.total,
        customer: user
      })
    );

    dispatch(clearCart());
    setPage("orders");

    alert("Order placed successfully!");
  };

  return (
    <div className="app">
      <header>
        <div>
          <h1>ShopSphere</h1>
          <small>
            Redux Toolkit E-Commerce | Samadrita 2275
          </small>
        </div>

        <nav>
          <button onClick={() => setPage("shop")}>
            Shop
          </button>

          <button onClick={() => setPage("cart")}>
            Cart ({totals.count})
          </button>

          <button onClick={() => setPage("orders")}>
            Orders
          </button>

          {user ? (
            <button onClick={() => dispatch(logout())}>
              Logout ({user})
            </button>
          ) : (
            <form
              onSubmit={event => {
                event.preventDefault();

                if (email.trim()) {
                  dispatch(login(email.trim()));
                }
              }}
            >
              <input
                placeholder="Enter name to login"
                value={email}
                onChange={event =>
                  setEmail(event.target.value)
                }
              />

              <button>Login</button>
            </form>
          )}
        </nav>
      </header>

      {!user && (
        <p className="notice">
          Demo authentication: enter any name to simulate
          login. Checkout is protected.
        </p>
      )}

      {page === "shop" && (
        <>
          <section className="toolbar">
            <input
              placeholder="Search products..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />

            <select
              value={categories}
              onChange={event =>
                setCategories(event.target.value)
              }
            >
              {cats.map(category => (
                <option key={category}>{category}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={event =>
                setSort(event.target.value)
              }
            >
              <option value="default">Sort by</option>
              <option value="low">
                Price: low to high
              </option>
              <option value="high">
                Price: high to low
              </option>
              <option value="az">Name: A-Z</option>
            </select>
          </section>

          {status === "loading" && (
            <p>Loading products...</p>
          )}

          {status === "error" && (
            <p className="error">
              {error}
              <button
                onClick={() => dispatch(fetchProducts())}
              >
                Retry
              </button>
            </p>
          )}

          {status === "success" && (
            <div className="grid">
              {shown.map(product => (
                <article
                  className="product"
                  key={product.id}
                >
                  <img
                    src={product.image}
                    alt={product.title}
                  />

                  <h3>{product.title}</h3>

                  <p className="muted">
                    {product.category}
                  </p>

                  <p>
                    ${product.price.toFixed(2)} · ★{" "}
                    {product.rating?.rate ?? "—"}
                  </p>

                  <details>
                    <summary>Product details</summary>
                    <p>{product.description}</p>
                  </details>

                  <button
                    onClick={() =>
                      dispatch(addToCart(product.id))
                    }
                  >
                    Add to cart
                  </button>
                </article>
              ))}
            </div>
          )}

          {status === "success" && !shown.length && (
            <p>No products match your search.</p>
          )}
        </>
      )}

      {page === "cart" && (
        <>
          <h2>Your Cart</h2>

          {!lines.length ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              <div className="cartlist">
                {lines.map(item => (
                  <div
                    className="cartrow"
                    key={item.product!.id}
                  >
                    <img
                      src={item.product!.image}
                      alt={item.product!.title}
                    />

                    <span>{item.product!.title}</span>

                    <input
                      aria-label="Quantity"
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={event =>
                        dispatch(
                          changeQuantity({
                            id: item.product!.id,
                            quantity: Number(
                              event.target.value
                            )
                          })
                        )
                      }
                    />

                    <b>
                      $
                      {(
                        item.product!.price *
                        item.quantity
                      ).toFixed(2)}
                    </b>

                    <button
                      className="danger"
                      onClick={() =>
                        dispatch(
                          removeFromCart(item.product!.id)
                        )
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="summary">
                <h3>Price summary</h3>

                <p>
                  Subtotal: $
                  {totals.subtotal.toFixed(2)}
                </p>

                <label>
                  Discount{" "}
                  <select
                    value={discount}
                    onChange={event =>
                      dispatch(
                        setDiscount(
                          Number(event.target.value)
                        )
                      )
                    }
                  >
                    <option value="0">No discount</option>
                    <option value="5">5%</option>
                    <option value="10">10%</option>
                    <option value="15">15%</option>
                    <option value="20">20%</option>
                  </select>
                </label>

                <p>
                  Discount: -$
                  {totals.savings.toFixed(2)}
                </p>

                <p>
                  Tax (5%): ${totals.tax.toFixed(2)}
                </p>

                <h2>
                  Total: ${totals.total.toFixed(2)}
                </h2>

                <button onClick={checkout}>
                  Checkout
                </button>
              </div>
            </>
          )}
        </>
      )}

      {page === "orders" && (
        <>
          <h2>Order History</h2>

          {!orders.length ? (
            <p>No orders yet.</p>
          ) : (
            orders.map(order => (
              <article className="order" key={order.id}>
                <b>{order.id}</b>

                <p>
                  {order.date} · {order.customer}
                </p>

                <p>
                  {order.items.reduce(
                    (total, item) =>
                      total + item.quantity,
                    0
                  )}{" "}
                  items · Total $
                  {order.total.toFixed(2)}
                </p>
              </article>
            ))
          )}
        </>
      )}

      <footer>
        ShopSphere · Redux Toolkit Assignment 12
      </footer>
    </div>
  );
}
