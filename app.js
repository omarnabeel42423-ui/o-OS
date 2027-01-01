let zIndexCounter = 20;
let currentEditingFile = null;

let files = JSON.parse(localStorage.getItem('o_os_files')) || {
  'welcome.txt': 'Welcome to o-OS 12!\nEverything runs right inside your browser with zero downloads.',
  'todo.txt': '1. Browse the web inside Chromium\n2. Try commands in Terminal\n3. Play Snake or share your GitHub Pages link'
};

function saveFilesToStorage() {
  localStorage.setItem('o_os_files', JSON.stringify(files));
  renderFiles();
}

function renderFiles() {
  const list = document.getElementById('fileList');
  if (!list) return;
  list.innerHTML = '';
  Object.keys(files).forEach(name => {
    const row = document.createElement('div');
    row.className = 'file-row';
    row.innerHTML = `<span style="cursor:pointer;" onclick="openFileInNotepad('${name}')">📄 ${name}</span>
      <div style="display:flex; gap:6px;">
        <button class="win-btn" style="width:auto; padding:0 8px;" onclick="openFileInNotepad('${name}')">Open</button>
        <button class="win-btn close" onclick="deleteFile('${name}')">🗑</button>
      </div>`;
    list.appendChild(row);
  });
}

function createNewFile() {
  const name = prompt('Enter new file name (e.g. notes.txt):');
  if (!name) return;
  files[name] = '';
  saveFilesToStorage();
}

function deleteFile(name) {
  delete files[name];
  saveFilesToStorage();
}

function openFileInNotepad(name) {
  currentEditingFile = name;
  document.getElementById('notepadTitle').innerText = '📝 Notepad - ' + name;
  document.getElementById('notepadArea').value = files[name];
  openApp('notepad');
}

function saveCurrentNote() {
  if (!currentEditingFile) {
    const name = prompt('Save file as (e.g. mynote.txt):');
    if (!name) return;
    currentEditingFile = name;
  }
  files[currentEditingFile] = document.getElementById('notepadArea').value;
  document.getElementById('notepadTitle').innerText = '📝 Notepad - ' + currentEditingFile;
  saveFilesToStorage();
  alert('Saved ' + currentEditingFile + '!');
}

function unlockOS() {
  document.getElementById('lockScreen').classList.add('unlocked');
}

function lockOS() {
  document.getElementById('lockScreen').classList.remove('unlocked');
}

function openApp(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.style.display = 'flex';
  win.style.zIndex = ++zIndexCounter;
}

function closeApp(id) {
  document.getElementById(id).style.display = 'none';
}

function minimizeApp(id) {
  document.getElementById(id).style.display = 'none';
}

function maximizeApp(id) {
  document.getElementById(id).classList.toggle('maximized');
}

function toggleStart() {
  const menu = document.getElementById('startMenu');
  menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
}

function filterApps(query) {
  document.querySelectorAll('.start-item').forEach(item => {
    item.style.display = item.innerText.toLowerCase().includes(query.toLowerCase()) ? 'flex' : 'none';
  });
}

function loadUrl(url) {
  if (url.includes('https://youtube.com')) {
    const videoId = url.split('v=')[1].split('&')[0];
    url = 'https://youtube-nocookie.com' + videoId;
  } else if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1].split('?')[0];
    url = 'https://youtube-nocookie.com' + videoId;
  }
  document.getElementById('urlInput').value = url;
  document.getElementById('chromiumFrame').src = url;
}

function navigateChromium() {
  let val = document.getElementById('urlInput').value.trim();
  if (!val) return;
  if (!val.startsWith('http://') && !val.startsWith('https://') && !val.endsWith('.html')) {
    if (val.includes('.') && !val.includes(' ')) {
      val = 'https://' + val;
    } else {
      val = 'https://wikipedia.org' + encodeURIComponent(val);
    }
  }
  loadUrl(val);
}

