import { useMemo } from 'react';
import { Heart } from 'lucide-react';

export default function FloatingHearts({ count = 14 }) {
  const hearts = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${6 + ((i * 89) % 88)}%`,
      size: 12 + (i % 4) * 5,
      duration: `${9 + (i % 5) * 2.2}s`,
      delay: `${(i * 0.9) % 7}s`,
      drift: `${i % 2 === 0 ? '' : '-'}${18 + (i % 4) * 14}px`,
      color: i % 3 === 0 ? '#f3d98b' : i % 3 === 1 ? '#f28ca8' : '#cbb7f5',
    }));
  }, [count]);

  return (
    <div className="floating-hearts-layer" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart"
          style={{
            left: h.left,
            animationDuration: h.duration,
            animationDelay: h.delay,
            '--drift': h.drift,
            color: h.color,
          }}
        >
          <Heart size={h.size} fill="currentColor" strokeWidth={0} />
        </span>
      ))}
    </div>
  );
}
