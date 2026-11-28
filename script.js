const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const colorInput = document.getElementById('color');
const sizeInput = document.getElementById('size');

const buttons = {
  draw: document.getElementById('draw'),
  erase: document.getElementById('erase'),
  stamp: document.getElementById('stamp'),
};

let mode = 'draw';
let drawing = false;
let history = [];   

ctx.lineCap = 'round';
ctx.lineJoin = 'round';

function setMode(newMode) {
  mode = newMode;
  for (const name in buttons) {
    buttons[name].classList.toggle('active', name === mode);
  }
}

function saveState() {
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function drawStamp(x, y) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = colorInput.value;
  ctx.font = `${sizeInput.value * 3 + 20}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', x, y);
}

function startDraw(e) {
  const { x, y } = getPos(e);
  saveState();

  if (mode === 'stamp') {
    drawStamp(x, y);
    return;
  }

  drawing = true;
  ctx.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = colorInput.value;
  ctx.lineWidth = sizeInput.value;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y);
  ctx.stroke();
}

function moveDraw(e) {
  if (!drawing) return;
  const { x, y } = getPos(e);
  ctx.lineTo(x, y);
  ctx.stroke();
}

function stopDraw() {
  drawing = false;
}

function undo() {
  if (history.length > 0) {
    ctx.putImageData(history.pop(), 0, 0);
  }
}

function clean() {
  saveState();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', moveDraw);
window.addEventListener('mouseup', stopDraw);

buttons.draw.addEventListener('click', () => setMode('draw'));
buttons.erase.addEventListener('click', () => setMode('erase'));
buttons.stamp.addEventListener('click', () => setMode('stamp'));
document.getElementById('undo').addEventListener('click', undo);
document.getElementById('clean').addEventListener('click', clean);