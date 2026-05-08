const barContainer = document.getElementById('bar-container');
const randomizeBtn = document.getElementById('randomize-btn');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const speedSlider = document.getElementById('speed-slider');
const speedValue = document.getElementById('speed-value');
const pivotValue = document.getElementById('pivot-value');
const statusText = document.getElementById('status-text');

let values = [];
let isSorting = false;
let originalValues = [];
let currentSpeed = getSpeedDelay(speedSlider.value);

function getSpeedDelay(value) {
  const speed = Number(value);
  if (speed <= 20) return 450;
  if (speed <= 40) return 320;
  if (speed <= 60) return 220;
  if (speed <= 80) return 130;
  return 50;
}

function updateSpeedLabel(value) {
  const numeric = Number(value);
  if (numeric <= 20) return 'Very Slow';
  if (numeric <= 40) return 'Slow';
  if (numeric <= 60) return 'Medium';
  if (numeric <= 80) return 'Fast';
  return 'Turbo';
}

function randomArray(length = 35, maxValue = 120) {
  return Array.from({ length }, () => Math.floor(Math.random() * maxValue) + 8);
}

function createBars(array) {
  barContainer.innerHTML = '';
  array.forEach((value) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = `${value * 3}px`;
    bar.dataset.value = value;
    barContainer.appendChild(bar);
  });
}

function setBarState(index, state) {
  const bar = barContainer.children[index];
  if (!bar) return;
  bar.classList.remove('pivot', 'compare', 'swap');
  if (state) bar.classList.add(state);
}

function markSorted(index) {
  const bar = barContainer.children[index];
  if (bar) {
    bar.classList.add('sorted');
    bar.classList.remove('pivot', 'compare', 'swap');
  }
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setStatus(message) {
  statusText.textContent = message;
}

function setPivot(value) {
  pivotValue.textContent = value !== null ? value : '—';
}

async function swap(i, j) {
  const barA = barContainer.children[i];
  const barB = barContainer.children[j];
  if (!barA || !barB) return;

  const tempHeight = barA.style.height;
  barA.style.height = barB.style.height;
  barB.style.height = tempHeight;

  const tempValue = barA.dataset.value;
  barA.dataset.value = barB.dataset.value;
  barB.dataset.value = tempValue;

  values[i] = Number(barA.dataset.value);
  values[j] = Number(barB.dataset.value);

  barA.classList.add('swap');
  barB.classList.add('swap');
  await sleep(currentSpeed);
  barA.classList.remove('swap');
  barB.classList.remove('swap');
}

async function partition(left, right) {
  const pivot = values[right];
  setPivot(pivot);
  setStatus(`Partitioning between ${left} and ${right}`);

  setBarState(right, 'pivot');
  let pivotIndex = left;

  for (let i = left; i < right; i += 1) {
    if (!isSorting) return pivotIndex;
    setBarState(i, 'compare');
    setStatus(`Comparing ${values[i]} with pivot ${pivot}`);
    await sleep(currentSpeed);

    if (values[i] < pivot) {
      await swap(i, pivotIndex);
      markSorted(pivotIndex);
      pivotIndex += 1;
    }

    setBarState(i, null);
  }

  await swap(pivotIndex, right);
  markSorted(pivotIndex);
  setBarState(right, null);
  return pivotIndex;
}

async function quickSort(left, right) {
  if (left >= right || !isSorting) return;
  setStatus(`Sorting range ${left}…${right}`);
  const pivotIndex = await partition(left, right);

  if (!isSorting) return;
  await quickSort(left, pivotIndex - 1);
  await quickSort(pivotIndex + 1, right);
}

async function startSort() {
  if (isSorting) return;
  isSorting = true;
  disableControls(true);
  setStatus('Starting quicksort...');
  await quickSort(0, values.length - 1);

  if (isSorting) {
    setStatus('Quicksort finished');
    setPivot(null);
    for (let i = 0; i < values.length; i += 1) {
      markSorted(i);
    }
  }

  isSorting = false;
  disableControls(false);
}

function disableControls(disabled) {
  randomizeBtn.disabled = disabled;
  startBtn.disabled = disabled;
  resetBtn.disabled = disabled;
  speedSlider.disabled = disabled;
  randomizeBtn.style.opacity = disabled ? '0.5' : '1';
  startBtn.style.opacity = disabled ? '0.5' : '1';
  resetBtn.style.opacity = disabled ? '0.5' : '1';
  speedSlider.style.opacity = disabled ? '0.5' : '1';
}

function resetArray() {
  values = [...originalValues];
  createBars(values);
  setStatus('Ready to sort');
  setPivot(null);
}

randomizeBtn.addEventListener('click', () => {
  values = randomArray();
  originalValues = [...values];
  createBars(values);
  setStatus('Array randomized');
  setPivot(null);
});

startBtn.addEventListener('click', startSort);
resetBtn.addEventListener('click', () => {
  if (isSorting) return;
  resetArray();
});

speedSlider.addEventListener('input', (event) => {
  const value = event.target.value;
  currentSpeed = getSpeedDelay(value);
  speedValue.textContent = updateSpeedLabel(value);
});

window.addEventListener('load', () => {
  values = randomArray();
  originalValues = [...values];
  createBars(values);
  speedValue.textContent = updateSpeedLabel(speedSlider.value);
});
