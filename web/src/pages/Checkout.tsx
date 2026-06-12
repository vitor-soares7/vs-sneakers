import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import { createOrder } from '../api';
import { formatBRL } from '../format';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const onlyDigits = (v: string) => v.replace(/\D/g, '');

interface FieldErrors {
  name?: string;
  email?: string;
  cep?: string;
}

export default function Checkout() {
  const { items, coupon, total, clear } = useCart();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cep, setCep] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = (): boolean => {
    const e: FieldErrors = {};
    if (!name.trim()) e.name = 'Informe seu nome.';
    if (!EMAIL_RE.test(email)) e.email = 'E-mail inválido.';
    if (onlyDigits(cep).length !== 8) e.cep = 'CEP deve ter 8 dígitos.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    const res = await createOrder({
      items: items.map((i) => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
      customer: { name: name.trim(), email: email.trim(), cep: onlyDigits(cep) },
      coupon: coupon || undefined,
    });
    setSubmitting(false);

    if (res.ok && 'orderId' in res.data) {
      clear();
      navigate(`/confirmacao/${res.data.orderId}`);
    } else {
      setApiError('Não foi possível concluir o pedido. Revise os itens e tente novamente.');
    }
  };

  if (items.length === 0) {
    return (
      <section>
        <h1 className="page-title">Checkout</h1>
        <p data-testid="checkout-empty">Seu carrinho está vazio.</p>
      </section>
    );
  }

  return (
    <section className="checkout">
      <h1 className="page-title">Checkout</h1>
      <p className="page-subtitle">Pagamento simulado — nenhum dado de cartão é solicitado.</p>

      <form className="checkout-form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field-label">Nome</span>
          <input
            type="text"
            data-testid="checkout-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && (
            <span className="error" data-testid="field-error-name">
              {errors.name}
            </span>
          )}
        </label>

        <label className="field">
          <span className="field-label">E-mail</span>
          <input
            type="email"
            data-testid="checkout-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errors.email && (
            <span className="error" data-testid="field-error-email">
              {errors.email}
            </span>
          )}
        </label>

        <label className="field">
          <span className="field-label">CEP</span>
          <input
            type="text"
            data-testid="checkout-cep"
            value={cep}
            onChange={(e) => setCep(e.target.value)}
            placeholder="01001000"
          />
          {errors.cep && (
            <span className="error" data-testid="field-error-cep">
              {errors.cep}
            </span>
          )}
        </label>

        <p className="checkout-total">
          Total a pagar: <strong data-testid="checkout-total">{formatBRL(total)}</strong>
        </p>

        {apiError && (
          <p className="error" data-testid="checkout-api-error">
            {apiError}
          </p>
        )}

        <button
          type="submit"
          className="btn primary"
          data-testid="checkout-submit"
          disabled={submitting}
        >
          {submitting ? 'Processando...' : 'Pagar e finalizar'}
        </button>
      </form>
    </section>
  );
}
