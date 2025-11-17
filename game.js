// ============================
//   CANVAS VA UI ELEMENTLAR
// ============================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreLabel = document.getElementById("scoreLabel");
const livesLabel = document.getElementById("livesLabel");
const levelLabel = document.getElementById("levelLabel");
const bestLabel = document.getElementById("bestLabel");
const restartBtn = document.getElementById("restartBtn");
const messageBox = document.getElementById("messageBox");


// ============================
//     AUDIO FUNKSIYALARI
// ============================
function playCatch() {
    const a = new Audio("catch.mp3");
    a.volume = 0.8;
    a.play();
}
function playBonus() {
    const a = new Audio("bonus.mp3");
    a.volume = 0.8;
    a.play();
}
function playFail() {
    const a = new Audio("fail.mp3");
    a.volume = 0.8;
    a.play();
}


// ============================
//       REKORD SAQLASH
// ============================
let bestScore = localStorage.getItem("bestScore")
    ? parseInt(localStorage.getItem("bestScore"))
    : 0;

let bestLevel = localStorage.getItem("bestLevel")
    ? parseInt(localStorage.getItem("bestLevel"))
    : 1;


// ============================
//       O‘YIN STATLARI
// ============================
let score = 0;
let lives = 3;
let level = 1;
let isGameOver = false;


// ============================
//           SAVAT
// ============================
const basket = {
    width: 90,
    height: 14,
    x: canvas.width / 2 - 45,
    y: canvas.height - 40
};


// ============================
//      YANGI TO‘P YARATISH
// ============================
function newBall() {
    const r = Math.random();
    let type = "normal";

    if (r < 0.20) type = "bonus";
    else if (r < 0.40) type = "heal";
    else if (r < 0.55) type = "danger";

    return {
        x: Math.random() * (canvas.width - 20) + 10,
        y: 20,
        radius: 10,

        dy: 3 + (level - 1) * 0.15, // ✔ sekin va balansli qiyinlashish

        type
    };
}

let ball = newBall();


// ============================
//   MOUSE + TOUCH BOSHqaruv
// ============================
canvas.addEventListener("mousemove", e => {
    const rect = canvas.getBoundingClientRect();
    basket.x = e.clientX - rect.left - basket.width / 2;

    if (basket.x < 0) basket.x = 0;
    if (basket.x + basket.width > canvas.width)
        basket.x = canvas.width - basket.width;
});

// 📱 Telefon boshqaruvi
canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();

    const rect = canvas.getBoundingClientRect();
    const touchX = e.touches[0].clientX - rect.left;

    basket.x = touchX - basket.width / 2;

    if (basket.x < 0) basket.x = 0;
    if (basket.x + basket.width > canvas.width)
        basket.x = canvas.width - basket.width;

}, { passive: false });


// ============================
//            UI
// ============================
function updateUI() {
    scoreLabel.textContent = `Ball: ${score}`;
    livesLabel.textContent = `Jon: ${lives}`;
    levelLabel.textContent = `Daraja: ${level}`;
    bestLabel.textContent = `Rekord: ${bestScore} / ${bestLevel}`;
}

function showMessage(text, color="#fbbf24") {
    messageBox.textContent = text;
    messageBox.style.color = color;
    messageBox.classList.remove("hidden");
    setTimeout(() => messageBox.classList.add("hidden"), 1800);
}


// ============================
//        FON RANGI
// ============================
const bgColors = [
  "#111827",
  "#0f172a",
  "#1e293b",
  "#1f2937",
  "#0f766e"
];

function updateBackground() {
    const index = Math.floor((level - 1) / 5);
    document.body.style.background =
        bgColors[index] || bgColors[bgColors.length - 1];
}


// ============================
//       CHIZISH FUNKSIYALARI
// ============================
function drawBasket() {
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(basket.x, basket.y, basket.width, basket.height);
}

function drawBall() {
    if (ball.type === "normal") ctx.fillStyle = "#facc15"; 
    if (ball.type === "bonus")  ctx.fillStyle = "#3b82f6";
    if (ball.type === "heal")   ctx.fillStyle = "#22c55e";
    if (ball.type === "danger") ctx.fillStyle = "#ef4444";

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
}


// ============================
//        TO‘P LOGIKASI
// ============================
function moveBall() {
    ball.y += ball.dy;

    const hit =
        ball.y + ball.radius >= basket.y &&
        ball.x >= basket.x &&
        ball.x <= basket.x + basket.width;

    // -----------------------
    // 1) TUTILGAN HOLAT
    // -----------------------
    if (hit) {
        if (ball.type === "normal") {
            playCatch();
            score += 1;
        }
        else if (ball.type === "bonus") {
            playBonus();
            score += 3;
            showMessage("+3 BONUS", "#3b82f6");
        }
        else if (ball.type === "heal") {
            playCatch();
            score += 2;
            lives += 1;
            showMessage("+2 +1 JON", "#22c55e");
        }
        else if (ball.type === "danger") {
            playFail();
            lives -= 1;
            showMessage("-1 JON (QIZIL)", "#ef4444");
        }

        if (score > 0 && score % 5 === 0) {
            level++;
            updateBackground();
            showMessage(level + "-DARJA!", "#fde047");
        }

        updateUI();
        ball = newBall();
        return;
    }


    // -----------------------
    // 2) TUSHIB KETGAN HOLAT
    // -----------------------
    if (ball.y - ball.radius > canvas.height) {

        if (ball.type !== "danger") {
            playFail();
            lives -= 1;
            showMessage("TOP TUSHIB KETDI -1", "#ef4444");
        }

        if (lives <= 0) {
            isGameOver = true;

            if (score > bestScore) {
                bestScore = score;
                localStorage.setItem("bestScore", bestScore);
            }
            if (level > bestLevel) {
                bestLevel = level;
                localStorage.setItem("bestLevel", bestLevel);
            }
        }

        updateUI();
        ball = newBall();
    }
}


// ============================
//       GAME OVER EKRANI
// ============================
function drawGameOver() {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "24px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("O‘yin tugadi!", canvas.width/2, canvas.height/2 - 10);

    ctx.font = "16px system-ui";
    ctx.fillText(`Ball: ${score}`, canvas.width/2, canvas.height/2 + 25);
}


// ============================
//        GAME LOOP
// ============================
function gameLoop() {
    ctx.clearRect(0,0,canvas.width,canvas.height);

    if (!isGameOver) {
        moveBall();
        drawBasket();
        drawBall();
    } else {
        drawGameOver();
    }

    requestAnimationFrame(gameLoop);
}


// ============================
//     QAYTA BOSHLASH
// ============================
restartBtn.addEventListener("click", () => {
    score = 0;
    lives = 3;
    level = 1;
    isGameOver = false;
    ball = newBall();
    updateUI();
    updateBackground();
    showMessage("O‘YIN BOSHLANDI!", "#22c55e");
});


// ============================
//         START
// ============================
updateUI();
updateBackground();
gameLoop();
