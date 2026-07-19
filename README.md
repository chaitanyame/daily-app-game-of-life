# Conway's Game of Life

A self-contained, mobile-responsive implementation of Conway's Game of Life — a cellular automaton devised by mathematician John Conway.

## Features

- **Click/tap** to toggle cells alive or dead
- **Drag** to paint cells
- **Play/Pause** the simulation
- **Step** forward one generation at a time
- **Random** fill to start a new pattern
- **Clear** the grid
- **Speed slider** to control simulation speed (100ms–1000ms per tick)
- Toroidal (wrapping) grid — patterns that move off one edge re-enter from the opposite side

## How to Run

```bash
# Serve locally (requires Python 3)
python3 -m http.server 8765 --directory .
# Open http://localhost:8765 in your browser
```

## Rules

1. Any live cell with 2 or 3 neighbors survives
2. Any dead cell with exactly 3 neighbors becomes alive
3. All other cells die or stay dead

The grid starts seeded with a glider pattern on the top-left.
