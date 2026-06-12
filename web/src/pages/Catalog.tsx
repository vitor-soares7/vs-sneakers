import { useEffect, useState } from 'react';
import { getProducts } from '../api';
import type { Product } from '../types';
import ProductCard from '../components/ProductCard';

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(() => setError('Erro ao carregar o catálogo.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p data-testid="catalog-loading">Carregando catálogo...</p>;
  if (error) return <p data-testid="catalog-error" className="error">{error}</p>;

  return (
    <section>
      <h1 className="page-title">Catálogo de Tênis</h1>
      <p className="page-subtitle">Escolha seu par. Todos os modelos têm grade de tamanhos.</p>
      <div className="product-grid" data-testid="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
