import gsap from 'gsap';

export function animateTicketOpening(ticketEl, onComplete) {
  if (!ticketEl) {
    onComplete?.();
    return;
  }
  const main = ticketEl.querySelector('.ticket-main');
  const stub = ticketEl.querySelector('.ticket-stub');
  const tl = gsap.timeline({ onComplete });

  tl.to(ticketEl, {
    scale: 1.04,
    duration: 0.28,
    ease: 'power2.out',
  })
    .to(
      stub,
      {
        x: 68,
        y: 16,
        rotate: 16,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.inOut',
      },
      '+=0.08'
    )
    .to(
      main,
      {
        scale: 1.08,
        y: -18,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.inOut',
      },
      '<0.1'
    );
}

export function shakeElement(el) {
  if (!el) return;
  gsap.fromTo(
    el,
    { x: 0 },
    {
      x: 0,
      keyframes: [
        { x: -12, duration: 0.06 },
        { x: 11, duration: 0.06 },
        { x: -9, duration: 0.06 },
        { x: 7, duration: 0.06 },
        { x: -4, duration: 0.05 },
        { x: 0, duration: 0.05 },
      ],
      ease: 'power2.out',
    }
  );
}

export function staggerPolaroids(containerEl) {
  if (!containerEl) return;
  const cards = containerEl.querySelectorAll('.polaroid-card');
  if (!cards.length) return;
  gsap.fromTo(
    cards,
    { opacity: 0, y: 38, scale: 0.94 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.78,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    }
  );
}
