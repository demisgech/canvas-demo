# Snake Game with Animated Star Background (Canvas)

This project is a classic Snake game built using HTML5 Canvas and JavaScript, enhanced with an animated starry background. The game logic, rendering, input handling, and background animation are all implemented from scratch without external libraries.

---

## Features

- Animated star background
- Classic Snake gameplay
- Grid-based movement
- Food generation and scoring system
- Pause and resume support
- Automatic restart after Game Over
- Clean separation of logic (Game, Snake, Renderer, Background)

---

## Project Structure

```
index.html        → HTML layout
style.css         → Styling and layout
index.js          → Game logic and background animation
```

---

## Star Background System

### `StarBackground` class

This class renders a full-screen animated star field behind the game.

### How it works

- Uses a dedicated background canvas
- Randomly generates stars with position, radius, and transparency
- Stars twinkle by smoothly increasing and decreasing opacity
- Animation is driven by `requestAnimationFrame`

### Key methods

- `createStars()` – Initializes star positions and properties
- `drawSky()` – Paints a black background
- `drawStars()` – Draws stars with varying opacity
- `animate()` – Updates star alpha values and redraws every frame

The background animation runs independently from the game loop.

---

## Game Constants and Enums

### Direction

Defines movement directions:

```
Up, Right, Down, Left
```

### GameState

Controls the game lifecycle:

```
Running, Paused, GameOver
```

---

## Grid System

### `getGrid()`

Defines the game grid size and cell dimensions.

```
GRID_SIZE = 20
CELL = canvasWidth / GRID_SIZE
```

This ensures consistent movement and rendering across the canvas.

---

## Snake Logic

### `Snake` class

Manages the snake’s body, movement, and collision detection.

### Responsibilities

- Store body segments
- Move in the current direction
- Prevent instant reverse movement
- Detect self-collisions

### Important methods

- `setDirection()` – Validates and updates the next direction
- `move()` – Creates a new head based on direction
- `shrink()` – Removes the tail segment
- `hitsSelf()` – Checks collision with its own body

Note:
The `grow()` method is intentionally empty. The snake grows by not shrinking when food is eaten.

---

## Food System

### `Food` class

Handles food generation and placement.

### How it works

- Randomly generates food inside the grid
- Ensures food never spawns on the snake
- Regenerates after being eaten

---

## Rendering Layer

### `Renderer` class

Responsible only for rendering visuals, not game logic.

### Draws

- Grid lines
- Snake head and body
- Food as a circle

This separation keeps the code modular and easy to maintain.

---

## Game Controller

### `Game` class

Acts as the main controller for the game.

### Responsibilities

- Initialize all game objects
- Manage the game loop
- Detect collisions
- Update score
- Handle pause, resume, and restart logic

### Game Loop

1. Move the snake
2. Check wall and self collisions
3. Check food collision
4. Update score
5. Render the new state

### Timing

- Uses `setInterval()` with a tick rate of 120 ms
- Automatically restarts after 2 seconds on Game Over

---

## Controls

| Key        | Action         |
| ---------- | -------------- |
| Arrow Keys | Move snake     |
| Space      | Pause / Resume |

---

## HTML Layout

- Background canvas for stars
- Foreground canvas for the game
- Score displayed below the canvas

Both canvases are layered using CSS `z-index`.

---

## Styling

- Fullscreen black background
- Centered game layout
- Fixed background canvas
- Clean and responsive design

---

## Game Flow

1. Star background starts animating immediately
2. Game initializes in paused state
3. Player presses arrow keys to move
4. Snake eats food and score increases
5. Collision triggers Game Over and automatic restart

---

## Summary

This project demonstrates:

- Canvas-based animation
- Game loop design
- Object-oriented JavaScript
- Separation of concerns
- Real-time rendering and input handling

