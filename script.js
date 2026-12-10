const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const preview = document.getElementById("preview");
const pctx = preview.getContext("2d");

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resize();
window.addEventListener("resize", resize);

// GUARDADO

let bestScore = Number(localStorage.getItem("bestScore")) || 0;
let totalCoins = Number(localStorage.getItem("totalCoins")) || 0;

let planeColor = localStorage.getItem("planeColor") || "#00eaff";

let extraLives = Number(localStorage.getItem("extraLives")) || 0;
let extraSpeed = Number(localStorage.getItem("extraSpeed")) || 0;
let extraFire = Number(localStorage.getItem("extraFire")) || 0;

let player;
let enemies = [];
let bullets = [];
let coins = [];
let obstacles = [];

let score = 0;
let coinCount = 0;
let lives = 3;

let difficulty = 1;
let spawnTimer = 0;
let gameRunning = false;

const keys = {
    left: false,
    right: false,
    up: false,
    fire: false
};

function updateMenu() {
    document.getElementById("bestMenu").textContent = bestScore;
    document.getElementById("menuCoins").textContent = totalCoins;
    document.getElementById("upgradeCoins").textContent = totalCoins;
    document.getElementById("upgradeLives").textContent = 3 + extraLives;
    document.getElementById("upgradeSpeed").textContent = 8 + extraSpeed;
    document.getElementById("upgradeFire").textContent = 10 - extraFire;
}

function hideMenus() {
    document.getElementById("menu").classList.add("hidden");
    document.getElementById("customize").classList.add("hidden");
    document.getElementById("upgrade").classList.add("hidden");
    document.getElementById("gameOver").style.display = "none";
}

function showMenu() {
    gameRunning = false;
    hideMenus();

    document.getElementById("menu").classList.remove("hidden");
    document.getElementById("hud").style.display = "none";
    document.getElementById("controls").style.display = "none";

    updateMenu();
}

function showCustomize() {
    gameRunning = false;
    hideMenus();

    document.getElementById("customize").classList.remove("hidden");

    drawPreview();
}

function showUpgrade() {
    gameRunning = false;
    hideMenus();

    document.getElementById("upgrade").classList.remove("hidden");

    updateMenu();
}

function changeColor(color) {
    planeColor = color;
    localStorage.setItem("planeColor", color);
    drawPreview();
}

function drawPreview() {
    pctx.clearRect(0, 0, 150, 150);

    pctx.fillStyle = planeColor;
    pctx.beginPath();

    pctx.moveTo(75, 15);
    pctx.lineTo(105, 110);
    pctx.lineTo(75, 90);
    pctx.lineTo(45, 110);

    pctx.closePath();
    pctx.fill();

    pctx.fillStyle = "#ffffff";
    pctx.fillRect(68, 40, 14, 20);
}

// COMPRAR MEJORAS

function buyLives() {
    if (totalCoins >= 100 && extraLives < 7) {
        totalCoins -= 100;
        extraLives++;

        saveData();
        updateMenu();
    } else {
        alert("Necesitas 100 monedas o alcanzaste el límite.");
    }
}

function buySpeed() {
    if (totalCoins >= 150 && extraSpeed < 8) {
        totalCoins -= 150;
        extraSpeed++;

        saveData();
        updateMenu();
    } else {
        alert("Necesitas 150 monedas o alcanzaste el límite.");
    }
}

function buyFire() {
    if (totalCoins >= 200 && extraFire < 8) {
        totalCoins -= 200;
        extraFire++;

        saveData();
        updateMenu();
    } else {
        alert("Necesitas 200 monedas o alcanzaste el límite.");
    }
}

function saveData() {
    localStorage.setItem("bestScore", bestScore);
    localStorage.setItem("totalCoins", totalCoins);
    localStorage.setItem("extraLives", extraLives);
    localStorage.setItem("extraSpeed", extraSpeed);
    localStorage.setItem("extraFire", extraFire);
}

// INICIAR JUEGO

function startGame() {
    hideMenus();

    document.getElementById("hud").style.display = "flex";
    document.getElementById("controls").style.display = "flex";

    player = {
        x: canvas.width / 2 - 20,
        y: canvas.height - 180,
        w: 40,
        h: 55,
        speed: 8 + extraSpeed,
        cooldown: 0
    };

    enemies = [];
    bullets = [];
    coins = [];
    obstacles = [];

    score = 0;
    coinCount = 0;
    lives = 3 + extraLives;

    difficulty = 1;
    spawnTimer = 0;

    keys.left = false;
    keys.right = false;
    keys.up = false;
    keys.fire = false;

    gameRunning = true;

    gameLoop();
}

