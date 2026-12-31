let zIndexCounter = 20;
let currentEditingFile = null;

let files = JSON.parse(localStorage.getItem('o_os_files')) || {
  'welcome.txt': 'Welcome to o-OS 12!\nEverything runs right inside your browser with zero downloads.',
  'todo.txt': '1. Browse the web inside Chromium\n2. Try commands in Terminal\n3. Share your GitHub Pages link'
};

function saveFilesToStorage() {
  localStorage.setItem('o_os_files', JSON.stringify(files));
  renderFiles();
}

function renderFiles() {
  const list = document.getElementById('fileList');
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

function unlockOS() { document.getElementById('lockScreen').classList.add('unlocked'); }
function lockOS() { document.getElementById('lockScreen').classList.remove('unlocked'); }

function openApp(id) {
  const win = document.getElementById(id);
  win.style.display = 'flex';
  win.style.zIndex = ++zIndexCounter;
}
function closeApp(id) { document.getElementById(id).style.display = 'none'; }
function minimizeApp(id) { document.getElementById(id).style.display = 'none'; }
function maximizeApp(id) { document.getElementById(id).classList.toggle('maximized'); }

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
  const cmd = input.value.trim();
  out.innerHTML += `<span style="color:#38bdf8;">omar@o-OS:~$</span> ${cmd}<br>`;
  input.value = '';

  const lower = cmd.toLowerCase();
  if (lower === 'help') {
    out.innerHTML += 'Commands: <b>help</b>, <b>date</b>, <b>ls</b>, <b>chromium</b>, <b>theme bloom|sunset|emerald</b>, <b>clear</b><br>';
  } else if (lower === 'date') {
    out.innerHTML += new Date().toString() + '<br>';
  } else if (lower === 'ls') {
    out.innerHTML += Object.keys(files).join('  ') + '<br>';
  } else if (lower === 'chromium') {
    openApp('chromium');
    out.innerHTML += 'Launching Chromium inside o-OS...<br>';
  } else if (lower.startsWith('theme ')) {
    setWallpaper(lower.split(' ')[1]);
    out.innerHTML += 'Wallpaper updated.<br>';
  } else if (lower === 'clear') {
    out.innerHTML = '';
  } else if (cmd !== '') {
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

function press(val) { document.getElementById('calcDisplay').value += val; }
function clearCalc() { document.getElementById('calcDisplay').value = ''; }
function calculate() {
  try { document.getElementById('calcDisplay').value = eval(document.getElementById('calcDisplay').value); }
  catch { document.getElementById('calcDisplay').value = 'Error'; }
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
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js');
  });
}
