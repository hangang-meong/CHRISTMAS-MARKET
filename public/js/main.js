import { Game } from './game.js';

const start = async () => {
  try { await Promise.race([document.fonts && document.fonts.load('700 20px "Grenze Gotisch"'), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  const g = new Game(document.getElementById('game'));
  window.__domnacht = g; // handy for debugging and automated tests
  g.start();
};
start();