// GAME OVER

function gameOver() {
    gameRunning = false;

    totalCoins += coinCount;

    if (score > bestScore) {
        bestScore = score;
    }

    saveData();

    document.getElementById("finalScore").textContent =
        "⭐ Puntuación: " + score;

    document.getElementById("finalCoins").textContent =
        "🪙 Monedas ganadas: " + coinCount;

    document.getElementById("recordText").textContent =
        "🏆 Récord: " + bestScore;

    document.getElementById("gameOver").style.display = "flex";
    document.getElementById("controls").style.display = "none";

    updateMenu();
}

// DISPARAR

function shoot() {
    if (!gameRunning || player.cooldown > 0) return;

    bullets.push({
        x: player.x + player.w / 2 - 4,
        y: player.y,
        w: 8,
        h: 18,
        speed: 13 + extraFire
    });

    player.cooldown = Math.max(3, 10 - extraFire);
}

// CREAR OBJETOS

function spawnEnemy() {
    let size = 35 + Math.random() * 20;

    enemies.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        w: size,
        h: size,
        speed: 2.5 + Math.random() * 2 + difficulty * 0.35
    });
}

function spawnCoin() {
    coins.push({
        x: 20 + Math.random() * (canvas.width - 40),
        y: -20,
        r: 10,
        speed: 3 + difficulty * 0.2
    });
}

function spawnObstacle() {
    let w = 50 + Math.random() * 70;

    obstacles.push({
        x: Math.random() * (canvas.width - w),
        y: -40,
        w: w,
        h: 30,
        speed: 3 + difficulty * 0.3
    });
}

// COLISIONES

function collision(a, b) {
    return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}

// ACTUALIZAR

function update() {
    difficulty = 1 + score / 400;

    if (keys.left) {
        player.x -= player.speed * 1.8;
    }

    if (keys.right) {
        player.x += player.speed * 1.8;
    }

    if (keys.up) {
        player.y -= player.speed * 1.8;
    }

    player.y += 0.8;

    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
    player.y = Math.max(50, Math.min(canvas.height - player.h - 20, player.y));

    if (keys.fire) shoot();

    if (player.cooldown > 0) {
        player.cooldown--;
    }

    spawnTimer--;

    if (spawnTimer <= 0) {
        spawnEnemy();

        if (Math.random() < 0.65) spawnObstacle();
        if (Math.random() < 0.75) spawnCoin();

        spawnTimer = Math.max(15, 45 - difficulty * 3);
    }

    bullets.forEach(b => b.y -= b.speed);
    enemies.forEach(e => e.y += e.speed);
    coins.forEach(c => c.y += c.speed);
    obstacles.forEach(o => o.y += o.speed);

    // OBSTÁCULOS

    for (let i = obstacles.length - 1; i >= 0; i--) {
        let o = obstacles[i];

        if (collision(player, o)) {
            obstacles.splice(i, 1);
            lives--;

            player.y = Math.min(canvas.height - player.h - 20, player.y + 25);

            if (lives <= 0) {
                gameOver();
                return;
            }
        }
    }

    // ENEMIGOS Y BALAS

    for (let i = enemies.length - 1; i >= 0; i--) {
        let e = enemies[i];

        if (collision(player, e)) {
            enemies.splice(i, 1);
            lives--;

            if (lives <= 0) {
                gameOver();
                return;
            }

            continue;
        }

        for (let j = bullets.length - 1; j >= 0; j--) {
            let b = bullets[j];

            if (collision(b, e)) {
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                score += 50;
                break;
            }
        }
    }

    // MONEDAS

    for (let i = coins.length - 1; i >= 0; i--) {
        let c = coins[i];

        let box = {
            x: c.x - c.r,
            y: c.y - c.r,
            w: c.r * 2,
            h: c.r * 2
        };

        if (collision(player, box)) {
            coins.splice(i, 1);
            coinCount++;
            score += 20;
        }
    }

    // LIMPIEZA

    bullets = bullets.filter(b => b.y > -40);
    enemies = enemies.filter(e => e.y < canvas.height + 100);
    coins = coins.filter(c => c.y < canvas.height + 100);
    obstacles = obstacles.filter(o => o.y < canvas.height + 100);

    // HUD

    document.getElementById("score").textContent = score;
    document.getElementById("coins").textContent = coinCount;
    document.getElementById("lives").textContent = lives;
}

