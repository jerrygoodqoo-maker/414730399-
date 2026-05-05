let input;
let slider;
let button;
let dropdown;
let animationSelect;
let iframe; 
let isAnimating = false;
let ripples = [];
let colorPicker;

function setup() {
  createCanvas(windowWidth, windowHeight);
  input = createInput('☠淡江大學☠');
  input.position(10, 10);
  input.size(200);
  input.style('font-size', '30px');
  input.style('height', '40px');

  slider = createSlider(15, 80, 30);
  slider.position(input.x + 220, input.y + 15);

  button = createButton('動畫開關');
  button.position(slider.x + 150, input.y + 5);
  button.style('font-size', '16px');
  button.style('height', '35px');
  button.mousePressed(toggleAnimation);

  dropdown = createSelect();
  dropdown.position(input.x, input.y + 60);
  dropdown.style('font-size', '16px');
  dropdown.option('淡江大學', 'https://www.tku.edu.tw');
  dropdown.option('淡江教科系', 'https://www.et.tku.edu.tw');
  dropdown.selected('https://www.et.tku.edu.tw');
  dropdown.changed(updateIframe);

  animationSelect = createSelect();
  animationSelect.position(dropdown.x + 220, dropdown.y);
  animationSelect.style('font-size', '16px');
  animationSelect.option('搖擺');
  animationSelect.option('旋轉');
  animationSelect.option('時鐘');
  animationSelect.option('跟隨');
  animationSelect.option('波浪');
  animationSelect.selected('搖擺');

  colorPicker = createColorPicker('#ed225d');
  colorPicker.position(animationSelect.x + 150, dropdown.y);

  iframe = createElement('iframe');
  iframe.position(200, 200);
  iframe.size(windowWidth - 400, windowHeight - 400);
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.style('opacity', '0.95');
}

function updateIframe() {
  iframe.attribute('src', dropdown.value());
}

function toggleAnimation() {
  isAnimating = !isAnimating;
}

function draw() {
  background("#F2E9E4"); // 莫蘭迪色系：柔和米色背景
  let txt = input.value();
  let size = slider.value();
  textSize(size);
  textAlign(LEFT, TOP);
  let w = textWidth(txt);
  if (txt.length > 0) {
    let animationType = animationSelect.value();

    let rowIndex = 0;
    for (let y = 140; y < height; y += size + 20) {
      let count = 0;
      for (let x = 0; x < width; x += w + 20) {
        if (rowIndex % 2 === 1) {
          // 雙數排：使用顏色選擇器的顏色
          fill(colorPicker.color());
        } else {
          // 單數排：維持莫蘭迪色系漸層
          let from = color('#4A4E69'); // 莫蘭迪色系：深紫灰
          let to = color('#9A8C98');   // 莫蘭迪色系：淺藕紫
          let amount = map(x, 0, width, 0, 1);
          let c = lerpColor(from, to, amount);
          fill(c);
        }

        if (isAnimating) {
          if (animationType === '時鐘') {
            push();
            translate(x + w / 2, y + size / 2);
            // 每秒轉一次 每次60度 從平行開始轉
            let angle = second() * (PI / 3);
            rotate(angle);
            text(txt, -w / 2, -size / 2);
            pop();
          } else if (animationType === '旋轉') {
            push();
            translate(x + w / 2, y + size / 2);
            let angle = frameCount * 0.02 + (x + y) * 0.001;
            rotate(angle);
            text(txt, -w / 2, -size / 2);
            pop();
          } else if (animationType === '搖擺') {
            push();
            translate(x + w / 2, y + size / 2);
            let angle = sin(frameCount * 0.05 + y * 0.02) * 0.5;
            rotate(angle);
            text(txt, -w / 2, -size / 2);
            pop();
          } else if (animationType === '跟隨') {
            push();
            translate(x + w / 2, y + size / 2);
            let angle = atan2(mouseY - (y + size / 2), mouseX - (x + w / 2));
            rotate(angle);
            text(txt, -w / 2, -size / 2);
            pop();
          } else if (animationType === '波浪') {
            let currentX = x;
            for (let i = 0; i < txt.length; i++) {
              let c = txt.charAt(i);
              let waveY = sin(frameCount * 0.1 + (currentX * 0.05)) * 20;
              text(c, currentX, y + waveY);
              currentX += textWidth(c);
            }
          }
        } else {
          text(txt, x, y);
        }
        count++;
      }
      rowIndex++;
    }
  }
}
