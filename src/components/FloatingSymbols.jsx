import { useMemo } from 'react';

const SYMBOLS = ['📊', '📈', '📉', '🔢', '⊞', '∑', '÷', '×', '📐', '≈', '∝', '🥧', '▮', '◔', '∿', '⋰', '1', '2', '3', '5', '8', '%', '°'];

export default function FloatingSymbols() {
  const items = useMemo(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      symbol: SYMBOLS[i % SYMBOLS.length],
      left: `${(i * 5.5) % 100}%`,
      top: `${(i * 7 + 10) % 90}%`,
      delay: `${(i * 1.1) % 12}s`,
      duration: `${18 + (i % 8)}s`,
      size: `${2 + (i % 3) * 0.8}rem`,
    })), []);

  return (
    <div className="floating-numbers" aria-hidden="true">
      {items.map(item => (
        <span
          key={item.id}
          className="floating-number"
          style={{
            left: item.left,
            top: item.top,
            animationDelay: item.delay,
            animationDuration: item.duration,
            fontSize: item.size,
          }}
        >
          {item.symbol}
        </span>
      ))}
    </div>
  );
}
