// تحميل صور الأنمي
const images = {
  'أحمد': new Image(),
  'أوس': new Image(),
  'محمد': new Image(),
  'موسى': new Image(),
  'زهراء': new Image()
};
images['أحمد'].src = 'ahmad.png';
images['أوس'].src = 'aws.png';
images['محمد'].src = 'mohammed.png';
images['موسى'].src = 'mousa.png';
images['زهراء'].src = 'zahraa.png';
// لعبة الفارس أحمد - نسخة ويب مبسطة
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const messageBox = document.getElementById('message');

// الشخصيات
const player = { x: 50, y: 350, w: 48, h: 72, vx: 0, vy: 0, speed: 4, jump: -12, grounded: false, name: 'أحمد', health: 3, attacking: false };
// تحميل صور الخلفيات
const bgImages = [
  new Image(), // غابة 1
  new Image(), // غابة 2
  new Image(), // غابة 3
  new Image()  // القلعة
];
bgImages[0].src = 'bg1.jpg';
bgImages[1].src = 'bg2.jpg';
bgImages[2].src = 'bg3.jpg';
bgImages[3].src = 'castle.jpg';
const enemies = [
  { x: 500, y: 350, w: 48, h: 72, vx: 0.7, vy: 0, dir: 1, name: 'أوس', health: 2, ai: true, attacking: false, minX: 400, maxX: 700 },
  { x: 500, y: 350, w: 48, h: 72, vx: 0.6, vy: 0, dir: 1, name: 'محمد', health: 3, ai: true, attacking: false, minX: 400, maxX: 700 },
  { x: 500, y: 350, w: 48, h: 72, vx: 0.5, vy: 0, dir: 1, name: 'موسى', health: 4, ai: true, attacking: false, minX: 400, maxX: 700 }
];
const princess = { x: 750, y: 350, w: 36, h: 56, color: '#f9ca24', name: 'زهراء' };

let fightingEnemy = 0;
let inCastle = false;
let keys = {};
let gravity = 0.7;
let swordLength = 30;
let swordActive = false;
let swordTimer = 0;

// تحكم اللمس
let leftPressed = false, rightPressed = false, jumpPressed = false, attackPressed = false;

document.getElementById('leftBtn').ontouchstart = () => leftPressed = true;
document.getElementById('leftBtn').ontouchend = () => leftPressed = false;
document.getElementById('rightBtn').ontouchstart = () => rightPressed = true;
document.getElementById('rightBtn').ontouchend = () => rightPressed = false;
document.getElementById('jumpBtn').ontouchstart = () => jumpPressed = true;
document.getElementById('attackBtn').ontouchstart = () => attackPressed = true;

document.getElementById('leftBtn').onmousedown = () => leftPressed = true;
document.getElementById('leftBtn').onmouseup = () => leftPressed = false;
document.getElementById('rightBtn').onmousedown = () => rightPressed = true;
document.getElementById('rightBtn').onmouseup = () => rightPressed = false;
document.getElementById('jumpBtn').onclick = () => jumpPressed = true;
document.getElementById('attackBtn').onclick = () => attackPressed = true;

document.addEventListener('keydown', e => keys[e.key] = true);
document.addEventListener('keyup', e => keys[e.key] = false);

function resetPlayer() {
  player.x = 50; player.y = 350; player.vx = 0; player.vy = 0; player.grounded = false; player.health = 3;
}

