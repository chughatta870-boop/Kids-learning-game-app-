let score = 0;
let currentMode = 'abc';
let currentAnswer = null;
let answered = false;

const abcData = [
  { emoji: '🍎', text: 'Starts with which letter?', answer: 'A', options: ['A', 'B', 'C', 'D'] },
  { emoji: '⚽', text: 'Ball starts with?', answer: 'B', options: ['D', 'B', 'P', 'M'] },
  { emoji: '🐱', text: 'Cat starts with?', answer: 'C', options: ['K', 'S', 'C', 'G'] },
  { emoji: '🐶', text: 'Dog starts with?', answer: 'D', options: ['B', 'D', 'T', 'L'] },
  { emoji: '🐘', text: 'Elephant starts with?', answer: 'E', options: ['E', 'F', 'A', 'I'] },
  { emoji: '🐟', text: 'Fish starts with?', answer: 'F', options: ['V', 'P', 'F', 'H'] },
  { emoji: '🦁', text: 'Lion starts with?', answer: 'L', options: ['M', 'L', 'N', 'R'] },
  { emoji: '☀️', text: 'Sun starts with?', answer: 'S', options: ['C', 'Z', 'S', 'Q'] }
];

const colorData = [
  { emoji: '🍓', text: 'What color is Strawberry?', answer: 'Red', options: ['Red', 'Blue', 'Green', 'Yellow'] },
  { emoji: '🍌', text: 'What color is Banana?', answer: 'Yellow', options: ['Purple', 'Pink', 'Yellow', 'Black'] },
  { emoji: '🐸', text: 'What color is Frog?', answer: 'Green', options: ['Orange', 'Green', 'Red', 'White'] },
  { emoji: '🌊', text: 'What color is Water/Sky?', answer: 'Blue', options: ['Blue', 'Yellow', 'Brown', 'Red'] },
  { emoji: '🍊', text: 'What color is Orange?', answer: 'Orange', options: ['Green', 'Orange', 'Blue', 'Pink'] }
];

function playSound(isCorrect) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = isCorrect ? 600 : 200;
    osc.type = isCorrect ? 'sine' : 'sawtooth';
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {}
}

function setMode(mode, btn) {
  currentMode = mode;
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  nextQuestion();
}

function generateMathQuestion() {
  const num1 = Math.floor(Math.random() * 5) + 1;
  const num2 = Math.floor(Math.random() * 5) + 1;
  const ans = num1 + num2;
  const opts = new Set([ans]);
  while (opts.size < 4) {
    const fake = Math.max(1, ans + Math.floor(Math.random() * 5) - 2);
    opts.add(fake);
  }
  return {
    emoji: '➕',
    text: `What is ${num1} + ${num2}?`,
    answer: String(ans),
    options: Array.from(opts).map(String).sort(() => Math.random() - 0.5)
  };
}

function nextQuestion() {
  answered = false;
  document.getElementById('feedback').textContent = '';
  document.getElementById('next-btn').classList.add('hidden');

  let q;
  if (currentMode === 'abc') {
    q = abcData[Math.floor(Math.random() * abcData.length)];
  } else if (currentMode === 'colors') {
    q = colorData[Math.floor(Math.random() * colorData.length)];
  } else {
    q = generateMathQuestion();
  }

  currentAnswer = q.answer;
  document.getElementById('question-emoji').textContent = q.emoji;
  document.getElementById('question-text').textContent = q.text;

  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';

  const shuffled = [...q.options].sort(() => Math.random() - 0.5);
  shuffled.forEach(opt => {
    const button = document.createElement('button');
    button.className = 'option-btn';
    button.textContent = opt;
    button.onclick = () => checkAnswer(button, opt);
    grid.appendChild(button);
  });
}

function checkAnswer(btn, selected) {
  if (answered) return;
  answered = true;

  const feedback = document.getElementById('feedback');
  if (selected === currentAnswer) {
    btn.classList.add('correct');
    score += 10;
    document.getElementById('score').textContent = score;
    feedback.textContent = '🎉 Great Job!';
    feedback.style.color = '#27ae60';
    playSound(true);
  } else {
    btn.classList.add('wrong');
    feedback.textContent = `😊 Good try! Answer is ${currentAnswer}`;
    feedback.style.color = '#d63031';
    playSound(false);
    document.querySelectorAll('.option-btn').forEach(b => {
      if (b.textContent === currentAnswer) b.classList.add('correct');
    });
  }

  document.getElementById('next-btn').classList.remove('hidden');
}

// Register Service Worker for Offline/PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.log('SW failed:', err));
  });
}

// PWA Install Button logic
let deferredPrompt;
const installBtn = document.getElementById('install-btn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});

// Start game
nextQuestion();
