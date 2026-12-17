import {
  configureStore,
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
  createSlice,
  type Middleware,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate: number; count: number };
}

export interface CartLine {
  productId: number;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: { product: Product; quantity: number }[];
  total: number;
}

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem("assignment12-data") || "{}");
  } catch {
    return {};
  }
})();

const adapter = createEntityAdapter<Product>();

const productInitial = adapter.getInitialState({
  status: "idle" as "idle" | "loading" | "succeeded" | "failed",
  error: null as string | null,
});

export const fetchProducts = createAsyncThunk<Product[]>(
  "products/fetch",
  async () => {
    const response = await fetch("https://fakestoreapi.com/products");

    if (!response.ok) {
      throw new Error("Unable to load products. Please try again.");
    }

    return (await response.json()) as Product[];
  }
);

const productsSlice = createSlice({
  name: "products",
  initialState: productInitial,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending, state => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        adapter.setAll(state, action.payload);
        state.status = "succeeded";
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Request failed";
      });
  },
});

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    lines: (saved.cart?.lines || []) as CartLine[],
    discount: Number(saved.cart?.discount || 0),
  },
  reducers: {
    addToCart(state, action: PayloadAction<number>) {
      const line = state.lines.find(x => x.productId === action.payload);

      if (line) {
        line.quantity += 1;
      } else {
        state.lines.push({
          productId: action.payload,
          quantity: 1,
        });
      }
    },

    changeQuantity(
      state,
      action: PayloadAction<{ productId: number; quantity: number }>
    ) {
      if (action.payload.quantity < 1) {
        state.lines = state.lines.filter(
          x => x.productId !== action.payload.productId
        );
      } else {
        const line = state.lines.find(
          x => x.productId === action.payload.productId
        );

        if (line) {
          line.quantity = action.payload.quantity;
        }
      }
    },

    removeFromCart(state, action: PayloadAction<number>) {
      state.lines = state.lines.filter(
        x => x.productId !== action.payload
      );
    },

    setDiscount(state, action: PayloadAction<number>) {
      state.discount = Math.max(0, Math.min(50, action.payload));
    },

    clearCart(state) {
      state.lines = [];
      state.discount = 0;
    },
  },
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: (saved.user || null) as string | null,
  },
  reducers: {
    login(state, action: PayloadAction<string>) {
      state.user = action.payload;
    },
    logout(state) {
      state.user = null;
    },
  },
});

const ordersSlice = createSlice({
  name: "orders",
  initialState: {
    items: (saved.orders || []) as Order[],
  },
  reducers: {
    addOrder(state, action: PayloadAction<Order>) {
      state.items.unshift(action.payload);
    },
  },
});

export const {
  addToCart,
  changeQuantity,
  removeFromCart,
  setDiscount,
  clearCart,
} = cartSlice.actions;

export const { login, logout } = authSlice.actions;
export const { addOrder } = ordersSlice.actions;

const logger: Middleware = () => next => action => {
  console.log("[Assignment 12]", action);
  return next(action);
};

export const store = configureStore({
  reducer: {
    products: productsSlice.reducer,
    cart: cartSlice.reducer,
    auth: authSlice.reducer,
    orders: ordersSlice.reducer,
  },
  middleware: getDefault => getDefault().concat(logger),
});

store.subscribe(() => {
  const s = store.getState();

  localStorage.setItem(
    "assignment12-data",
    JSON.stringify({
      cart: s.cart,
      user: s.auth.user,
      orders: s.orders.items,
    })
  );
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

const productSelectors = adapter.getSelectors<RootState>(
  s => s.products
);

export const selectProducts = productSelectors.selectAll;

export const selectCartLines = createSelector(
  [(s: RootState) => s.cart.lines, selectProducts],
  (lines, products) =>
    lines.flatMap(line => {
      const product = products.find(p => p.id === line.productId);

      return product
        ? [{ product, quantity: line.quantity }]
        : [];
    })
);

export const selectTotals = createSelector(
  [selectCartLines, (s: RootState) => s.cart.discount],
  (lines, discountPercent) => {
    const subtotal = lines.reduce(
      (n, x) => n + x.product.price * x.quantity,
      0
    );

    const discount = (subtotal * discountPercent) / 100;
    const tax = ((subtotal - discount) * 0.05);

    return {
      count: lines.reduce((n, x) => n + x.quantity, 0),
      subtotal,
      discount,
      tax,
      total: subtotal - discount + tax,
    };
  }
);