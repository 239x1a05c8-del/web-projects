// Premium Snake Game JavaScript
// Controls game logic, rendering, input, and sound effects.

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreValue = document.getElementById('score-value');
const highScoreValue = document.getElementById('high-score-value');
const levelValue = document.getElementById('level-value');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resumeBtn = document.getElementById('resume-btn');
const restartBtn = document.getElementById('restart-btn');
const muteBtn = document.getElementById('mute-btn');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreSpan = document.getElementById('final-score');
const finalHighScoreSpan = document.getElementById('final-high-score');
const playAgainBtn = document.getElementById('play-again-btn');
const countdownDisplay = document.getElementById('countdown-display');
const loadingScreen = document.getElementById('loading-screen');

// Configuration constants
const CELL_SIZE = 20;
const GRID_COUNT = 20;
const CANVAS_SIZE = CELL_SIZE * GRID_COUNT;
const INITIAL_SPEED = 160; // milliseconds per move
const MIN_SPEED = 80;
const SPEED_STEP = 8;
const LEVEL_STEP = 50; // points per level

// Game state variables
let snake = [];
let food = { x: 0, y: 0 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let level = 1;
let highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
let speed = INITIAL_SPEED;
let gameRunning = false;
let gamePaused = false;
let gameOver = false;
let countdownActive = false;
let countdownValue = 3;
let lastFrameTime = 0;
let audioContext = null;
let isMuted = false;
let countdownTimer = null;

// Initialize audio context on first user interaction
function initAudio() {
  if (audioContext) return;
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  } catch (error) {
    console.warn('Audio context not supported:', error);
  }
}

// Play a short tone for sound effects
function playTone(frequency, duration, type = 'sine') {
  if (isMuted || !audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gainNode.gain.value = 0.18;

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

// Play event sounds
function playSound(event) {
  initAudio();
  if (isMuted) return;

  switch (event) {
    case 'eat':
      playTone(880, 0.08, 'triangle');
      break;
    case 'button':
      playTone(520, 0.06, 'sine');
      break;
    case 'gameover':
      playTone(180, 0.35, 'square');
      break;
    case 'countdown':
      playTone(660, 0.08, 'triangle');
      break;
    default:
      break;
  }
}

// Create initial snake and food positions
function resetGameState() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  level = 1;
  speed = INITIAL_SPEED;
  gameRunning = false;
  gamePaused = false;
  gameOver = false;
  countdownActive = false;
  countdownValue = 3;
  placeFood();
  updateUI();
  hideGameOver();
}

// Place food in an empty tile not occupied by the snake
function placeFood() {
  let validPosition = false;
  while (!validPosition) {
    const x = Math.floor(Math.random() * GRID_COUNT);
    const y = Math.floor(Math.random() * GRID_COUNT);
    validPosition = !snake.some(segment => segment.x === x && segment.y === y);
    if (validPosition) {
      food = { x, y };
    }
  }
}

// Start the countdown before the game begins
function startCountdown() {
  if (gameRunning || countdownActive) return;
  countdownActive = true;
  countdownValue = 3;
  countdownDisplay.textContent = countdownValue;
  countdownDisplay.parentElement.classList.remove('hidden');
  playSound('countdown');

  countdownTimer = setInterval(() => {
    countdownValue -= 1;
    if (countdownValue <= 0) {
      clearInterval(countdownTimer);
      countdownActive = false;
      countdownDisplay.parentElement.classList.add('hidden');
      startGameLoop();
    } else {
      countdownDisplay.textContent = countdownValue;
      playSound('countdown');
    }
  }, 1000);
}

// Start the game loop
function startGameLoop() {
  if (gameOver) return;
  gameRunning = true;
  gamePaused = false;
  updateButtons();
  requestAnimationFrame(gameLoop);
}

// Pause or resume the game
function togglePause() {
  if (!gameRunning || countdownActive) return;
  gamePaused = !gamePaused;
  updateButtons();
  playSound('button');
}

// Restart the game completely
function restartGame() {
  playSound('button');
  clearInterval(countdownTimer);
  resetGameState();
  startCountdown();
}

// Handle keyboard input for movement and controls
function handleKeyDown(event) {
  const key = event.key;
  initAudio();

  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(key)) {
    event.preventDefault();

    const directionMap = {
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      w: { x: 0, y: -1 },
      W: { x: 0, y: -1 },
      s: { x: 0, y: 1 },
      S: { x: 0, y: 1 },
      a: { x: -1, y: 0 },
      A: { x: -1, y: 0 },
      d: { x: 1, y: 0 },
      D: { x: 1, y: 0 }
    };

    const requested = directionMap[key];

    // Prevent immediate reverse direction
    if (requested.x === -direction.x && requested.y === -direction.y) return;
    nextDirection = requested;
  }
}

// Check collisions with walls or self
function detectCollision(head) {
  if (head.x < 0 || head.x >= GRID_COUNT || head.y < 0 || head.y >= GRID_COUNT) {
    return true;
  }

  return snake.some((segment, index) => index > 0 && segment.x === head.x && segment.y === head.y);
}

