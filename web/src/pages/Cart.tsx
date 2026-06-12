import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import { validateCoupon } from '../api';
import { formatBRL } from '../format';
import ProductImage from '../components/ProductImage';

export default function Cart() {
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    discount,
    total,
    discountPercent,
    applyCoupon,
    clearCoupon,
  } = useCart();
  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  const handleApply = async () => {
    const result = await validateCoupon(code.trim());
    if (result.valid) {
      applyCoupon(result);
      setMessage(`Cupom ${result.code} aplicado: ${result.discountPercent}% de desconto.`);
      setMessageType('success');
    } else {
      clearCoupon();
      setMessage(result.reason === 'EXPIRED' ? 'Cupom expirado.' : 'Cupom inválido.');
      setMessageType('error');
    }
  };

  if (items.length === 0) {
    return (
      <section>
        <h1 className="page-title">Seu carrinho</h1>
        <p data-testid="cart-empty">Seu carrinho está vazio.</p>
        <Link to="/" className="btn link" data-testid="continue-shopping">
          Continuar comprando
        </Link>
      </section>
    );
  }

  return (
    <section>
      <h1 className="page-title">Seu carrinho</h1>

      <ul className="cart-list">
        {items.map((item) => (
          <li
            className="cart-item"
            data-testid="cart-item"
            data-product-id={item.productId}
            data-size={item.size}
            key={`${item.productId}-${item.size}`}
          >
            <ProductImage
              src={item.image}
              name={item.name}
              brand={item.brand}
              className="cart-item-image"
            />
            <div className="cart-item-info">
              <span className="cart-item-name" data-testid="cart-item-name">
                {item.name}
              </span>
              <span className="cart-item-brand">{item.brand}</span>
              <span className="cart-item-size" data-testid="cart-item-size">
                Tamanho: {item.size}
              </span>
              <span className="cart-item-price">{formatBRL(item.price)}</span>
            </div>
            <div className="cart-item-controls">
              <label className="cart-qty-label">
                Qtd
                <input
                  type="number"
                  min={1}
                  max={item.stock}
                  className="cart-item-quantity"
                  data-testid="cart-item-quantity"
                  value={item.quantity}
                  onChange={(e) =>
                    updateQuantity(item.productId, item.size, Number(e.target.value) || 1)
                  }
                />
              </label>
              <button
                type="button"
                className="btn danger"
                data-testid="cart-item-remove"
                onClick={() => removeItem(item.productId, item.size)}
              >
                Remover
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="coupon-box">
        <input
          type="text"
          placeholder="Cupom (ex.: PRIMEIRA10)"
          className="coupon-input"
          data-testid="coupon-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button type="button" className="btn" data-testid="coupon-apply" onClick={handleApply}>
          Aplicar
        </button>
        {message && (
          <p className={`coupon-message ${messageType}`} data-testid="coupon-message">
            {message}
          </p>
        )}
      </div>

      <div className="cart-summary">
        <p className="summary-line">
          Subtotal: <span data-testid="cart-subtotal">{formatBRL(subtotal)}</span>
        </p>
        {discountPercent > 0 && (
          <p className="summary-line discount">
            Desconto ({discountPercent}%):{' '}
            <span data-testid="cart-discount">- {formatBRL(discount)}</span>
          </p>
        )}
        <p className="summary-line total">
          Total: <span data-testid="cart-total">{formatBRL(total)}</span>
        </p>
      </div>

      <button
        type="button"
        className="btn primary"
        data-testid="checkout-button"
        onClick={() => navigate('/checkout')}
      >
        Finalizar compra
      </button>
    </section>
  );
}
