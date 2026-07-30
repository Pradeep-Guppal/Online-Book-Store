import React from "react";

function Cart({ cart, increaseQuantity, decreaseQuantity, removeCartItem, clearCart, checkoutCart, viewOrders }) {
  const total = cart.reduce((sum, item) => sum + item.book.price * item.quantity, 0);

  return (
    <aside className="cart-panel">
      <h2>Your Cart</h2>

      {cart.length === 0 ? (
        <p className="cart-empty">Your cart is empty.</p>
      ) : (
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-details">
                <p className="cart-item-title">{item.book.title}</p>
                <p className="cart-item-author">{item.book.author}</p>
              </div>

              <div className="cart-item-actions">
                <div className="quantity-controls">
                  <button className="quantity-btn" onClick={() => decreaseQuantity(item.id, Math.max(1, item.quantity - 1))}>
                    -
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button className="quantity-btn" onClick={() => increaseQuantity(item.id, item.quantity + 1)}>
                    +
                  </button>
                </div>
                <p className="cart-item-price">${(item.book.price * item.quantity).toFixed(2)}</p>
                <button className="remove-button" onClick={() => removeCartItem(item.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="cart-summary">
        <span>Total:</span>
        <strong>${total.toFixed(2)}</strong>
      </div>

      <div className="cart-actions">
        <button className="clear-button" onClick={clearCart} disabled={cart.length === 0}>
          Clear Cart
        </button>
        <button className="checkout-button" onClick={checkoutCart} disabled={cart.length === 0}>
          Checkout
        </button>
        <button className="checkout-button" onClick={viewOrders}>
          View Orders
        </button>
      </div>
    </aside>
  );
}

export default Cart;
