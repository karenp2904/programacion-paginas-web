const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

// Ajustar para pantallas HiDPI
function resizeForDPR() {
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth;
  const cssH = canvas.clientHeight;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
resizeForDPR();
window.addEventListener('resize', () => { resizeForDPR(); draw(); });

// Propiedades del tablero
const grid = { size: 20, color: '#e6e6e8' };
const outer = { padding: 40 };

// Estado del rectángulo amarillo
const rect = { x: 360, y: 170, width: 300, height: 220, minW: 40, minH: 40 };
const handle = { size: 12 };

let dragging = false;
let resizing = false;
let dragStart = { x:0, y:0 };
let rectStart = { x:0, y:0, width:0, height:0 };

function getPointerPos(e) {
  const r = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: clientX - r.left, y: clientY - r.top };
}

function clear() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
}

function drawGrid() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = grid.color;
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += grid.size) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
  }
  for (let y = 0; y <= h; y += grid.size) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

function drawOuterDashed() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const x = outer.padding;
  const y = outer.padding;
  const W = w - outer.padding*2;
  const H = h - outer.padding*2;

  ctx.save();
  ctx.setLineDash([8,6]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#bfc7cc';
  ctx.strokeRect(x + 1, y + 1, W - 2, H - 2);
  ctx.restore();
}

function drawYellowRect() {
  ctx.save();
  ctx.fillStyle = '#FFEB66';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#f0c400';
  ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.width - 1, rect.height - 1);

  ctx.fillStyle = '#f9b800';
  ctx.fillRect(rect.x + rect.width - handle.size/2, rect.y + rect.height - handle.size/2, handle.size, handle.size);

  ctx.fillStyle = '#f0c400';
  const midTopX = rect.x + rect.width/2 - 12;
  ctx.fillRect(midTopX, rect.y - 2, 24, 4);
  ctx.restore();
}

function updateCursor(pt) {
  const inRect = pt.x >= rect.x && pt.x <= rect.x + rect.width && pt.y >= rect.y && pt.y <= rect.y + rect.height;
  const hx = rect.x + rect.width - handle.size/2;
  const hy = rect.y + rect.height - handle.size/2;
  const onHandle = pt.x >= hx && pt.x <= hx + handle.size && pt.y >= hy && pt.y <= hy + handle.size;
  if (onHandle) canvas.classList.add('nwse'), canvas.classList.remove('move');
  else if (inRect) canvas.classList.add('move'), canvas.classList.remove('nwse');
  else canvas.classList.remove('move'), canvas.classList.remove('nwse');
}

function draw() {
  clear();
  drawGrid();
  drawOuterDashed();
  drawYellowRect();
}
draw();

/* Interacciones */
canvas.addEventListener('mousedown', (e) => {
  const p = getPointerPos(e);
  const hx = rect.x + rect.width - handle.size/2;
  const hy = rect.y + rect.height - handle.size/2;
  const onHandle = p.x >= hx && p.x <= hx + handle.size && p.y >= hy && p.y <= hy + handle.size;
  const inRect = p.x >= rect.x && p.x <= rect.x + rect.width && p.y >= rect.y && p.y <= rect.y + rect.height;

  if (onHandle) {
    resizing = true;
    rectStart = { width: rect.width, height: rect.height };
    dragStart = { x: p.x, y: p.y };
  } else if (inRect) {
    dragging = true;
    rectStart = { x: rect.x, y: rect.y };
    dragStart = { x: p.x, y: p.y };
  }
  updateCursor(p);
});

window.addEventListener('mousemove', (e) => {
  const p = getPointerPos(e);
  updateCursor(p);

  if (dragging) {
    const dx = p.x - dragStart.x;
    const dy = p.y - dragStart.y;
    rect.x = rectStart.x + dx;
    rect.y = rectStart.y + dy;
    const minX = outer.padding;
    const minY = outer.padding;
    const maxX = canvas.clientWidth - outer.padding - rect.width;
    const maxY = canvas.clientHeight - outer.padding - rect.height;
    rect.x = Math.max(minX, Math.min(maxX, rect.x));
    rect.y = Math.max(minY, Math.min(maxY, rect.y));
    draw();
  } else if (resizing) {
    const dx = p.x - dragStart.x;
    const dy = p.y - dragStart.y;
    rect.width = Math.max(rect.minW, rectStart.width + dx);
    rect.height = Math.max(rect.minH, rectStart.height + dy);
    rect.width = Math.min(rect.width, canvas.clientWidth - outer.padding - rect.x);
    rect.height = Math.min(rect.height, canvas.clientHeight - outer.padding - rect.y);
    draw();
  }
});

window.addEventListener('mouseup', () => {
  dragging = false;
  resizing = false;
});

// centrar rectángulo al inicio
function centerRect() {
  rect.x = Math.round((canvas.clientWidth - rect.width)/2);
  rect.y = Math.round((canvas.clientHeight - rect.height)/2);
  draw();
}
centerRect();