// FONDO

function drawBackground() {
    ctx.fillStyle = "#101722";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 70; i++) {
        let x = (i * 83) % canvas.width;
        let y = (i * 137) % canvas.height;

        ctx.fillStyle = "#ffffff66";
        ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = "#172534";
    ctx.fillRect(0, canvas.height - 70, canvas.width, 70);

    ctx.strokeStyle = "#294057";

    for (let x = 0; x < canvas.width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, canvas.height - 70);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
}

// AVIÓN

function drawPlayer() {
    ctx.fillStyle = "#00000066";
    ctx.fillRect(player.x - 5, player.y + player.h, player.w + 10, 7);

    // CUERPO DEL AVIÓN

    ctx.fillStyle = planeColor;

    ctx.beginPath();
    ctx.moveTo(player.x + player.w / 2, player.y);
    ctx.lineTo(player.x + player.w, player.y + player.h);
    ctx.lineTo(player.x + player.w / 2, player.y + player.h - 12);
    ctx.lineTo(player.x, player.y + player.h);
    ctx.closePath();
    ctx.fill();

    // CABINA

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.ellipse(
        player.x + player.w / 2,
        player.y + 22,
        7,
        11,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // ALAS

    ctx.fillStyle = "#263b55";

    ctx.fillRect(player.x - 5, player.y + 30, player.w + 10, 8);
}

// DIBUJAR

function draw() {
    drawBackground();

    // MONEDAS

    for (let c of coins) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);

        ctx.fillStyle = "#ffd700";
        ctx.fill();

        ctx.strokeStyle = "#fff09a";
        ctx.stroke();
    }

    // OBSTÁCULOS

    for (let o of obstacles) {
        ctx.fillStyle = "#8b572a";
        ctx.fillRect(o.x, o.y, o.w, o.h);

        ctx.strokeStyle = "#5b3519";
        ctx.lineWidth = 3;
        ctx.strokeRect(o.x, o.y, o.w, o.h);

        ctx.beginPath();

        ctx.moveTo(o.x + 10, o.y);
        ctx.lineTo(o.x + 25, o.y + o.h);

        ctx.moveTo(o.x + o.w - 20, o.y);
        ctx.lineTo(o.x + o.w - 5, o.y + o.h);

        ctx.stroke();
    }

    // ENEMIGOS

    for (let e of enemies) {
        ctx.fillStyle = "#ff3030";
        ctx.fillRect(e.x, e.y, e.w, e.h);

        ctx.fillStyle = "#ffaaaa";
        ctx.fillRect(e.x + 7, e.y + 7, e.w - 14, 10);

        ctx.fillStyle = "#111";
        ctx.fillRect(e.x + 8, e.y + 25, 8, 8);
        ctx.fillRect(e.x + e.w - 16, e.y + 25, 8, 8);
    }

    // BALAS

    for (let b of bullets) {
        ctx.fillStyle = "#ffe600";
        ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    drawPlayer();
}

// LOOP

function gameLoop() {
    if (!gameRunning) return;

    update();
    draw();

    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// TECLADO

document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = true;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = true;
    if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") keys.up = true;
    if (e.code === "Space") keys.fire = true;
});

document.addEventListener("keyup", e => {
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = false;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = false;
    if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") keys.up = false;
    if (e.code === "Space") keys.fire = false;
});

// CONTROLES TÁCTILES ANDROID / IPHONE

function touchControl(id, key) {
    const button = document.getElementById(id);

    button.addEventListener("pointerdown", e => {
        e.preventDefault();
        keys[key] = true;

        try {
            button.setPointerCapture(e.pointerId);
        } catch (error) {}
    });

    button.addEventListener("pointerup", e => {
        e.preventDefault();
        keys[key] = false;
    });

    button.addEventListener("pointercancel", () => {
        keys[key] = false;
    });

    button.addEventListener("lostpointercapture", () => {
        keys[key] = false;
    });
}

touchControl("left", "left");
touchControl("right", "right");
touchControl("up", "up");
touchControl("fire", "fire");

// INICIO

updateMenu();
drawPreview();
