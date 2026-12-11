import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * 0 → 1 as the element scrolls through the viewport: 0 when its top reaches the
 * top of the screen, 1 when its bottom reaches the bottom. Used by pinned
 * (sticky) scroll sections.
 */
export function useScrollProgress(ref) {
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const value = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 1;
      setProgress((prev) => (Math.abs(prev - value) > 0.001 ? value : prev));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [ref]);

  return progress;
}

/** True once the element has scrolled into view (fires once). */
export function useInView(options = { threshold: 0.3 }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, inView];
}

// Elements that fade up as they scroll into view, site-wide.
const REVEAL_SELECTOR = [
  '.section-head',
  '.card',
  '.product',
  '.service-cell',
  '.feature-cell',
  '.post-card',
  '.project-item',
  '.request-strip',
  '.marquee-band',
  '.cta-dark > *',
  '.empty',
  '.design',
  '.tile',
].join(',');

/** Soft glow that follows the pointer across .tile elements. */
export function useTileSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined;
    const onMove = (e) => {
      const tile = e.target.closest?.('.tile');
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--sx', `${e.clientX - r.left}px`);
      tile.style.setProperty('--sy', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

/**
 * Adds a scroll-triggered fade-up to cards and section headings. Works on
 * content that loads later too (watches the DOM). Siblings are staggered.
 */
export function useRevealOnScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return undefined;
    const root = document.documentElement;
    root.classList.add('js-reveal');

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          el.classList.add('is-visible');
          const delay = Number(el.style.getPropertyValue('--i') || 0) * 70;
          // Hand the element back to its normal hover transitions afterwards.
          setTimeout(() => el.classList.remove('reveal', 'is-visible'), 1500 + delay);
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
    );

    const seen = new WeakSet();
    const scan = () => {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        if (seen.has(el) || el.closest('.showcase, .story')) return;
        seen.add(el);
        // Already on screen when first seen (e.g. hero area): leave it alone.
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) return;
        const index = [...el.parentElement.children].indexOf(el) % 6;
        el.style.setProperty('--i', String(index));
        el.classList.add('reveal');
        io.observe(el);
      });
    };

    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}
