class StarBackground {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.stars = [];
    this.lastTime = 0;

    this.STAR_COUNT = 400;
    this.TWINKLE_SPEED = 0.001;

    this.resize();
    this.createStars();
    requestAnimationFrame((t) => this.animate(t));
  }

  createStars() {
    this.stars = [];
    for (let i = 0; i < this.STAR_COUNT; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        r: Math.random() * 2 + 0.2,
        alpha: Math.random(),
        alphaSpeed: Math.random() * this.TWINKLE_SPEED + this.TWINKLE_SPEED / 2,
      });
    }
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  drawSky() {
    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawStars() {
    this.ctx.fillStyle = "white";
    for (const s of this.stars) {
      this.ctx.globalAlpha = s.alpha;
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }

  animate(time) {
    const delta = time - this.lastTime;
    this.lastTime = time;

    this.drawSky();

    for (const s of this.stars) {
      s.alpha += s.alphaSpeed * delta;
      if (s.alpha <= 0 || s.alpha >= 1) {
        s.alphaSpeed *= -1;
      }
    }

    this.drawStars();
    requestAnimationFrame((t) => this.animate(t));
  }
}

const Direction = {
  Up: 0,
  Right: 1,
  Down: 2,
  Left: 3,
};

const GameState = {
  Running: 0,
  Paused: 1,
  GameOver: 2,
};

function getGrid(gridSize = 20, canvasWidth = 400) {
  return {
    GRID_SIZE: gridSize,
    CELL: canvasWidth / gridSize,
  };
}

const { GRID_SIZE, CELL } = getGrid(20, 600);

class Snake {
  constructor(initial, direction) {
    this.body = initial;
    this.direction = direction;
    this.nextDirection = direction;
  }

  setDirection(dir) {
    const invalid =
      (this.direction === Direction.Up && dir === Direction.Down) ||
      (this.direction === Direction.Down && dir === Direction.Up) ||
      (this.direction === Direction.Left && dir === Direction.Right) ||
      (this.direction === Direction.Right && dir === Direction.Left);
    if (!invalid) this.nextDirection = dir;
  }

  move() {
    this.direction = this.nextDirection;
    const head = this.body[0] ?? { x: 0, y: 0 };
    const newHead = { ...head };

    switch (this.direction) {
      case Direction.Up:
        newHead.y--;
        break;
      case Direction.Right:
        newHead.x++;
        break;
      case Direction.Down:
        newHead.y++;
        break;
      case Direction.Left:
        newHead.x--;
        break;
    }
    this.body.unshift(newHead);
    return newHead;
  }

  shrink() {
    this.body.pop();
  }

  grow() {}

  hitsSelf(point) {
    return this.body.slice(1).some((p) => p.x === point.x && p.y === point.y);
  }

  hits(point) {
    return this.body.some((p) => p.x === point.x && p.y === point.y);
  }

  getBody() {
    return this.body;
  }
}

class Food {
  constructor(snake) {
    this.position = this.generate(snake);
  }

  regenerate(snake) {
    this.position = this.generate(snake);
  }

  generate(snake) {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.hits(pos));
    return pos;
  }
}

class Renderer {
  constructor(ctx, canvas) {
    this.ctx = ctx;
    this.canvas = canvas;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawGrid(color = "rgba(255, 255, 255, 0.4)") {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;

    for (let i = 0; i <= GRID_SIZE; i++) {
      const p = i * CELL;

      // vertical
      this.ctx.beginPath();
      this.ctx.moveTo(p, 0);
      this.ctx.lineTo(p, this.canvas.height);
      this.ctx.stroke();

      // horizontal
      this.ctx.beginPath();
      this.ctx.moveTo(0, p);
      this.ctx.lineTo(this.canvas.width, p);
      this.ctx.stroke();
    }
  }

  drawSnake(snake, headColor = "#89d3a4ff", bodyColor = "#16a34a") {
    const body = snake.getBody();
    if (body.length === 0) return;

    const head = body[0] ?? { x: 0, y: 0 };
    this.ctx.fillStyle = headColor;
    this.ctx.fillRect(head.x * CELL, head.y * CELL, CELL, CELL);

    this.ctx.fillStyle = bodyColor;
    for (let i = 1; i < body.length; i++) {
      const p = body[i] ?? { x: 0, y: 0 };
      this.ctx.fillRect(p.x * CELL, p.y * CELL, CELL, CELL);
    }
  }

  drawFood(food, fillColor = "#f87171") {
    this.ctx.fillStyle = fillColor;
    this.ctx.beginPath();
    this.ctx.arc(
      food.position.x * CELL + CELL / 2,
      food.position.y * CELL + CELL / 2,
      CELL / 2.5,
      0,
      Math.PI * 2,
    );
    this.ctx.fill();
  }
}

class Game {
  constructor(canvas, scoreEl) {
    this.canvas = canvas;
    this.scoreEl = scoreEl;
    this.TICK = 120;
    this.RESTART_DELAY = 2000;
    this.timerId = null;

    const ctx = canvas.getContext("2d");
    this.renderer = new Renderer(ctx, canvas);
    this.reset();
    this.bindControls();
  }

  reset() {
    this.snake = new Snake(
      [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      Direction.Right,
    );
    this.food = new Food(this.snake);
    this.score = 0;
    this.scoreEl.textContent = `Score: 0`;
    this.state = GameState.Paused;
    this.draw();
  }

  start() {
    this.stop();
    this.timerId = window.setInterval(() => this.loop(), this.TICK);
  }

  stop() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  pause() {
    if (this.state === GameState.Running) {
      this.state = GameState.Paused;
    }
  }

  resume() {
    if (this.state === GameState.Paused) {
      this.state = GameState.Running;
    }
  }

  togglePause() {
    this.state === GameState.Running ? this.pause() : this.resume();
  }

  gameOver() {
    this.state = GameState.GameOver;
    this.stop();

    setTimeout(() => {
      this.reset();
      this.start();
    }, this.RESTART_DELAY);
  }

  loop() {
    if (this.state !== GameState.Running) return;

    const head = this.snake.move();

    if (this.hitsWall(head) || this.snake.hitsSelf(head)) {
      this.gameOver();
      return;
    }

    if (this.isEating(head)) {
      this.score++;
      this.scoreEl.textContent = `Score: ${this.score}`;
      this.food.regenerate(this.snake);
      this.snake.grow();
    } else {
      this.snake.shrink();
    }
    this.draw();
  }

  isEating(head) {
    return head.x === this.food.position.x && head.y === this.food.position.y;
  }

  draw() {
    this.renderer.clear();
    this.renderer.drawGrid();
    this.renderer.drawSnake(this.snake);
    this.renderer.drawFood(this.food);
  }

  hitsWall(point) {
    return (
      point.x < 0 || point.y < 0 || point.x >= GRID_SIZE || point.y >= GRID_SIZE
    );
  }

  bindControls() {
    window.addEventListener("keydown", (event) => {
      switch (event.key) {
        case " ":
          this.togglePause();
          break;
        case "ArrowUp":
          this.snake.setDirection(Direction.Up);
          break;
        case "ArrowRight":
          this.snake.setDirection(Direction.Right);
          break;
        case "ArrowDown":
          this.snake.setDirection(Direction.Down);
          break;
        case "ArrowLeft":
          this.snake.setDirection(Direction.Left);
          break;
      }
    });
  }
}

const bg = document.getElementById("background");
const bgCtx = bg.getContext("2d");

new StarBackground(bg, bgCtx);

const canvas = document.getElementById("canvas");
const scoreEl = document.getElementById("score");

const game = new Game(canvas, scoreEl);
game.start();
