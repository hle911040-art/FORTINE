import { WORLD, GameStore, MapEngine, renderUI } from './game.js';

const canvas = document.getElementById('map-canvas');
const uiLayer = document.getElementById('ui-layer');

const store = new GameStore();
const map = new MapEngine(canvas, store);

map.resize();
map.bindInput();
store.subscribe(() => renderUI(uiLayer, store));
renderUI(uiLayer, store);

window.addEventListener('resize', () => map.resize());
window.setInterval(() => store.tickDay(), WORLD.dayIntervalMs);

(function frame() {
  map.update();
  map.draw();
  window.requestAnimationFrame(frame);
})();
