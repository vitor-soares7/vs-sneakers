import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { formatBRL } from '../format';
import ProductImage from './ProductImage';

export default function ProductCard({ product }: { product: Product }) {
  const available = product.sizes.some((s) => s.stock > 0);
  return (
    <div className="product-card" data-testid="product-card" data-product-id={product.id}>
      <Link
        to={`/produto/${product.id}`}
        className="product-card-link"
        data-testid="product-card-link"
      >
        <div className="product-card-image-wrap">
          <ProductImage
            src={product.image}
            name={product.name}
            brand={product.brand}
            className="product-card-image"
          />
          {!available && <span className="badge-soldout">Esgotado</span>}
        </div>
        <h3 className="product-card-name" data-testid="product-card-name">
          {product.name}
        </h3>
        <p className="product-card-brand" data-testid="product-card-brand">
          {product.brand}
        </p>
        <p className="product-card-price" data-testid="product-card-price">
          {formatBRL(product.price)}
        </p>
      </Link>
    </div>
  );
}
