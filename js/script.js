const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe');
const clouds = document.querySelector('.clouds');
const scoreElement = document.querySelector('.score');

let isJumping = false;
let gameOver = false;
let score = 0;
let currentLevel = 1;
let gameLoop;
let scoreInterval;
let gameOverTimeout;

const levelConfigs = {
    1: {
        name: '🌿 Floresta Verde',
        pipeSpeed: 1.8,
        cloudSpeed: 25,
        scoreToPass: 200,
        pipeWidth: 60,
        background: 'linear-gradient(to bottom, #87CEEB 0%, #B0E0FF 30%, #E0F6FF 60%, #90d26d 85%, #6d9e6d 95%, #4a7a3a 100%)',
        color: '#2d8a4e'
    },

    2: {
        name: '🌅 Deserto do Sol',
        pipeSpeed: 1.5,
        cloudSpeed: 22,
        scoreToPass: 350,
        pipeWidth: 55,
        background: 'linear-gradient(to bottom, #FF6B6B 0%, #FF9F43 30%, #FECA57 60%, #f39c12 85%, #e67e22 95%, #d35400 100%)',
        color: '#e67e22'
    },

    3: {
        name: '🌊 Oceano Azul',
        pipeSpeed: 1.3,
        cloudSpeed: 20,
        scoreToPass: 500,
        pipeWidth: 50,
        background: 'linear-gradient(to bottom, #1a5276 0%, #2471a3 30%, #5dade2 60%, #85c1e9 85%, #aed6f1 95%, #1a5276 100%)',
        color: '#2471a3'
    },

    4: {
        name: '🌋 Vulcão Inferno',
        pipeSpeed: 1.1,
        cloudSpeed: 18,
        scoreToPass: 700,
        pipeWidth: 45,
        background: 'linear-gradient(to bottom, #1a0a00 0%, #4a1a0a 30%, #8a2a0a 60%, #c0392b 85%, #e74c3c 95%, #641e16 100%)',
        color: '#c0392b'
    },

    5: {
        name: '❄️ Montanha Gelada',
        pipeSpeed: 0.9,
        cloudSpeed: 15,
        scoreToPass: 900,
        pipeWidth: 40,
        background: 'linear-gradient(to bottom, #1a2a3a 0%, #2c3e50 30%, #5d6d7e 60%, #aeb6bf 85%, #d5d8dc 95%, #e5e8e8 100%)',
        color: '#5d6d7e'
    },

    6: {
        name: '⭐ Espaço Sideral',
        pipeSpeed: 0.7,
        cloudSpeed: 12,
        scoreToPass: 1200,
        pipeWidth: 35,
        background: 'linear-gradient(to bottom, #0a0a1a 0%, #1a1a3a 30%, #2a2a5a 60%, #3a3a7a 85%, #4a4a9a 95%, #5a5aba 100%)',
        color: '#4a4a9a'
    }
};

function jump() {
    if (gameOver) return;
    if (isJumping) return;

    isJumping = true;
    mario.classList.add('jump');

    setTimeout(() => {
        mario.classList.remove('jump');
        isJumping = false;
    }, 550);
}

function checkCollision() {
    if (gameOver) return;
    if (!pipe || !mario) return;

    const pipeRect = pipe.getBoundingClientRect();
    const marioRect = mario.getBoundingClientRect();

    const collision = (
        marioRect.right > pipeRect.left + 10 &&
        marioRect.left < pipeRect.right - 10 &&
        marioRect.bottom > pipeRect.top + 10
    );

    if (collision) {
        gameOver = true;

        pipe.style.animation = 'none';

        if (clouds) {
            clouds.style.animation = 'none';
        }

        mario.style.animation = 'none';

        mario.src = '../img/games/game-over.png';
        mario.style.width = '75px';
        mario.style.marginLeft = '50px';

        clearInterval(gameLoop);
        clearInterval(scoreInterval);

        showGameOver();
    }
}

function createLevelDisplay() {
    let display = document.querySelector('.level-display');

    if (!display) {
        display = document.createElement('div');
        display.className = 'level-display';

        const gameBoard = document.querySelector('.game-board');

        if (gameBoard) {
            gameBoard.appendChild(display);
        }
    }

    updateLevelDisplay();
}

