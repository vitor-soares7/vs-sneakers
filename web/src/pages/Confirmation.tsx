import { useParams, Link } from 'react-router-dom';

export default function Confirmation() {
  const { orderId } = useParams();
  return (
    <section className="confirmation" data-testid="order-confirmation">
      <div className="confirmation-card">
        <h1 className="page-title">Pedido confirmado! 🎉</h1>
        <p>Obrigado pela compra. Seu pagamento foi aprovado.</p>
        <p className="order-number-line">
          Número do pedido: <strong data-testid="order-number">{orderId}</strong>
        </p>
        <Link to="/" className="btn primary" data-testid="back-to-catalog">
          Voltar ao catálogo
        </Link>
      </div>
    </section>
  );
}
