# Premium Sudoku Puzzle Generator

A fully interactive Sudoku puzzle generator and solver web application built with pure HTML, CSS, and JavaScript.

## Features

- **Puzzle Generation**: Automatically generates valid Sudoku puzzles with varying difficulty levels
- **Interactive Gameplay**: Click on cells to input numbers 1-9
- **Real-time Validation**: Highlights correct (green) and incorrect (red) entries
- **Prefilled Cells**: Fixed numbers that cannot be edited
- **Solution Checking**: Validates the entire puzzle and provides feedback
- **Reset Functionality**: Clears user inputs while keeping prefilled cells
- **New Game**: Generates a fresh puzzle instantly
- **Keyboard Navigation**: Use arrow keys to navigate between cells
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Premium UI**: Glassmorphism effects, smooth animations, and modern design
- **Success/Warning Messages**: Clear feedback for puzzle completion and errors

## Technologies Used

- HTML5
- CSS3 (with modern features like backdrop-filter)
- JavaScript (ES6+ with classes and modern syntax)

## File Structure

```
sudoku-generator/
├── index.html      # Main HTML structure
├── style.css       # Premium styling and responsive design
├── script.js       # Sudoku logic, generation, and interactions
└── README.md       # This documentation
```

## How to Run

1. Open `index.html` in a modern web browser
2. The application loads immediately with a generated puzzle
3. Use mouse or keyboard to fill in the empty cells
4. Click "Check Solution" to validate your answers
5. Use "Reset" to clear your inputs or "New Game" for a fresh puzzle

## Gameplay

- **Prefilled cells** (darker background) cannot be edited
- **Empty cells** accept numbers 1-9 only
- **Correct entries** turn green when checked
- **Incorrect entries** turn red when checked
- **Complete the puzzle** to see the success message

## Technical Details

- Uses backtracking algorithm for puzzle generation and solving
- Ensures all generated puzzles have unique solutions
- Implements proper Sudoku rules validation
- Responsive grid layout with correct 3x3 section borders
- Smooth CSS transitions and hover effects

## Browser Support

- Chrome 76+
- Firefox 70+
- Safari 12+
- Edge 79+

## Customization

The difficulty can be adjusted in the `generatePuzzle()` method by changing the `difficulty` parameter to 'easy', 'medium', or 'hard'. This affects how many cells are removed from the complete solution.