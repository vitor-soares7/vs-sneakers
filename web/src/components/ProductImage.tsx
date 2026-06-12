import { useState } from 'react';
import { placeholderImage } from '../placeholder';

interface Props {
  src: string;
  name: string;
  brand: string;
  className?: string;
}

/**
 * Imagem de produto com fallback local. URLs de placeholder externas
 * (via.placeholder.com) estao fora do ar e ferem a premissa "sem internet em
 * runtime"; nesses casos usamos direto o SVG local — sem nenhuma chamada de
 * rede. Para qualquer outra URL, tentamos carregar e caimos no SVG no erro.
 */
export default function ProductImage({ src, name, brand, className }: Props) {
  const isExternalPlaceholder = /placeholder\.com/i.test(src);
  const [failed, setFailed] = useState(isExternalPlaceholder);

  const finalSrc = failed ? placeholderImage(name, brand) : src;

  return (
    <img
      src={finalSrc}
      alt={name}
      className={className}
      loading="lazy"
      onError={() => {
        if (!failed) setFailed(true);
      }}
    />
  );
}
