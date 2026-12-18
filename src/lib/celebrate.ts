const COLORS = ['#f37021', '#81d8d0', '#0f1115', '#ffb083'];

/** A short burst of confetti for wins, records and the hidden bonus. Switched off when the visitor prefers less motion. */
export function celebrate(amount = 36) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // An open dialog covers the page, so the confetti has to fall inside it.
  const host = document.querySelector('dialog[open]') ?? document.body;
  const layer = document.createElement('div');
  layer.className = 'mk-confetti';
  layer.setAttribute('aria-hidden', 'true');
  host.appendChild(layer);
  const runs = Array.from({ length: amount }, (_, i) => {
    const bit = document.createElement('i');
    bit.style.background = COLORS[i % COLORS.length];
    if (i % 3 === 0) bit.style.borderRadius = '50%';
    layer.appendChild(bit);
    const angle = Math.random() * Math.PI * 2, reach = 120 + Math.random() * 260, x = Math.cos(angle) * reach, y = Math.sin(angle) * reach * 0.7 - 120;
    return bit.animate([
      { transform: 'translate(0, 0) scale(0.4)', opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(0.3, 0, 0.8, 0.6)' },
      { transform: `translate(${x * 1.25}px, ${y + 420}px) rotate(${Math.random() * 900}deg)`, opacity: 0 },
    ], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)', fill: 'forwards' }).finished;
  });
  void Promise.allSettled(runs).then(() => layer.remove());
}