function updateLevelDisplay() {
    const display = document.querySelector('.level-display');

    if (!display) return;

    const config = levelConfigs[currentLevel];

    const progress = Math.min(
        (score / config.scoreToPass) * 100,
        100
    );

    display.innerHTML = `
        <div class="level-info">
            <span class="level-number">
                Fase ${currentLevel}/6
            </span>

            <span class="level-name">
                ${config.name}
            </span>
        </div>

        <div class="progress-bar">
            <div 
                class="progress-fill" 
                style="width: ${progress}%">
            </div>
        </div>

        <span class="level-progress">
            ${score}/${config.scoreToPass}
        </span>
    `;
}

function applyLevelConfig(level) {
    const config = levelConfigs[level];
    const gameBoard = document.querySelector('.game-board');

    if (!config) return;

    if (gameBoard) {
        gameBoard.style.background = config.background;
        gameBoard.style.borderBottomColor = config.color;
    }
}

function resetMario() {
    if (!mario) return;

    mario.src = '../img/games/mario.gif';
    mario.style.width = '120px';
    mario.style.marginLeft = '0';
    mario.style.bottom = '0';
    mario.style.animation = '';

    mario.classList.remove('jump');
}

function resetPipe() {
    if (!pipe) return;

    const config = levelConfigs[currentLevel];

    pipe.style.width = `${config.pipeWidth}px`;
    pipe.style.animation = `pipeAnimation ${config.pipeSpeed}s infinite linear`;
    pipe.style.left = '';
    pipe.style.right = '-60px';
}

function resetClouds() {
    if (!clouds) return;

    const config = levelConfigs[currentLevel];

    clouds.style.animation =
        `cloudsAnimation ${config.cloudSpeed}s infinite linear`;
}

function startGame() {
    const gameBoard = document.querySelector('.game-board');

    if (gameBoard) {
        gameBoard.style.display = 'block';
    }

    applyLevelConfig(currentLevel);

    resetMario();
    resetPipe();
    resetClouds();

    score = 0;
    gameOver = false;
    isJumping = false;

    if (scoreElement) {
        scoreElement.textContent = '0';
    }

    const gameOverDiv = document.querySelector('.game-over');

    if (gameOverDiv) {
        gameOverDiv.remove();
    }

    const winScreen = document.querySelector('.win-screen');

    if (winScreen) {
        winScreen.remove();
    }

    clearInterval(gameLoop);
    clearInterval(scoreInterval);
    clearTimeout(gameOverTimeout);

    createLevelDisplay();
    gameLoop = setInterval(checkCollision, 10);

    scoreInterval = setInterval(() => {
        if (gameOver) return;

        score++;

        if (scoreElement) {
            scoreElement.textContent = score;
        }

        updateLevelDisplay();

        const config = levelConfigs[currentLevel];

        if (score >= config.scoreToPass) {
            clearInterval(scoreInterval);
            showWinScreen();
        }
    }, 100);
}

function showGameOver() {
    const oldGameOver = document.querySelector('.game-over');

    if (oldGameOver) {
        oldGameOver.remove();
    }

    const gameBoard = document.querySelector('.game-board');

    if (!gameBoard) return;

    const gameOverDiv = document.createElement('div');

    gameOverDiv.className = 'game-over';

    gameOverDiv.innerHTML = `
        <h2>💀 GAME OVER</h2>

        <p>
            🏆 Pontuação:
            <strong>${score}</strong>
        </p>

        <p style="
            font-size: 0.8rem;
            color: #888;
            margin-top: -10px;
        ">
            ⏳ Reiniciando em 3 segundos...
        </p>

        <button onclick="restartGame()">
            🔄 JOGAR NOVAMENTE
        </button>
    `;

    gameBoard.appendChild(gameOverDiv);

    gameOverTimeout = setTimeout(() => {
        restartGame();
    }, 3000);
}

