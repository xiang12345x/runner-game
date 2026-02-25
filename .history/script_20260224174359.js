// 游戏逻辑文件
// 实现跑酷游戏的核心功能

// 游戏状态
const gameState = {
  isPlaying: false,
  isPaused: false,
  isCountingDown: false,
  score: 0,
  highScore: 0,
  obstacles: [],
  animationId: null,
  gameSpeed: 5,
  backgroundX: 0,
};

// 游戏角色
const player = {
  x: 100,
  y: 300,
  width: 40,
  height: 50,
  velocityY: 0,
  isJumping: false,
  jumpCount: 0,
  maxJumps: 2,
  jumpPower: -15,
  gravity: 0.8,
  animationFrame: 0,
  isRunning: false,
};

// 游戏画布和上下文
let canvas;
let ctx;

// 游戏元素
let scoreElement;
let highScoreElement;
let finalScoreElement;
let startBtn;
let pauseBtn;
let restartBtn;
let playAgainBtn;
let gameOverScreen;

// 初始化游戏
function initGame() {
  // 获取游戏元素
  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');
  scoreElement = document.getElementById('score');
  highScoreElement = document.getElementById('high-score');
  finalScoreElement = document.getElementById('final-score');
  startBtn = document.getElementById('start-btn');
  pauseBtn = document.getElementById('pause-btn');
  restartBtn = document.getElementById('restart-btn');
  playAgainBtn = document.getElementById('play-again-btn');
  gameOverScreen = document.getElementById('game-over');

  // 加载最高分
  loadHighScore();

  // 绑定事件监听器
  startBtn.addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);
  restartBtn.addEventListener('click', restartGame);
  playAgainBtn.addEventListener('click', restartGame);

  // 键盘控制
  document.addEventListener('keydown', handleKeyDown);

  // 点击屏幕控制
  canvas.addEventListener('click', handleCanvasClick);

  // 初始化游戏画面
  drawGame();
}

// 加载最高分
function loadHighScore() {
  const savedHighScore = localStorage.getItem('highScore');
  if (savedHighScore) {
    gameState.highScore = parseInt(savedHighScore);
    highScoreElement.textContent = gameState.highScore;
  }
}

// 保存最高分
function saveHighScore() {
  if (gameState.score > gameState.highScore) {
    gameState.highScore = gameState.score;
    highScoreElement.textContent = gameState.highScore;
    localStorage.setItem('highScore', gameState.highScore.toString());
  }
}

// 开始游戏
function startGame() {
  gameState.isPlaying = false;
  gameState.isPaused = false;
  gameState.isCountingDown = true;
  gameState.score = 0;
  gameState.obstacles = [];
  gameState.gameSpeed = 5;
  gameState.backgroundX = 0;

  // 重置角色位置
  player.y = 300;
  player.velocityY = 0;
  player.isJumping = false;
  player.jumpCount = 0;
  player.animationFrame = 0;
  player.isRunning = false;

  // 更新UI
  scoreElement.textContent = gameState.score;
  startBtn.disabled = true;
  pauseBtn.disabled = true;
  restartBtn.disabled = false;
  gameOverScreen.style.display = 'none';

  // 开始倒计时
  startCountdown();
}

// 暂停/继续游戏
function togglePause() {
  if (!gameState.isPlaying) return;

  gameState.isPaused = !gameState.isPaused;

  if (gameState.isPaused) {
    pauseBtn.textContent = '继续';
    if (gameState.animationId) {
      cancelAnimationFrame(gameState.animationId);
    }
  } else {
    pauseBtn.textContent = '暂停';
    gameLoop();
  }
}

// 重新开始游戏
function restartGame() {
  if (gameState.animationId) {
    cancelAnimationFrame(gameState.animationId);
  }
  startGame();
}

// 游戏结束
function gameOver() {
  gameState.isPlaying = false;
  saveHighScore();

  // 更新UI
  finalScoreElement.textContent = gameState.score.toFixed(2);
  gameOverScreen.style.display = 'block';
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  restartBtn.disabled = true;

  if (gameState.animationId) {
    cancelAnimationFrame(gameState.animationId);
  }
}

// 处理键盘按下事件
function handleKeyDown(e) {
  if (!gameState.isPlaying || gameState.isPaused) return;

  if (e.code === 'Space' && !player.isJumping) {
    jump();
  }
}

// 处理画布点击事件
function handleCanvasClick() {
  if (!gameState.isPlaying || gameState.isPaused) return;

  if (!player.isJumping) {
    jump();
  }
}

// 角色跳跃
function jump() {
  if (player.jumpCount < player.maxJumps) {
    player.velocityY = player.jumpPower;
    player.isJumping = true;
    player.jumpCount++;
  }
}

// 生成障碍物
function generateObstacle() {
  if (!gameState.isPlaying || gameState.isPaused) return;

  const obstacleWidth = 30;
  const obstacleHeight = Math.random() * 50 + 30;
  const obstacleX = canvas.width;
  const obstacleY = canvas.height - obstacleHeight - 50;

  gameState.obstacles.push({
    x: obstacleX,
    y: obstacleY,
    width: obstacleWidth,
    height: obstacleHeight,
    speed: 5,
  });
}

// 碰撞检测
function checkCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

// 游戏循环
function gameLoop() {
  updateGame();
  drawGame();

  if (gameState.isPlaying && !gameState.isPaused) {
    gameState.animationId = requestAnimationFrame(gameLoop);
  }
}