function handleTerminal(e) {
  if (e.key !== 'Enter') return;
  const input = document.getElementById('termInput');
  const out = document.getElementById('termOut');
  const raw = input.value.trim();
  const args = raw.split(' ');
  const cmd = args[0].toLowerCase();

  out.innerHTML += `<span style="color:#38bdf8;">omar@o-OS:~$</span> ${raw}<br>`;
  input.value = '';
  if (!cmd) return;

  if (cmd === 'help') {
    out.innerHTML += `Commands:<br>
      <b>help</b> - Show commands<br>
      <b>about</b> - System info<br>
      <b>whoami</b> - Current user<br>
      <b>date</b> - Date & time<br>
      <b>ls</b> - List saved files<br>
      <b>cat [file]</b> - Read a file<br>
      <b>touch [file]</b> - Create empty file<br>
      <b>rm [file]</b> - Delete a file<br>
      <b>open [app]</b> - Open chromium, files, notepad, calc, settings, snake<br>
      <b>theme [name]</b> - Set bloom, sunset, or emerald<br>
      <b>calc [math]</b> - Quick math (e.g. calc 12*8)<br>
      <b>echo [text]</b> - Print text<br>
      <b>lock</b> - Lock screen<br>
      <b>clear</b> - Clear terminal<br>`;
  } else if (cmd === 'about') {
    out.innerHTML += 'o-OS 12 (Web Build) | User: Omar | Storage: LocalStorage<br>';
  } else if (cmd === 'whoami') {
    out.innerHTML += 'omar (o-OS Administrator)<br>';
  } else if (cmd === 'date') {
    out.innerHTML += new Date().toString() + '<br>';
  } else if (cmd === 'ls') {
    const names = Object.keys(files);
    out.innerHTML += (names.length ? names.join('  ') : '(no files)') + '<br>';
  } else if (cmd === 'cat') {
    const target = args[1];
    if (target && files[target] !== undefined) {
      out.innerHTML += `<pre style="margin:4px 0; color:#cbd5e1; white-space:pre-wrap;">${files[target] || '(empty file)'}</pre>`;
    } else {
      out.innerHTML += 'Usage: cat [filename] (type <b>ls</b> to see files)<br>';
    }
  } else if (cmd === 'touch') {
    const target = args[1];
    if (!target) {
      out.innerHTML += 'Usage: touch [filename]<br>';
    } else {
      files[target] = files[target] || '';
      saveFilesToStorage();
      out.innerHTML += `Created ${target}<br>`;
    }
  } else if (cmd === 'rm') {
    const target = args[1];
    if (target && files[target] !== undefined) {
      deleteFile(target);
      out.innerHTML += `Deleted ${target}<br>`;
    } else {
      out.innerHTML += 'Usage: rm [filename]<br>';
    }
  } else if (cmd === 'chromium' || cmd === 'snake' || cmd === 'open') {
    const app = (cmd === 'chromium' || cmd === 'snake') ? cmd : args[1]?.toLowerCase();
    if (['chromium', 'files', 'notepad', 'calc', 'settings', 'terminal', 'snake'].includes(app)) {
      openApp(app);
      if (app === 'snake') startSnake();
      out.innerHTML += `Launching ${app}...<br>`;
    } else {
      out.innerHTML += 'Usage: open [chromium | files | notepad | calc | settings | snake]<br>';
    }
  } else if (cmd === 'theme') {
    const t = args[1]?.toLowerCase();
    if (['bloom', 'sunset', 'emerald'].includes(t)) {
      setWallpaper(t);
      out.innerHTML += `Wallpaper changed to ${t}.<br>`;
    } else {
      out.innerHTML += 'Usage: theme [bloom | sunset | emerald]<br>';
    }
  } else if (cmd === 'calc') {
    try {
      const expr = args.slice(1).join('');
      if (!expr || !/^[0-9+\-*/().\s]+$/.test(expr)) throw new Error();
      out.innerHTML += `${expr} = ${Function('"use strict";return (' + expr + ')')()}<br>`;
    } catch {
      out.innerHTML += 'Usage: calc [math expression, e.g. calc 25*4]<br>';
    }
  } else if (cmd === 'echo') {
    out.innerHTML += args.slice(1).join(' ') + '<br>';
  } else if (cmd === 'lock') {
    lockOS();
  } else if (cmd === 'clear') {
    out.innerHTML = '';
  } else {
    out.innerHTML += `Command not found: ${cmd}. Type <b>help</b>.<br>`;
  }
  out.scrollTop = out.scrollHeight;
}

function setWallpaper(theme) {
  if (theme === 'bloom') {
    document.body.style.background = 'radial-gradient(circle at 20% 30%, #1d4ed8 0%, transparent 45%), radial-gradient(circle at 80% 70%, #7e22ce 0%, transparent 50%), radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%)';
  } else if (theme === 'sunset') {
    document.body.style.background = 'radial-gradient(circle at 25% 25%, #f43f5e 0%, transparent 50%), radial-gradient(circle at 80% 75%, #f59e0b 0%, transparent 50%), #1e1b4b';
  } else if (theme === 'emerald') {
    document.body.style.background = 'radial-gradient(circle at 30% 20%, #10b981 0%, transparent 45%), radial-gradient(circle at 75% 80%, #0284c7 0%, transparent 50%), #064e3b';
  }
}

