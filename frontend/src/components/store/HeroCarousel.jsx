import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import ProductImage from "@/components/store/ProductImage";
import { formatPrice } from "@/lib/format";

const INTERVAL = 4500; // ms between automatic slides

// Auto-changing product slider. The arrows stay hidden until the slider is
// hovered (or focused with the keyboard); on touch screens, where there is no
// hover, they are always visible and you can also swipe.
export default function HeroCarousel({ items }) {
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const touchStartX = useRef(null);

  const go = useCallback((step) => setIndex((i) => (i + step + count) % count), [count]);

  // timer restarts after every slide change, so a manual click gets the full interval
  useEffect(() => {
    if (paused || reduceMotion || count < 2) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, reduceMotion, count, go]);

  if (count === 0) return null;

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  const arrowClass =
    "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-border " +
    "bg-background/85 shadow backdrop-blur transition-opacity duration-200 hover:bg-background " +
    "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured products"
      className="group relative h-72 overflow-hidden rounded-2xl border border-border md:h-96"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
    >
      {items.map((p, i) => {
        const active = i === index;
        // slides before the current one wait on the left, the others on the right
        const side = i < index ? "-translate-x-12" : "translate-x-12";
        return (
          <Link
            key={p.id}
            to={`/products/${p.slug}`}
            tabIndex={active ? 0 : -1}
            aria-hidden={!active}
            aria-label={`${p.name}, ${formatPrice(p.price)}`}
            className={`absolute inset-0 block transition-all duration-700 ease-out ${
              active ? "translate-x-0 opacity-100" : `pointer-events-none opacity-0 ${side}`
            }`}
          >
            <ProductImage
              src={p.images[0]}
              alt=""
              className={`h-full w-full transition-transform duration-700 ${active ? "group-hover:scale-105" : ""}`}
            />
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl bg-background/90 px-4 py-3 backdrop-blur">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{p.category}</p>
                <p className="truncate font-medium">{p.name}</p>
              </div>
              <p className="shrink-0 pl-3 font-semibold">{formatPrice(p.price)}</p>
            </div>
          </Link>
        );
      })}

      {count > 1 && (
        <>
          <button type="button" aria-label="Previous product" onClick={() => go(-1)} className={`${arrowClass} left-3`}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" aria-label="Next product" onClick={() => go(1)} className={`${arrowClass} right-3`}>
            <ChevronRight size={20} />
          </button>

          <div className="absolute inset-x-0 bottom-[5.5rem] z-10 flex justify-center gap-1.5">
            {items.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Show ${p.name}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`h-1.5 cursor-pointer rounded-full bg-background/80 shadow transition-all ${
                  i === index ? "w-6" : "w-1.5 opacity-70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