// Advance the snake position and update game state
function updateGame() {
  const newHead = {
    x: snake[0].x + nextDirection.x,
    y: snake[0].y + nextDirection.y
  };

  // Prevent reverse direction after first move
  direction = { ...nextDirection };

  if (detectCollision(newHead)) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    score += 10;
    playSound('eat');
    placeFood();
    updateLevelSpeed();
  } else {
    snake.pop();
  }

  updateUI();
}

// Increase level and speed based on score thresholds
function updateLevelSpeed() {
  const newLevel = Math.floor(score / LEVEL_STEP) + 1;
  if (newLevel > level) {
    level = newLevel;
    speed = Math.max(MIN_SPEED, INITIAL_SPEED - (level - 1) * SPEED_STEP);
  }
}

// End the game and show overlay
function endGame() {
  gameRunning = false;
  gamePaused = false;
  gameOver = true;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem('snakeHighScore', highScore);
  }

  finalScoreSpan.textContent = score;
  finalHighScoreSpan.textContent = highScore;
  highScoreValue.textContent = highScore;
  gameOverScreen.classList.remove('hidden');
  playSound('gameover');
  updateButtons();
}

// Draw the game board, grid, food, and snake
function render() {
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Background glow
  ctx.fillStyle = '#06111f';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Draw grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= CANVAS_SIZE; x += CELL_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_SIZE);
    ctx.stroke();
  }
  for (let y = 0; y <= CANVAS_SIZE; y += CELL_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_SIZE, y);
    ctx.stroke();
  }

  // Draw glowing food
  ctx.fillStyle = 'rgba(255, 77, 166, 0.95)';
  ctx.shadowColor = 'rgba(255, 77, 166, 0.8)';
  ctx.shadowBlur = 18;
  ctx.fillRect(food.x * CELL_SIZE + 4, food.y * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8);
  ctx.shadowBlur = 0;

  // Draw snake body segments
  snake.forEach((segment, index) => {
    const x = segment.x * CELL_SIZE;
    const y = segment.y * CELL_SIZE;
    const isHead = index === 0;

    if (isHead) {
      // Snake head with distinct glow
      ctx.fillStyle = '#64d3ff';
      ctx.shadowColor = 'rgba(100, 211, 255, 0.9)';
      ctx.shadowBlur = 16;
      ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);

      // Draw eyes
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#05070d';
      ctx.fillRect(x + 5, y + 7, 4, 4);
      ctx.fillRect(x + 11, y + 7, 4, 4);
    } else {
      ctx.fillStyle = '#18c291';
      ctx.shadowColor = 'rgba(24, 194, 145, 0.5)';
      ctx.shadowBlur = 12;
      ctx.fillRect(x + 3, y + 3, CELL_SIZE - 6, CELL_SIZE - 6);
    }
  });

  ctx.shadowBlur = 0;
}

// Game animation loop
function gameLoop(timestamp) {
  if (!runningFrame) {
    runningFrame = true;
  }

  if (gameRunning && !gamePaused && !countdownActive) {
    if (timestamp - lastFrameTime >= speed) {
      updateGame();
      render();
      lastFrameTime = timestamp;
    }
  } else {
    render();
  }

  requestAnimationFrame(gameLoop);
}

let runningFrame = false;

// Update scoreboard UI
function updateUI() {
  scoreValue.textContent = score;
  highScoreValue.textContent = highScore;
  levelValue.textContent = level;
}

// Update button enable/disable states
function updateButtons() {
  startBtn.disabled = gameRunning || countdownActive;
  pauseBtn.disabled = !gameRunning || gamePaused || countdownActive;
  resumeBtn.disabled = !gameRunning || !gamePaused || countdownActive;
  restartBtn.disabled = false;
}

// Hide game over overlay
function hideGameOver() {
  gameOverScreen.classList.add('hidden');
}

// Mute or unmute sounds
function toggleMute() {
  isMuted = !isMuted;
  muteBtn.textContent = isMuted ? '🔇' : '🔊';
  playSound('button');
}

// Start button handler
function handleStart() {
  playSound('button');
  if (!gameRunning && !countdownActive) {
    resetGameState();
    startCountdown();
  }
}

// Resume button handler
function handleResume() {
  if (gameRunning && gamePaused) {
    playSound('button');
    gamePaused = false;
    updateButtons();
  }
}

// Play again button handler
function handlePlayAgain() {
  playSound('button');
  hideGameOver();
  resetGameState();
  startCountdown();
}

// Initialize default state and event listeners
function initialize() {
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  resetGameState();
  updateButtons();
  requestAnimationFrame(gameLoop);

  window.addEventListener('keydown', handleKeyDown);
  startBtn.addEventListener('click', handleStart);
  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', handleResume);
  restartBtn.addEventListener('click', () => {
    playSound('button');
    resetGameState();
    startCountdown();
  });
  muteBtn.addEventListener('click', toggleMute);
  playAgainBtn.addEventListener('click', handlePlayAgain);

  // Remove loading overlay once the page is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => loadingScreen.classList.add('hidden'), 600);
    });
  } else {
    setTimeout(() => loadingScreen.classList.add('hidden'), 600);
  }
}

initialize();