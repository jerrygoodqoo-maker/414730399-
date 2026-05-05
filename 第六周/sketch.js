let cols, rows;
const cellSize = 50; // 格子大小
const headerHeight = 80; // 頂部留白空間給計時器
let targetX, targetY; // 目標格子的中心點座標
let targetCol, targetRow; // 目標格子的行列索引
let gameStarted = false;
let gameOver = false;
let gameResult = ""; // "WIN" 或 "LOSE"
let startBtn;
let startTime;
let endTime; // 新增：用於凍結計時器
const gameDuration = 30; // 30秒限制

function setup() {
  createCanvas(windowWidth, windowHeight);
  calculateGrid();

  // 建立開始按鈕
  startBtn = createButton('開始遊戲');
  styleCyberBtn(startBtn);
  startBtn.position(width / 2 - 70, height / 2 + 100);
  startBtn.mousePressed(startGame);
  
  textAlign(CENTER, CENTER);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculateGrid();
}

function calculateGrid() {
  cols = floor(width / cellSize);
  rows = floor((height - headerHeight) / cellSize);
}

function styleCyberBtn(btn) {
  // 注入賽博風格呼吸燈 CSS 動畫
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes cyberPulse {
      0% { box-shadow: 0 0 5px #0ff; border-color: #0ff; text-shadow: 0 0 2px #0ff; }
      50% { box-shadow: 0 0 20px #0ff, 0 0 30px #0ff; border-color: #fff; text-shadow: 0 0 10px #fff; }
      100% { box-shadow: 0 0 5px #0ff; border-color: #0ff; text-shadow: 0 0 2px #0ff; }
    }
  `;
  document.head.appendChild(style);

  btn.style('background-color', '#000');
  btn.style('color', '#0ff');
  btn.style('border', '2px solid #0ff');
  btn.style('padding', '10px 20px');
  btn.style('font-family', 'monospace');
  btn.style('font-weight', 'bold');
  btn.style('cursor', 'pointer');
  btn.style('box-shadow', '0 0 10px #0ff');
  btn.style('animation', 'cyberPulse 2s infinite ease-in-out');
}

function startGame() {
  // 隨機產生目標位置
  targetCol = floor(random(cols));
  targetRow = floor(random(rows));
  targetX = targetCol * cellSize + cellSize / 2;
  targetY = targetRow * cellSize + cellSize / 2 + headerHeight;

  gameStarted = true;
  gameOver = false;
  gameResult = "";
  startTime = millis();
  endTime = 0;
  startBtn.hide(); // 隱藏按鈕
  startBtn.position(width / 2 - 70, height / 2 + 120); // 預設結束後的按鈕位置，避免重疊
  noCursor(); // 在遊戲區內隱藏原生游標
}

function draw() {
  background(10, 10, 20); // 深色賽博底色

  if (!gameStarted) {
    drawNeonText("CYBER FINDER", width / 2, height / 2 - 80, 50, "#0ff");
    drawNeonText("目標隱藏在矩陣之中...", width / 2, height / 2 - 30, 20, "#f0f");
    // 加入遊戲方式提醒
    drawNeonText("偵測器指南：", width / 2, height / 2 + 10, 16, "#ff0");
    drawNeonText("越靠近目標圓球越 [大] 且越 [紅] | 點擊目標進行解碼", width / 2, height / 2 + 40, 14, "#0f0");
    return;
  }

  // 繪製頂部計時器 UI
  drawUI();

  // 1. 繪製霓虹格線 (單一暗色波浪由左向右循環)
  strokeWeight(1);
  // 計算波浪中心位置，稍微超出邊界以確保循環平滑 (加上 15 個單位的緩衝)
  let waveCenter = (frameCount * 0.2) % (cols + 15);

  for (let i = 0; i <= cols; i++) {
    // 計算當前列與波浪中心的距離，距離越近越暗 (5)，距離遠於 8 則保持正常亮度 (80)
    let waveAlpha = map(constrain(abs(i - waveCenter), 0, 8), 0, 8, 5, 80);
    stroke(0, 255, 255, waveAlpha);
    line(i * cellSize, headerHeight, i * cellSize, height);
    // 繪製橫線段以達成整體波浪感
    if (i < cols) {
      for (let j = 0; j <= rows; j++) {
        line(i * cellSize, j * cellSize + headerHeight, (i + 1) * cellSize, j * cellSize + headerHeight);
      }
    }
  }

  if (gameOver) {
    cursor(); // 恢復游標
    if (gameResult === "WIN") {
      drawNeonText("系統解碼成功", width / 2, height / 2, 60, "#0f0");
      fill(0, 255, 0, 50);
      rect(targetCol * cellSize, targetRow * cellSize + headerHeight, cellSize, cellSize);
    } else {
      drawNeonText("連線超時：任務失敗", width / 2, height / 2, 60, "#f00");
    }
    return;
  }

  // 檢查時間
  let elapsed = (millis() - startTime) / 1000;
  let timeLeft = max(0, gameDuration - elapsed);
  if (timeLeft <= 0) {
    gameOver = true;
    gameResult = "LOSE";
    endTime = millis(); // 紀錄超時時間
    startBtn.show().html('重新連線');
  }

  // 2. 計算滑鼠與目標的距離
  let d = dist(mouseX, mouseY, targetX, targetY);
  
  // 設定感應範圍，距離越近，數值越接近 1
  let maxEffectDist = 1000; // 擴大影響範圍至 1000 像素，使遠處移動也有感
  let proximity = map(constrain(d, 0, maxEffectDist), 0, maxEffectDist, 1, 0);

  // 3. 根據距離設定圓球顏色與大小
  let fromColor = color(0, 255, 255); // 螢光青
  let toColor = color(255, 0, 50);
  let ballColor = lerpColor(fromColor, toColor, proximity);
  
  // 大小：限制不大於一個框的大小 (cellSize)
  let ballSize = map(proximity, 0, 1, 10, cellSize * 0.9);

  // 4. 繪製跟隨滑鼠的圓球
  push();
  drawingContext.shadowBlur = 15;
  drawingContext.shadowColor = ballColor;
  noStroke();
  fill(ballColor);
  ellipse(mouseX, mouseY, ballSize);
  pop();
}

function drawUI() {
  // 如果遊戲結束，使用 endTime 來計算，否則使用目前時間
  let currentTime = (gameOver && endTime > 0) ? endTime : millis();
  let elapsed = (currentTime - startTime) / 1000;
  let timeLeft = ceil(max(0, gameDuration - elapsed));
  
  fill(20, 20, 40);
  noStroke();
  rect(0, 0, width, headerHeight);
  stroke(0, 255, 255);
  line(0, headerHeight, width, headerHeight);
  
  drawNeonText("TIME LEFT: " + timeLeft + "s", width / 2, headerHeight / 2, 30, timeLeft < 10 ? "#f00" : "#ff0");
}

function drawNeonText(txt, x, y, sz, col) {
  push();
  fill(col);
  textSize(sz);
  textFont('monospace');
  drawingContext.shadowBlur = 10;
  drawingContext.shadowColor = col;
  text(txt, x, y);
  pop();
}

function mousePressed() {
  if (gameStarted && !gameOver && mouseY > headerHeight) {
    // 判斷點擊的位置是否在目標格內
    let currentCol = floor(mouseX / cellSize);
    let currentRow = floor((mouseY - headerHeight) / cellSize);

    if (currentCol === targetCol && currentRow === targetRow) {
      gameOver = true;
      gameResult = "WIN";
      endTime = millis(); // 成功時立即凍結時間
      startBtn.show().html('再次進入矩陣').position(width / 2 - 70, height / 2 + 120);
    }
  }
}