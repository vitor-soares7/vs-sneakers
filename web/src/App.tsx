import { Routes, Route, Link } from 'react-router-dom';
import Catalog from './pages/Catalog';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import { useCart } from './cart/CartContext';

function Header() {
  const { count } = useCart();
  return (
    <header className="header">
      <Link to="/" className="logo" data-testid="logo">
        👟 VS Sneakers
      </Link>
      <Link to="/carrinho" className="cart-icon" data-testid="cart-icon" aria-label="Carrinho">
        🛒 Carrinho
        <span className="cart-count" data-testid="cart-count">
          {count}
        </span>
      </Link>
    </header>
  );
}

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/produto/:id" element={<Product />} />
          <Route path="/carrinho" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/confirmacao/:orderId" element={<Confirmation />} />
        </Routes>
      </main>
      <footer className="footer">
        <span>VS Sneakers · projeto de portfólio QA/SDET · loja 100% local</span>
      </footer>
    </div>
  );
}
