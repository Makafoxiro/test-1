const balanceEl = document.getElementById('balance');
const betInput = document.getElementById('betAmount');
const colorBtns = document.querySelectorAll('.color-btn');
const spinBtn = document.getElementById('spinBtn');
const resultEl = document.getElementById('result');
const track = document.getElementById('stripTrack');

let balance = 100;
let selectedColor = null;
let selectedMultiplier = 2;
let isSpinning = false;
let currentOffset = 0;

const CELL_WIDTH = 130;
const CELL_GAP = 16;
const CELL_STEP = CELL_WIDTH + CELL_GAP;
const CHANCES = { red: 47, black: 47, green: 6 };
const MULTIPLIERS = { red: 2, black: 2, green: 14 };

function updateBalance() {
  balanceEl.textContent = `Баланс: ${balance}`;
}

function generateCells(count) {
  const cells = [];
  for (let i = 0; i < count; i++) {
    const r = Math.random() * 100;
    let color;
    if (r < CHANCES.red) {
      color = 'red';
    } else if (r < CHANCES.red + CHANCES.black) {
      color = 'black';
    } else {
      color = 'green';
    }
    cells.push({ color });
  }
  return cells;
}

function renderTrack(cells) {
  track.innerHTML = '';
  cells.forEach(cell => {
    const div = document.createElement('div');
    div.className = `strip-cell ${cell.color}`;
    const label =
      cell.color === 'red' ? 'RED' : cell.color === 'black' ? 'BLACK' : 'GREEN';
    div.textContent = label;
    track.appendChild(div);
  });
}

const baseCells = generateCells(500);
const allCells = [...baseCells, ...baseCells, ...baseCells];
renderTrack(allCells);

colorBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    colorBtns.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedColor = btn.dataset.color;
    selectedMultiplier = parseInt(btn.dataset.mult, 10);
  });
});

function pickWinColor() {
  const r = Math.random() * 100;
  if (r < CHANCES.red) return 'red';
  if (r < CHANCES.red + CHANCES.black) return 'black';
  return 'green';
}

function cellColorNameRu(c) {
  return { red: 'Красный', black: 'Черный', green: 'Зеленый' }[c];
}

function showResult(text, color) {
  resultEl.textContent = text;
  resultEl.style.color = color;
}

spinBtn.addEventListener('click', () => {
  if (isSpinning) return;

  const bet = parseInt(betInput.value, 10);
  if (!selectedColor) {
    showResult('Выберите цвет', '#ef4444');
    return;
  }
  if (!bet || bet < 1) {
    showResult('Введите ставку', '#ef4444');
    return;
  }
  if (bet > balance) {
    showResult('Недостаточно монет', '#ef4444');
    return;
  }

  balance -= bet;
  updateBalance();
  isSpinning = true;
  spinBtn.disabled = true;
  spinBtn.textContent = 'Крутится...';
  resultEl.textContent = '';
  resultEl.style.color = '#e8e8ea';

  const winColor = pickWinColor();

  const containerWidth = 700;
  const centerOffset = containerWidth / 2 - CELL_WIDTH / 2;
  const currentIndexUnderPointer = Math.round(
    (currentOffset + centerOffset) / CELL_STEP
  );

  let targetIndex = null;
  for (let offset = 150; offset < 1400; offset++) {
    const idx = currentIndexUnderPointer + offset;
    if (allCells[idx] && allCells[idx].color === winColor) {
      targetIndex = idx;
      break;
    }
  }

  if (targetIndex === null) {
    for (let offset = 150; offset < allCells.length; offset++) {
      const idx = currentIndexUnderPointer + offset;
      if (allCells[idx] && allCells[idx].color === winColor) {
        targetIndex = idx;
        break;
      }
    }
  }

  const targetOffset = targetIndex * CELL_STEP - centerOffset;
  const duration = 3600 + Math.random() * 1400;

  track.style.transition = `transform ${duration}ms cubic-bezier(0.05, 0, 0.2, 1)`;
  track.style.transform = `translateX(-${targetOffset}px)`;
  currentOffset = targetOffset;

  setTimeout(() => {
    isSpinning = false;
    spinBtn.disabled = false;
    spinBtn.textContent = 'Запустить';

    const won = winColor === selectedColor;
    if (won) {
      const win = bet * selectedMultiplier;
      balance += win;
      updateBalance();
      const winColorCss =
        winColor === 'green' ? '#a78bfa' : winColor === 'red' ? '#f87171' : '#e5e7eb';
      showResult(
        `Выпал ${cellColorNameRu(winColor)}! Выигрыш ×${selectedMultiplier} = ${win} монет`,
        winColorCss
      );
    } else {
      showResult(`Выпал ${cellColorNameRu(winColor)}. Ставка ${bet} потеряна`, '#ef4444');
    }
  }, duration + 60);
});

updateBalance();