import { useEffect, useRef } from 'react';

export function useHomeMotion() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current; if (!element) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const draw = () => {
      frame = 0;
      element.style.setProperty('--scroll-depth', `${media.matches ? 0 : Math.min(scrollY * 0.12, 90)}px`);
      element.style.setProperty('--scroll-progress', `${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))}`);
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const move = (event: PointerEvent) => {
      if (media.matches || event.pointerType !== 'mouse') return;
      element.style.setProperty('--mouse-x', `${(event.clientX / innerWidth - 0.5) * 16}px`);
      element.style.setProperty('--mouse-y', `${(event.clientY / innerHeight - 0.5) * 12}px`);
    };
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: 0.12 });
    element.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
    element.classList.add('motion-ready'); draw();
    window.addEventListener('scroll', scroll, { passive: true }); element.addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', scroll); element.removeEventListener('pointermove', move); };
  }, []);
  return root;
}