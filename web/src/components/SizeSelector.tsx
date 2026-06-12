import type { SizeStock } from '../types';

interface Props {
  sizes: SizeStock[];
  selected: number | null;
  onSelect: (size: number) => void;
}

/**
 * Grade de tamanhos. Cada tamanho vira um botao; tamanhos esgotados
 * (stock 0) ficam desabilitados e marcados para a automacao.
 */
export default function SizeSelector({ sizes, selected, onSelect }: Props) {
  return (
    <div className="size-selector" data-testid="size-selector">
      {sizes.map((s) => {
        const soldOut = s.stock <= 0;
        const isSelected = selected === s.size;
        return (
          <button
            key={s.size}
            type="button"
            className={
              'size-option' +
              (isSelected ? ' selected' : '') +
              (soldOut ? ' sold-out' : '')
            }
            data-testid={`size-option-${s.size}`}
            data-disabled={soldOut ? 'true' : 'false'}
            aria-disabled={soldOut ? 'true' : 'false'}
            aria-pressed={isSelected}
            disabled={soldOut}
            title={soldOut ? 'Tamanho esgotado' : `Tamanho ${s.size}`}
            onClick={() => {
              if (!soldOut) onSelect(s.size);
            }}
          >
            <span className="size-number">{s.size}</span>
            {soldOut && <span className="size-soldout-label">esgotado</span>}
          </button>
        );
      })}
    </div>
  );
}
