import confetti from 'canvas-confetti';

export function triggerCheckmate(winner: 'white' | 'black') {
  const duration = 3000;
  const end = Date.now() + duration;

  const colors = winner === 'white' 
    ? ['#c9a227', '#ffffff', '#f0d9b5'] 
    : ['#1a1a1a', '#444444', '#888888'];

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
}
