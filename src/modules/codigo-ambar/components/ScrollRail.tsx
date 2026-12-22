import React, { useEffect, useState } from 'react';

/**
 * Barrita delgada bajo una tira horizontal para que se note que se puede deslizar.
 * No usa la barra del navegador: iPhone/Android la esconden hasta que el usuario desliza.
 * Si todo cabe (no hay nada que deslizar), no se dibuja.
 */
export const ScrollRail: React.FC<{
  targetRef: React.RefObject<HTMLElement | null>;
  className?: string;
}> = ({ targetRef, className = '' }) => {
  const [rail, setRail] = useState({ width: 1, left: 0 });

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    const update = () => {
      const { scrollWidth, clientWidth, scrollLeft } = el;
      if (scrollWidth <= clientWidth + 2) {
        setRail({ width: 1, left: 0 });
        return;
      }
      const width = clientWidth / scrollWidth;
      const left = (scrollLeft / (scrollWidth - clientWidth)) * (1 - width);
      setRail({ width, left: Math.min(Math.max(left, 0), 1 - width) });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [targetRef]);

  if (rail.width >= 1) return null;

  return (
    <div aria-hidden="true" className={`mx-auto mt-2 h-[3px] w-24 overflow-hidden rounded-full bg-[#E5E7EB] ${className}`}>
      <div
        className="h-full rounded-full bg-[#F59E0B] transition-[margin] duration-150 ease-out"
        style={{ width: `${rail.width * 100}%`, marginLeft: `${rail.left * 100}%` }}
      />
    </div>
  );
};
