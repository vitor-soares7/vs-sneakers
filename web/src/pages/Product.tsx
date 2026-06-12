import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct } from '../api';
import type { Product as ProductType } from '../types';
import SizeSelector from '../components/SizeSelector';
import ProductImage from '../components/ProductImage';
import { useCart } from '../cart/CartContext';
import { formatBRL } from '../format';

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState<ProductType | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProduct(id)
      .then((p) => setProduct(p))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p data-testid="product-loading">Carregando produto...</p>;
  if (notFound || !product) {
    return (
      <p data-testid="product-not-found" className="error">
        Produto não encontrado.
      </p>
    );
  }

  const selectedStock =
    selectedSize != null
      ? product.sizes.find((s) => s.size === selectedSize)?.stock ?? 0
      : 0;
  const stockError = selectedSize != null && quantity > selectedStock;
  const canAdd = selectedSize != null && !stockError && selectedStock > 0;

  const handleSelect = (size: number) => {
    setSelectedSize(size);
    setSizeError(false);
    setAdded(false);
    setQuantity(1);
  };

  const handleAdd = () => {
    if (selectedSize == null) {
      setSizeError(true);
      return;
    }
    if (stockError || selectedStock <= 0) return;
    addItem({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: product.image,
      size: selectedSize,
      stock: selectedStock,
      quantity,
    });
    setAdded(true);
  };

  return (
    <section className="product-detail" data-testid="product-detail">
      <div className="product-detail-media">
        <ProductImage
          src={product.image}
          name={product.name}
          brand={product.brand}
          className="product-detail-image"
        />
      </div>

      <div className="product-detail-info">
        <h1 className="product-detail-name" data-testid="product-name">
          {product.name}
        </h1>
        <p className="product-detail-brand" data-testid="product-brand">
          {product.brand}
        </p>
        <p className="product-detail-price" data-testid="product-price">
          {formatBRL(product.price)}
        </p>

        <h2 className="section-label">Escolha o tamanho</h2>
        <SizeSelector sizes={product.sizes} selected={selectedSize} onSelect={handleSelect} />

        <label className="qty-label">
          Quantidade
          <input
            type="number"
            min={1}
            className="quantity-input"
            data-testid="quantity-input"
            value={quantity}
            onChange={(e) => {
              setQuantity(Math.max(1, Number(e.target.value) || 1));
              setAdded(false);
            }}
          />
        </label>

        {sizeError && (
          <p className="error" data-testid="size-required-error">
            Selecione um tamanho
          </p>
        )}
        {stockError && (
          <p className="error" data-testid="stock-error">
            Estoque insuficiente para este tamanho
          </p>
        )}

        <div className="product-actions">
          <button
            type="button"
            className={'btn primary' + (canAdd ? '' : ' is-disabled')}
            data-testid="add-to-cart-button"
            aria-disabled={!canAdd}
            onClick={handleAdd}
          >
            Adicionar ao carrinho
          </button>
          <button
            type="button"
            className="btn link"
            data-testid="go-to-cart"
            onClick={() => navigate('/carrinho')}
          >
            Ir para o carrinho
          </button>
        </div>

        {added && (
          <p className="success" data-testid="added-message">
            Produto adicionado ao carrinho!
          </p>
        )}
      </div>
    </section>
  );
}
