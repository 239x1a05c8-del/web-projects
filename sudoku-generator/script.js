// Sudoku Generator and Solver

class Sudoku {
  constructor() {
    this.grid = Array(9).fill().map(() => Array(9).fill(0));
    this.solution = Array(9).fill().map(() => Array(9).fill(0));
    this.prefilled = Array(9).fill().map(() => Array(9).fill(false));
  }

  // Check if a number can be placed at position (row, col)
  isValid(row, col, num) {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (this.grid[row][x] === num) return false;
    }

    // Check column
    for (let x = 0; x < 9; x++) {
      if (this.grid[x][col] === num) return false;
    }

    // Check 3x3 box
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (this.grid[boxRow + i][boxCol + j] === num) return false;
      }
    }

    return true;
  }

  // Solve the Sudoku using backtracking
  solve() {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (this.grid[row][col] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (this.isValid(row, col, num)) {
              this.grid[row][col] = num;
              if (this.solve()) {
                return true;
              }
              this.grid[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  // Generate a complete solved Sudoku
  generateSolution() {
    // Start with an empty grid
    this.grid = Array(9).fill().map(() => Array(9).fill(0));

    // Fill diagonal 3x3 boxes first (they don't affect each other)
    this.fillDiagonal();

    // Solve the rest
    this.solve();

    // Copy to solution
    this.solution = this.grid.map(row => [...row]);
  }

  // Fill the three diagonal 3x3 boxes
  fillDiagonal() {
    for (let box = 0; box < 9; box += 3) {
      this.fillBox(box, box);
    }
  }

  // Fill a 3x3 box
  fillBox(row, col) {
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    this.shuffle(nums);
    let idx = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        this.grid[row + i][col + j] = nums[idx++];
      }
    }
  }

  // Shuffle array
  shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  // Generate puzzle by removing cells from solution
  generatePuzzle(difficulty = 'medium') {
    this.generateSolution();

    // Copy solution to grid
    this.grid = this.solution.map(row => [...row]);

    // Reset prefilled
    this.prefilled = Array(9).fill().map(() => Array(9).fill(false));

    // Determine number of cells to remove based on difficulty
    let cellsToRemove;
    switch (difficulty) {
      case 'easy': cellsToRemove = 35; break;
      case 'medium': cellsToRemove = 45; break;
      case 'hard': cellsToRemove = 55; break;
      default: cellsToRemove = 45;
    }

    // Remove random cells
    const positions = [];
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        positions.push([i, j]);
      }
    }

    this.shuffle(positions);

    for (let i = 0; i < cellsToRemove; i++) {
      const [row, col] = positions[i];
      this.grid[row][col] = 0;
      this.prefilled[row][col] = false;
    }

    // Mark remaining cells as prefilled
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (this.grid[i][j] !== 0) {
          this.prefilled[i][j] = true;
        }
      }
    }
  }

  // Check if current grid is valid (no conflicts)
  isValidGrid() {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const num = this.grid[row][col];
        if (num !== 0) {
          // Temporarily remove number to check
          this.grid[row][col] = 0;
          if (!this.isValid(row, col, num)) {
            this.grid[row][col] = num; // Put back
            return false;
          }
          this.grid[row][col] = num; // Put back
        }
      }
    }
    return true;
  }

  // Check if puzzle is solved
  isSolved() {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (this.grid[i][j] !== this.solution[i][j]) {
          return false;
        }
      }
    }
    return true;
  }
}

// DOM elements
const sudokuGrid = document.getElementById('sudoku-grid');
const newGameBtn = document.getElementById('new-game-btn');
const checkBtn = document.getElementById('check-btn');
const resetBtn = document.getElementById('reset-btn');
const messageEl = document.getElementById('message');

// Global variables
let sudoku = new Sudoku();
let cells = [];

// Initialize the game
function init() {
  createGrid();
  generateNewGame();
}