function showContextMenu(e) {
  if (e.target.closest('.window') || e.target.closest('.taskbar')) return;
  e.preventDefault();
  const menu = document.getElementById('contextMenu');
  menu.style.display = 'flex';
  menu.style.left = e.pageX + 'px';
  menu.style.top = e.pageY + 'px';
}

function hideMenus(e) {
  document.getElementById('contextMenu').style.display = 'none';
  if (!e.target.closest('#startMenu') && !e.target.closest('.win-logo')) {
    document.getElementById('startMenu').style.display = 'none';
  }
}

function startDrag(e, id) {
  const win = document.getElementById(id);
  if (win.classList.contains('maximized')) return;
  win.style.zIndex = ++zIndexCounter;

  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  let shiftX = clientX - win.getBoundingClientRect().left;
  let shiftY = clientY - win.getBoundingClientRect().top;

  function onMove(event) {
    if (event.touches) event.preventDefault();
    const moveX = event.touches ? event.touches[0].clientX : event.clientX;
    const moveY = event.touches ? event.touches[0].clientY : event.clientY;
    win.style.left = Math.max(0, moveX - shiftX) + 'px';
    win.style.top = Math.max(44, moveY - shiftY) + 'px';
  }

  function onEnd() {
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('touchmove', onMove);
    document.removeEventListener('mouseup', onEnd);
    document.removeEventListener('touchend', onEnd);
  }

  document.addEventListener('mousemove', onMove);
document.addEventListener('touchmove', onMove, { passive: false });
document.addEventListener('mouseup', onEnd);
document.addEventListener('touchend', onEnd);
}
function press(val) {
document.getElementById('calcDisplay').value += val;
}
function clearCalc() {
document.getElementById('calcDisplay').value = '';
}
function calculate() {
try {
document.getElementById('calcDisplay').value = eval(document.getElementById('calcDisplay').value);
} catch {
document.getElementById('calcDisplay').value = 'Error';
}
}
function updateClock() {
const now = new Date();
document.getElementById('clock').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
document.getElementById('lockTime').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
document.getElementById('lockDate').innerText = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}
updateClock();
setInterval(updateClock, 1000);
renderFiles();
// --- SNAKE GAME ENGINE ---
let snakeLoop = null;
let snake = [{ x: 6, y: 6 }];
let food = { x: 10, y: 10 };
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let score = 0;
function setSnakeDir(dx, dy) {
if (dx === -dir.x && dy === -dir.y) return;
nextDir = { x: dx, y: dy };
}
document.addEventListener('keydown', e => {
const snakeWin = document.getElementById('snake');
if (!snakeWin || snakeWin.style.display !== 'flex') return;
if (e.key === 'ArrowUp' || e.key === 'w') setSnakeDir(0, -1);
if (e.key === 'ArrowDown' || e.key === 's') setSnakeDir(0, 1);
if (e.key === 'ArrowLeft' || e.key === 'a') setSnakeDir(-1, 0);
if (e.key === 'ArrowRight' || e.key === 'd') setSnakeDir(1, 0);
});
function startSnake() {
clearInterval(snakeLoop);
snake = [{ x: 6, y: 6 }];
dir = { x: 1, y: 0 };
nextDir = { x: 1, y: 0 };
score = 0;
const scoreEl = document.getElementById('snakeScore');
if (scoreEl) scoreEl.innerText = score;
placeFood();
snakeLoop = setInterval(tickSnake, 130);
}
function placeFood() {
food = { x: Math.floor(Math.random() * 13), y: Math.floor(Math.random() * 13) };
}
function tickSnake() {
const snakeWin = document.getElementById('snake');
if (!snakeWin || snakeWin.style.display !== 'flex') {
clearInterval(snakeLoop);
return;
}
dir = nextDir;
const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
if (head.x < 0 || head.x >= 13 || head.y < 0 || head.y >= 13 || snake.some(s => s.x === head.x && s.y === head.y)) {
clearInterval(snakeLoop);
alert('Game Over! Final Score: ' + score);
return;
}
snake.unshift(head);
if (head.x === food.x && head.y === food.y) {
score += 10;
document.getElementById('snakeScore').innerText = score;
placeFood();
} else {
snake.pop();
}
const canvas = document.getElementById('snakeCanvas');
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#020617';
ctx.fillRect(0, 0, 260, 260);
ctx.fillStyle = '#f43f5e';
ctx.fillRect(food.x * 20 + 2, food.y * 20 + 2, 16, 16);
snake.forEach((part, i) => {
ctx.fillStyle = i === 0 ? '#4ade80' : '#22c55e';
ctx.fillRect(part.x * 20 + 1, part.y * 20 + 1, 18, 18);
});
}
if ('serviceWorker' in navigator) {
window.addEventListener('load', () => {
navigator.serviceWorker.register('./sw.js');
});
}