function drawChar(c) {
  ctx.save();
  // عباءة للفارس
  if (c.name !== 'زهراء') {
    ctx.beginPath();
    ctx.moveTo(c.x + c.w/2, c.y + c.h/2 + 10);
    ctx.lineTo(c.x + c.w/2 - 18, c.y + c.h/2 + 40);
    ctx.lineTo(c.x + c.w/2 + 18, c.y + c.h/2 + 40);
    ctx.closePath();
    ctx.fillStyle = c.name === 'أحمد' ? '#2e86c1' : '#873600';
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // الجسم (درع)
  ctx.beginPath();
  ctx.ellipse(c.x + c.w/2, c.y + c.h/2 + 10, c.w/2, c.h/2, 0, 0, Math.PI * 2);
  ctx.fillStyle = c.name === 'زهراء' ? '#ffe6f2' : '#bfc9ca';
  ctx.shadowColor = '#888';
  ctx.shadowBlur = 8;
  ctx.fill();
  ctx.shadowBlur = 0;
  // الرأس
  ctx.beginPath();
  ctx.arc(c.x + c.w/2, c.y + c.h/2 - 14, c.w/2.3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe0b2';
  ctx.fill();
  // خوذة للفارس
  if (c.name !== 'زهراء') {
    ctx.beginPath();
    ctx.arc(c.x + c.w/2, c.y + c.h/2 - 20, c.w/2.3, Math.PI, 2*Math.PI);
    ctx.lineTo(c.x + c.w/2 + c.w/2.3, c.y + c.h/2 - 14);
    ctx.lineTo(c.x + c.w/2 - c.w/2.3, c.y + c.h/2 - 14);
    ctx.closePath();
    ctx.fillStyle = c.name === 'أحمد' ? '#2980b9' : '#616a6b';
    ctx.fill();
    // ريشة على خوذة أحمد
    if (c.name === 'أحمد') {
      ctx.beginPath();
      ctx.moveTo(c.x + c.w/2, c.y + c.h/2 - 28);
      ctx.lineTo(c.x + c.w/2 + 3, c.y + c.h/2 - 38);
      ctx.lineTo(c.x + c.w/2 - 3, c.y + c.h/2 - 38);
      ctx.closePath();
      ctx.fillStyle = '#f7ca18';
      ctx.fill();
    }
  }
  // تاج الأميرة
  if (c.name === 'زهراء') {
    ctx.beginPath();
    ctx.moveTo(c.x + c.w/2 - 10, c.y + c.h/2 - 22);
    ctx.lineTo(c.x + c.w/2, c.y + c.h/2 - 32);
    ctx.lineTo(c.x + c.w/2 + 10, c.y + c.h/2 - 22);
    ctx.closePath();
    ctx.fillStyle = '#ffd700';
    ctx.fill();
  }
  // عيون
  ctx.beginPath();
  ctx.arc(c.x + c.w/2 - 7, c.y + c.h/2 - 16, 2.2, 0, Math.PI * 2);
  ctx.arc(c.x + c.w/2 + 7, c.y + c.h/2 - 16, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = '#222';
  ctx.fill();
  // فم
  ctx.beginPath();
  ctx.arc(c.x + c.w/2, c.y + c.h/2 - 7, 6, 0, Math.PI);
  ctx.strokeStyle = '#b5651d';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // شارب للأعداء
  if (c.name === 'أوس' || c.name === 'محمد' || c.name === 'موسى') {
    ctx.beginPath();
    ctx.moveTo(c.x + c.w/2 - 6, c.y + c.h/2 - 4);
    ctx.lineTo(c.x + c.w/2 + 6, c.y + c.h/2 - 4);
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // سيف للفارس أو العدو
  if (c.name !== 'زهراء') {
    ctx.save();
    ctx.translate(c.x + c.w/2 + 14, c.y + c.h/2 + 10);
    ctx.rotate(Math.PI/8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, 0);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#bbb';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, 0, 3, 0, Math.PI*2);
    ctx.fillStyle = '#f7ca18';
    ctx.fill();
    ctx.restore();
  }
  // اسم الشخصية
  ctx.fillStyle = '#222';
  ctx.font = '16px Arial';
  ctx.fillText(c.name, c.x, c.y - 10);
  ctx.restore();
}

function drawChar(c) {
  ctx.save();
  let img = images[c.name];
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, c.x, c.y, c.w, c.h);
  } else {
    // رسم احتياطي إذا لم تحمل الصورة
    ctx.fillStyle = '#ccc';
    ctx.fillRect(c.x, c.y, c.w, c.h);
  }
  // اسم الشخصية
  ctx.fillStyle = '#222';
  ctx.font = '16px Arial';
  ctx.fillText(c.name, c.x, c.y - 10);
  ctx.restore();
}

function drawSword(c, flip) {
  ctx.save();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  let sx = c.x + (flip ? 0 : c.w);
  let sy = c.y + c.h / 2;
  let ex = sx + (flip ? -swordLength : swordLength);
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, sy);
  ctx.stroke();
  ctx.restore();
}

function update() {
  // تحكم اللاعب
  player.vx = 0;
  if (keys['ArrowLeft'] || leftPressed) player.vx = -player.speed;
  if (keys['ArrowRight'] || rightPressed) player.vx = player.speed;
  if ((keys[' '] || jumpPressed) && player.grounded) { player.vy = player.jump; player.grounded = false; jumpPressed = false; }
  if ((keys['z'] || attackPressed) && !swordActive) { swordActive = true; swordTimer = 0; player.attacking = true; attackPressed = false; }

  player.x += player.vx;
  player.vy += gravity;
  player.y += player.vy;
  if (player.y + player.h >= 410) { player.y = 410 - player.h; player.vy = 0; player.grounded = true; }

  // الانتقال للعدو التالي عند أقصى اليمين
  if (!inCastle && player.x + player.w >= canvas.width) {
    fightingEnemy++;
    if (fightingEnemy >= enemies.length) {
      inCastle = true;
      player.x = 50;
      player.y = 350;
    } else {
      resetPlayer();
    }
  }

  // قتال العدو الحالي
  let enemy = enemies[fightingEnemy];
  if (!inCastle && enemy && enemy.health > 0) {
    // حركة العدو ببطء ذهاباً وإياباً
    if (enemy.ai) {
      enemy.x += enemy.vx * enemy.dir;
      if (enemy.x < enemy.minX || enemy.x > enemy.maxX) enemy.dir *= -1;
    }
    // هجوم العدو إذا اقترب اللاعب
    if (Math.abs(enemy.x - player.x) < 50 && Math.abs(enemy.y - player.y) < 40 && !enemy.attacking) {
      enemy.attacking = true;
      setTimeout(() => { if (Math.abs(enemy.x - player.x) < 50) player.health--; enemy.attacking = false; }, 300);
    }
    // هجوم اللاعب
    if (swordActive && Math.abs((player.x + player.w/2) - (enemy.x + enemy.w/2)) < 50 && Math.abs(player.y - enemy.y) < 40 && player.attacking) {
      enemy.health--;
      player.attacking = false;
    }
    // موت اللاعب
    if (player.health <= 0) { showMessage('خسرت! أعد المحاولة.'); return; }
    // موت العدو
    if (enemy.health <= 0) {
      // الانتقال للعدو التالي تلقائياً
      fightingEnemy++;
      if (fightingEnemy >= enemies.length) {
        inCastle = true;
        player.x = 50;
        player.y = 350;
      } else {
        resetPlayer();
      }
    }
  }

  // القلعة والأميرة
  if (inCastle) {
    if (Math.abs(player.x - princess.x) < 40 && Math.abs(player.y - princess.y) < 40) {
      showMessage('كنت عند وعدي وسويت كل شي عمود اخذج وهاي اخذتج باللعبه وراح اخذج بالواقع هم');
      return;
    }
  }

  // سيف اللاعب
  if (swordActive) {
    swordTimer += 1/60;
    if (swordTimer > 0.25) { swordActive = false; player.attacking = false; }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // الخلفية حسب المرحلة (صورة)
  let bgImg = inCastle ? bgImages[3] : bgImages[fightingEnemy];
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = '#a3d977';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  // الأرض
  ctx.fillStyle = '#444';
  ctx.fillRect(0, 410, canvas.width, 40);
  // اللاعب
  drawChar(player);
  if (swordActive) drawSword(player, false);
  // العدو
  if (!inCastle && enemies[fightingEnemy] && enemies[fightingEnemy].health > 0) {
    drawChar(enemies[fightingEnemy]);
    if (enemies[fightingEnemy].attacking) drawSword(enemies[fightingEnemy], true);
  }
  // الأميرة
  if (inCastle) drawChar(princess);
  // الصحة
  ctx.fillStyle = '#fff';
  ctx.font = '18px Arial';
  ctx.fillText('❤️'.repeat(player.health), 20, 30);
  if (!inCastle && enemies[fightingEnemy]) ctx.fillText('عدو: ' + enemies[fightingEnemy].name + ' ❤️'.repeat(enemies[fightingEnemy].health), 600, 30);
}

function showMessage(msg) {
  messageBox.textContent = msg;
  messageBox.classList.remove('hidden');
  setTimeout(() => location.reload(), 4000);
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
