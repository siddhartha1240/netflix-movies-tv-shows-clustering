import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';

export default function AnimatedCounter({ value, decimals = 0, suffix = '', prefix = '' }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) return;
    const controls = animate(0, Number(value), {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString('en-US');

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
