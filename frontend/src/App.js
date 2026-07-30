import './App.css';
import axios from "axios";
import React, { useEffect, useState } from "react";
import BookList from "./components/BookList";
import Cart from "./components/Cart";

function App() {
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [authHeader, setAuthHeader] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isReviewingOrder, setIsReviewingOrder] = useState(false);
  const [isViewingOrders, setIsViewingOrders] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const handleApiError = (error, fallbackMessage) => {
    console.error(error);
    const status = error?.response?.status;
    const data = error?.response?.data;
    const msg = data?.message || data?.error || fallbackMessage || (error && error.message) || "An unexpected error occurred.";
    setMessageType(status && status >= 500 ? "error" : "error");
    setMessage(msg);
  };

  useEffect(() => {
    if (!authHeader) {
      setCart([]);
      return;
    }

    fetchCart();
  }, [authHeader]);

  const fetchCart = async () => {
    try {
      const response = await axios.get("/api/cart", {
        headers: {
          Authorization: authHeader,
        },
      });
      setCart(response.data);
    } catch (error) {
      handleApiError(error, "Unable to load cart.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await axios.post("/api/auth/login", {
        username: form.email,
        password: form.password,
      });

      const loggedUser = response.data;
      const encodedCredentials = btoa(`${form.email}:${form.password}`);
      const authorization = `Basic ${encodedCredentials}`;
      setAuthHeader(authorization);
      setUser({ email: loggedUser.username, name: loggedUser.username });
      setForm({ email: "", password: "" });
      setMessageType("success");
      setMessage("Login successful.");
    } catch (error) {
      handleApiError(error, "Login failed. Check your username and password.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await axios.post("/api/auth/register", {
        username: form.email,
        password: form.password,
      });

      setMessageType("success");
      setMessage("Registration successful. Please login.");
      setMode("login");
      setForm({ email: "", password: "" });
    } catch (error) {
      handleApiError(error, error.response?.status === 409 ? "Account already exists. Please login." : "Registration failed. Try again.");
    }
  };

  const addToCart = async (book) => {
    try {
      const response = await axios.post(`/api/cart/add/${book.id}`, null, {
        headers: {
          Authorization: authHeader,
        },
      });
      const addedItem = response.data;
      setCart((prevCart) => {
        const existingItem = prevCart.find((item) => item.id === addedItem.id);
        if (existingItem) {
          return prevCart.map((item) =>
            item.id === addedItem.id ? addedItem : item
          );
        }
        return [...prevCart, addedItem];
      });
    } catch (error) {
      handleApiError(error, "Unable to add book to cart.");
    }
  };

  const updateCartItem = async (cartItemId, quantity) => {
    try {
      const response = await axios.put(`/api/cart/${cartItemId}`, null, {
        params: { quantity },
        headers: {
          Authorization: authHeader,
        },
      });
      const updatedItem = response.data;
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.id === updatedItem.id ? updatedItem : item
        )
      );
    } catch (error) {
      handleApiError(error, "Unable to update cart item.");
    }
  };

  const removeCartItem = async (cartItemId) => {
    try {
      await axios.delete(`/api/cart/${cartItemId}`, {
        headers: {
          Authorization: authHeader,
        },
      });
      setCart((prevCart) => prevCart.filter((item) => item.id !== cartItemId));
    } catch (error) {
      handleApiError(error, "Unable to remove cart item.");
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete("/api/cart", {
        headers: {
          Authorization: authHeader,
        },
      });
      setCart([]);
    } catch (error) {
      handleApiError(error, "Unable to clear cart.");
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get("/api/orders", {
        headers: {
          Authorization: authHeader,
        },
      });
      const payload = response.data;
      const normalized = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.orders)
        ? payload.orders
        : [];
      setOrders(normalized);
      if (!Array.isArray(payload)) {
        console.warn("Unexpected orders response shape:", payload);
      }
    } catch (error) {
      setOrders([]);
      handleApiError(error, "Unable to load your orders.");
    }
  };

  const viewOrders = async () => {
    setMessage("");
    setSelectedOrder(null);
    setOrders([]);
    setIsReviewingOrder(false);
    setIsViewingOrders(true);
    await fetchOrders();
  };

  const selectOrder = (order) => {
    setSelectedOrder(order);
    setMessage("");
  };

  const closeOrderView = () => {
    setSelectedOrder(null);
    setIsViewingOrders(false);
  };

  const reviewOrder = () => {
    setIsReviewingOrder(true);
    setMessage("");
  };

  const placeOrder = async () => {
    try {
      await axios.post(
        "/api/orders/checkout",
        null,
        {
          headers: {
            Authorization: authHeader,
          },
        }
      );
      setCart([]);
      setIsReviewingOrder(false);
      setMessageType("success");
      setMessage("Order placed successfully.");
    } catch (error) {
      handleApiError(error, "Unable to place order.");
    }
  };

  const cancelReview = () => {
    setIsReviewingOrder(false);
    setMessage("");
  };

  return (
    <div className="App">
      <h1>Online Bookstore</h1>

      <div className="auth-card">
        {user ? (
          <div className="user-info">
            <p>Welcome back, <strong>{user.name}</strong>!</p>
            <button
              className="logout-btn"
              onClick={() => {
                setUser(null);
                setAuthHeader("");
                setCart([]);
                setMessage("");
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <div className="auth-toggle">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setMessage("");
                }}
              >
                Register
              </button>
            </div>
            <form
                className="login-form"
                onSubmit={mode === "login" ? handleLogin : handleRegister}
              >
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="submit">
                  {mode === "login" ? "Login" : "Register"}
                </button>
              </form>
          </>
        )}
      </div>

      {message && <p className={`auth-message ${messageType}`}>{message}</p>}

      {user ? (
        isViewingOrders ? (
          <div className="order-history-wrapper">
            <div className="order-history-panel">
              <div className="order-history-header">
                <h2>Your Orders</h2>
                <button className="clear-button" onClick={closeOrderView}>
                  Back to Cart
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="order-empty">You have not placed any orders yet.</p>
              ) : (
                <div className="order-history-content">
                  <div className="order-list">
                    {orders.map((order) => (
                      <button
                        key={order.id}
                        className={`order-card ${selectedOrder?.id === order.id ? "active" : ""}`}
                        onClick={() => selectOrder(order)}
                      >
                        <div>Order #{order.id}</div>
                        <div>{order.createdAt ? new Date(order.createdAt).toLocaleString() : ""}</div>
                        <div>Total: ${typeof order.total === "number" ? order.total.toFixed(2) : order.total}</div>
                        <div>Status: {order.status}</div>
                      </button>
                    ))}
                  </div>

                  <div className="order-detail-panel">
                    {selectedOrder ? (
                      <>
                        <h3>Order Details</h3>
                        <div className="order-detail-meta">
                          <span>Order #{selectedOrder.id}</span>
                          <span>{selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : ""}</span>
                          <span>Status: {selectedOrder.status}</span>
                        </div>
                        {selectedOrder.items && selectedOrder.items.length > 0 ? (
                          <div className="order-items">
                            {selectedOrder.items.map((item) => (
                              <div key={item.id} className="order-summary-item">
                                <span>{item.book.title}</span>
                                <span>{item.quantity} × ${typeof item.price === "number" ? item.price.toFixed(2) : item.price}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="order-empty">Order has no items.</p>
                        )}
                        <div className="order-summary-total">
                          <span>Order Total</span>
                          <strong>${typeof selectedOrder.total === "number" ? selectedOrder.total.toFixed(2) : selectedOrder.total}</strong>
                        </div>
                      </>
                    ) : (
                      <p className="order-empty">Select an order to see its details.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : isReviewingOrder ? (
          <div className="order-review-wrapper">
            <div className="order-review-panel">
              <h2>Order Summary</h2>
              {cart.length === 0 ? (
                <p className="order-empty">Your cart is empty.</p>
              ) : (
                <div className="order-summary">
                  {cart.map((item) => (
                    <div key={item.id} className="order-summary-item">
                      <span>{item.book.title}</span>
                      <span>{item.quantity} × ${item.book.price.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="order-summary-total">
                    <span>Total</span>
                    <strong>${cart
                      .reduce((sum, item) => sum + item.book.price * item.quantity, 0)
                      .toFixed(2)}</strong>
                  </div>
                </div>
              )}
              <div className="order-review-actions">
                <button className="clear-button" onClick={cancelReview}>
                  Back to Cart
                </button>
                <button className="checkout-button" onClick={placeOrder} disabled={cart.length === 0}>
                  Place Order
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="main-content">
            <div className="book-column">
              <BookList addToCart={addToCart} authHeader={authHeader} />
            </div>
            <Cart
              cart={cart}
              increaseQuantity={updateCartItem}
              decreaseQuantity={updateCartItem}
              removeCartItem={removeCartItem}
              clearCart={clearCart}
              checkoutCart={reviewOrder}
              viewOrders={viewOrders}
            />
          </div>
        )
      ) : (
        <p className="login-prompt">Please login to view the books and cart.</p>
      )}
    </div>
  );
}

export default App;