function showWinScreen() {
    gameOver = true;

    clearInterval(gameLoop);
    clearInterval(scoreInterval);

    const oldWinScreen = document.querySelector('.win-screen');

    if (oldWinScreen) {
        oldWinScreen.remove();
    }

    const gameBoard = document.querySelector('.game-board');

    if (!gameBoard) return;

    const winDiv = document.createElement('div');

    winDiv.className = 'win-screen';

    const nextLevel = currentLevel + 1;
    const hasNextLevel = nextLevel <= 6;

    winDiv.innerHTML = `
        <div class="win-content">

            <h2>🎉 PARABÉNS!</h2>

            <div class="trophy">
                ${currentLevel >= 6 ? '👑' : '🏆'}
            </div>

            <p>
                Você completou a
                <strong>Fase ${currentLevel}/6</strong>!
            </p>

            <p>
                Pontuação:
                <strong>${score}</strong>
            </p>

            ${
                hasNextLevel
                    ? `
                        <p style="
                            font-size: 0.8rem;
                            color: #aaa;
                            margin: 10px 0;
                        ">
                            ⭐ Prepare-se para a Fase ${nextLevel}!
                        </p>

                        <button onclick="nextLevel()">
                            🚀 PRÓXIMA FASE
                        </button>
                    `
                    : `
                        <p style="
                            font-size: 0.8rem;
                            color: #ffd700;
                            margin: 10px 0;
                        ">
                            🎊 VOCÊ ZEROU O JOGO! 🎊
                        </p>

                        <button onclick="restartGame()">
                            🔄 JOGAR NOVAMENTE
                        </button>
                    `
            }

        </div>
    `;

    gameBoard.appendChild(winDiv);
}

function nextLevel() {
    if (currentLevel >= 6) {
        return;
    }

    currentLevel++;

    const winScreen = document.querySelector('.win-screen');

    if (winScreen) {
        winScreen.remove();
    }

    clearInterval(gameLoop);
    clearInterval(scoreInterval);

    score = 0;
    gameOver = false;
    isJumping = false;

    if (scoreElement) {
        scoreElement.textContent = '0';
    }

    applyLevelConfig(currentLevel);

    resetMario();
    resetPipe();
    resetClouds();

    updateLevelDisplay();

    gameLoop = setInterval(checkCollision, 10);

    scoreInterval = setInterval(() => {
        if (gameOver) return;

        score++;

        if (scoreElement) {
            scoreElement.textContent = score;
        }

        updateLevelDisplay();

        const config = levelConfigs[currentLevel];

        if (score >= config.scoreToPass) {
            clearInterval(scoreInterval);
            showWinScreen();
        }
    }, 100);
}

function restartGame() {
    clearInterval(gameLoop);
    clearInterval(scoreInterval);
    clearTimeout(gameOverTimeout);

    currentLevel = 1;
    score = 0;
    gameOver = false;
    isJumping = false;

    const gameBoard = document.querySelector('.game-board');

    if (gameBoard) {
        gameBoard.style.background =
            levelConfigs[1].background;

        gameBoard.style.borderBottomColor =
            levelConfigs[1].color;
    }

    const gameOverDiv = document.querySelector('.game-over');

    if (gameOverDiv) {
        gameOverDiv.remove();
    }

    const winScreen = document.querySelector('.win-screen');

    if (winScreen) {
        winScreen.remove();
    }

    startGame();
}

document.addEventListener('keydown', function(event) {
    if (
        event.code === 'Space' ||
        event.code === 'ArrowUp'
    ) {
        event.preventDefault();
        jump();
    }
});

const gameBoardElement =
    document.querySelector('.game-board');

if (gameBoardElement) {
    gameBoardElement.addEventListener('click', function(event) {

        if (event.target.closest('.game-over')) {
            return;
        }

        if (event.target.closest('.win-screen')) {
            return;
        }

        jump();
    });
}

if (gameBoardElement) {
    gameBoardElement.addEventListener(
        'touchstart',
        function(event) {

            if (event.target.closest('.game-over')) {
                return;
            }

            if (event.target.closest('.win-screen')) {
                return;
            }

            event.preventDefault();

            jump();
        },
        { passive: false }
    );
}

document.addEventListener('DOMContentLoaded', function() {
    startGame();
});