// Create the Sudoku grid HTML
function createGrid() {
  sudokuGrid.innerHTML = '';
  cells = [];

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = row;
      cell.dataset.col = col;

      // Add thick borders for 3x3 sections
      if ((col + 1) % 3 === 0 && col < 8) cell.classList.add('thick-right');
      if ((row + 1) % 3 === 0 && row < 8) cell.classList.add('thick-bottom');

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.addEventListener('input', handleInput);
      input.addEventListener('keydown', handleKeydown);

      cell.appendChild(input);
      sudokuGrid.appendChild(cell);
      cells.push({ cell, input, row, col });
    }
  }
}

// Generate a new Sudoku puzzle
function generateNewGame() {
  sudoku.generatePuzzle('medium');
  updateGrid();
  clearMessage();
}

// Update the grid display
function updateGrid() {
  cells.forEach(({ cell, input, row, col }) => {
    const value = sudoku.grid[row][col];
    const isPrefilled = sudoku.prefilled[row][col];

    input.value = value || '';
    input.disabled = isPrefilled;
    cell.classList.toggle('prefilled', isPrefilled);
    cell.classList.remove('correct', 'incorrect');
  });
}

// Handle user input
function handleInput(e) {
  const input = e.target;
  const cell = input.parentElement;
  const row = parseInt(cell.dataset.row);
  const col = parseInt(cell.dataset.col);

  // Only allow 1-9
  const value = input.value.replace(/[^1-9]/g, '');
  input.value = value;

  // Update grid
  sudoku.grid[row][col] = value ? parseInt(value) : 0;

  // Clear validation classes
  cell.classList.remove('correct', 'incorrect');
}

// Handle keyboard input
function handleKeydown(e) {
  const input = e.target;
  const cell = input.parentElement;

  // Allow navigation with arrow keys
  if (e.key.startsWith('Arrow')) {
    e.preventDefault();
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    let newRow = row;
    let newCol = col;

    switch (e.key) {
      case 'ArrowUp': newRow = Math.max(0, row - 1); break;
      case 'ArrowDown': newRow = Math.min(8, row + 1); break;
      case 'ArrowLeft': newCol = Math.max(0, col - 1); break;
      case 'ArrowRight': newCol = Math.min(8, col + 1); break;
    }

    const newCell = cells.find(c => c.row === newRow && c.col === newCol);
    if (newCell) {
      newCell.input.focus();
      newCell.input.select();
    }
  }
}

// Check the current solution
function checkSolution() {
  let hasErrors = false;
  let isComplete = true;

  cells.forEach(({ cell, input, row, col }) => {
    const userValue = sudoku.grid[row][col];
    const correctValue = sudoku.solution[row][col];
    const isPrefilled = sudoku.prefilled[row][col];

    cell.classList.remove('correct', 'incorrect');

    if (!isPrefilled) {
      if (userValue === 0) {
        isComplete = false;
      } else if (userValue === correctValue) {
        cell.classList.add('correct');
      } else {
        cell.classList.add('incorrect');
        hasErrors = true;
      }
    }
  });

  if (hasErrors) {
    showMessage('Some numbers are incorrect. Try again!', 'error');
  } else if (isComplete) {
    showMessage('Congratulations! You solved the puzzle!', 'success');
  } else {
    showMessage('Good progress! Keep going.', 'warning');
  }
}

// Reset the puzzle
function resetPuzzle() {
  cells.forEach(({ cell, input, row, col }) => {
    if (!sudoku.prefilled[row][col]) {
      sudoku.grid[row][col] = 0;
      input.value = '';
      cell.classList.remove('correct', 'incorrect');
    }
  });
  clearMessage();
}

// Show message
function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
}

// Clear message
function clearMessage() {
  messageEl.textContent = '';
  messageEl.className = 'message';
}

// Event listeners
newGameBtn.addEventListener('click', generateNewGame);
checkBtn.addEventListener('click', checkSolution);
resetBtn.addEventListener('click', resetPuzzle);

// Initialize on load
document.addEventListener('DOMContentLoaded', init);