// 开始倒计时
function startCountdown() {
  let countdown = 3;

  function updateCountdown() {
    if (countdown > 0) {
      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 绘制背景
      ctx.fillStyle = '#87CEEB';
      ctx.fillRect(0, 0, canvas.width, canvas.height - 50);

      // 绘制地面
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, canvas.height - 50, canvas.width, 50);

      // 绘制角色
      drawPlayer();

      // 绘制倒计时
      ctx.fillStyle = '#333';
      ctx.font = '60px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(countdown, canvas.width / 2, canvas.height / 2);

      countdown--;
      setTimeout(updateCountdown, 1000);
    } else {
      // 倒计时结束，开始游戏
      gameState.isPlaying = true;
      gameState.isCountingDown = false;
      player.isRunning = true;
      pauseBtn.disabled = false;
      gameLoop();
    }
  }

  updateCountdown();
}

// 更新游戏状态
function updateGame() {
  if (!gameState.isPlaying || gameState.isPaused) return;

  // 更新分数
  gameState.score += 0.1;
  scoreElement.textContent = Math.floor(gameState.score);

  // 游戏速度随时间增加
  if (Math.floor(gameState.score) % 100 === 0 && gameState.gameSpeed < 10) {
    gameState.gameSpeed += 0.5;
  }

  // 更新背景位置
  gameState.backgroundX -= gameState.gameSpeed * 0.5;
  if (gameState.backgroundX < -canvas.width) {
    gameState.backgroundX = 0;
  }

  // 更新角色位置
  player.velocityY += player.gravity;
  player.y += player.velocityY;

  // 角色落地检测
  if (player.y >= 300) {
    player.y = 300;
    player.velocityY = 0;
    player.isJumping = false;
    player.jumpCount = 0;
  }

  // 更新角色动画
  if (player.isRunning && !player.isJumping) {
    player.animationFrame += 0.2;
    if (player.animationFrame >= 4) {
      player.animationFrame = 0;
    }
  }

  // 更新障碍物
  for (let i = 0; i < gameState.obstacles.length; i++) {
    const obstacle = gameState.obstacles[i];
    obstacle.x -= gameState.gameSpeed;

    // 移除超出屏幕的障碍物
    if (obstacle.x + obstacle.width < 0) {
      gameState.obstacles.splice(i, 1);
      i--;
    }

    // 碰撞检测
    if (checkCollision(player, obstacle)) {
      gameOver();
      return;
    }
  }

  // 随机生成障碍物
  if (Math.random() < 0.02) {
    generateObstacle();
  }
}

// 绘制游戏
function drawGame() {
  // 清空画布
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 绘制背景
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(0, 0, canvas.width, canvas.height - 50);

  // 绘制地面
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(0, canvas.height - 50, canvas.width, 50);

  // 绘制角色
  drawPlayer();

  // 绘制障碍物
  for (const obstacle of gameState.obstacles) {
    ctx.fillStyle = '#f44336';
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  }

  // 绘制游戏画布上的分数
  drawScore();

  // 如果游戏暂停，绘制暂停提示
  if (gameState.isPaused) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
  }
}

// 绘制角色
function drawPlayer() {
  const frame = Math.floor(player.animationFrame);

  // 绘制头部
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.arc(player.x + 20, player.y + 15, 10, 0, Math.PI * 2);
  ctx.fill();

  // 绘制身体
  ctx.fillStyle = '#4CAF50';
  ctx.fillRect(player.x + 15, player.y + 25, 10, 15);

  // 绘制四肢
  if (player.isJumping) {
    // 跳跃姿势
    ctx.fillStyle = '#4CAF50';
    // 左臂
    ctx.fillRect(player.x + 10, player.y + 25, 5, 10);
    // 右臂
    ctx.fillRect(player.x + 25, player.y + 25, 5, 10);
    // 左腿
    ctx.fillRect(player.x + 15, player.y + 40, 5, 10);
    // 右腿
    ctx.fillRect(player.x + 20, player.y + 40, 5, 10);
  } else {
    // 跑步姿势
    ctx.fillStyle = '#4CAF50';
    if (frame % 2 === 0) {
      // 帧 0 和 2
      // 左臂
      ctx.fillRect(player.x + 10, player.y + 25, 5, 10);
      // 右臂
      ctx.fillRect(player.x + 25, player.y + 25, 5, 10);
      // 左腿
      ctx.fillRect(player.x + 15, player.y + 40, 5, 10);
      // 右腿
      ctx.fillRect(player.x + 20, player.y + 35, 5, 10);
    } else {
      // 帧 1 和 3
      // 左臂
      ctx.fillRect(player.x + 10, player.y + 25, 5, 10);
      // 右臂
      ctx.fillRect(player.x + 25, player.y + 25, 5, 10);
      // 左腿
      ctx.fillRect(player.x + 15, player.y + 35, 5, 10);
      // 右腿
      ctx.fillRect(player.x + 20, player.y + 40, 5, 10);
    }
  }
}

// 绘制游戏画布上的分数
function drawScore() {
  ctx.fillStyle = '#333';
  ctx.font = '24px Arial';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'right';
  ctx.fillText(`分数: ${Math.floor(gameState.score)}`, canvas.width - 20, 40);
  ctx.fillText(`最高分: ${gameState.highScore}`, canvas.width - 20, 70);
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', initGame);
