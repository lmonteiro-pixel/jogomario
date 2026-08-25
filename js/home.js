const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');
const startLink = document.getElementById('start-link');
const gameBoard = document.getElementById('game-board');
const mario = document.getElementById('mario');
const pipe = document.getElementById('pipe');
const clouds = document.getElementById('clouds');
const scoreElement = document.getElementById('score');

let isJumping = false;
let gameOver = false;
let score = 0;
let gameInterval;
let scoreInterval;
let jumpTimeout;


function startGame() {
    
    startScreen.style.display = 'none';
    gameBoard.style.display = 'block';
    
    mario.style.bottom = '0';
    mario.classList.remove('jump');
    pipe.style.animation = 'pipe-animation 2s infinite linear';
    clouds.style.animation = 'clouds-animation 20s infinite linear';
    
   
    score = 0;
    scoreElement.textContent = '0';
    gameOver = false;
    isJumping = false;
    

    const gameOverDiv = document.querySelector('.game-over');
    if (gameOverDiv) gameOverDiv.remove();
    
   
    if (gameInterval) clearInterval(gameInterval);
    if (scoreInterval) clearInterval(scoreInterval);
    if (jumpTimeout) clearTimeout(jumpTimeout);
    
  
    gameInterval = setInterval(checkCollision, 10);
    scoreInterval = setInterval(() => {
        if (!gameOver) {
            score++;
            scoreElement.textContent = score;
        }
    }, 100);
}

function jump() {
    if (gameOver || isJumping) return;
    
    isJumping = true;
    mario.classList.add('jump');
    
    jumpTimeout = setTimeout(() => {
        mario.classList.remove('jump');
        isJumping = false;
    }, 600);
}

function checkCollision() {
    if (gameOver) return;
    
    const marioRect = mario.getBoundingClientRect();
    const pipeRect = pipe.getBoundingClientRect();
    const gameRect = gameBoard.getBoundingClientRect();
    
    const marioLeft = marioRect.left - gameRect.left;
    const marioRight = marioRect.right - gameRect.left;
    const pipeLeft = pipeRect.left - gameRect.left;
    const pipeRight = pipeRect.right - gameRect.left;
    const marioBottom = marioRect.bottom - gameRect.top;
    const pipeBottom = pipeRect.bottom - gameRect.top;
    
    const collision = (
        marioRight > pipeLeft + 10 &&
        marioLeft < pipeRight - 10 &&
        marioBottom > pipeBottom - 75
    );
    
    if (collision && !gameOver) {
        gameOver = true;
        pipe.style.animation = 'none';
        clouds.style.animation = 'none';
        clearInterval(gameInterval);
        clearInterval(scoreInterval);
        showGameOver();
    }
}

function showGameOver() {
    const gameOverDiv = document.createElement('div');
    gameOverDiv.className = 'game-over';
    gameOverDiv.innerHTML = `
        <h2>💀 GAME OVER</h2>
        <p>🏆 Pontuação: <strong>${score}</strong></p>
        <button onclick="restartGame()">🔄 JOGAR NOVAMENTE</button>
    `;
    gameBoard.appendChild(gameOverDiv);
}

function restartGame() {
    const gameOverDiv = document.querySelector('.game-over');
    if (gameOverDiv) gameOverDiv.remove();
    startGame();
}

startLink.addEventListener('click', (e) => {
    e.preventDefault();
    startGame();
});

document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault();
        
        if (startScreen.style.display !== 'none') {
            startGame();
        } else {
            jump();
        }
    }
});

gameBoard.addEventListener('click', (e) => {
    if (e.target.closest('.game-over')) return;
    if (startScreen.style.display === 'none') {
        jump();
    }
});

console.log('🍄 Mario Jump carregado! Clique no botão ou pressione ESPAÇO para começar.');