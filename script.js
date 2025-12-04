// FILENAME: script.js
// PURPOSE:
//  - Game logic for Guess the Number
//  - Page transitions and UI interactions
//  - Custom confetti animation system

// --- GAME STATE ---
let secretNumber;
let guessCount = 0;
let maxGuesses = 10;
let gameActive = false;
let winningStreak = 0;
let bestScore = null; // Stores the best (lowest) number of guesses

// --- DOM ELEMENTS ---
const landingPage = document.getElementById('landing-page');
const gamePage = document.getElementById('game-page');
const startBtn = document.getElementById('start-btn');
const guessInput = document.getElementById('guess-input');
const submitBtn = document.getElementById('submit-btn');
const feedback = document.getElementById('feedback');
const guessesLeftEl = document.getElementById('guesses-left');
const totalGuessesEl = document.getElementById('total-guesses');
const winningStreakEl = document.getElementById('winning-streak');
const bestScoreEl = document.getElementById('best-score');
const guessHistory = document.getElementById('guess-history');
const winMessage = document.getElementById('win-message');
const loseMessage = document.getElementById('lose-message');
const playAgainWinBtn = document.getElementById('play-again-win');
const playAgainLoseBtn = document.getElementById('play-again-lose');
const secretNumberEl = document.getElementById('secret-number');
const winDetailEl = document.getElementById('win-detail');
const confettiCanvas = document.getElementById('confetti-canvas');

// --- INITIALIZATION ---
confettiCanvas.width = window.innerWidth;
confettiCanvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
});

// --- PAGE TRANSITIONS ---
startBtn.addEventListener('click', startGame);
playAgainWinBtn.addEventListener('click', resetGame);
playAgainLoseBtn.addEventListener('click', resetGame);

function startGame() {
    landingPage.classList.remove('active');
    gamePage.classList.add('active');
    
    // Generate random number between 1-100
    secretNumber = Math.floor(Math.random() * 100) + 1;
    guessCount = 0;
    gameActive = true;
    
    // Reset UI
    feedback.textContent = '';
    feedback.className = 'game-feedback';
    guessHistory.innerHTML = '';
    winMessage.classList.add('hidden');
    loseMessage.classList.add('hidden');
    guessInput.value = '';
    guessInput.disabled = false;
    submitBtn.disabled = false;
    
    updateStats();
    guessInput.focus();
}

function resetGame() {
    startGame();
}

// --- GAME LOGIC ---
submitBtn.addEventListener('click', handleGuess);
guessInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && gameActive && !submitBtn.disabled) {
        handleGuess();
    }
});

function handleGuess() {
    if (!gameActive) return;
    
    const guess = parseInt(guessInput.value);
    
    // Validation
    if (isNaN(guess) || guess < 1 || guess > 100) {
        feedback.textContent = 'Please enter a number between 1 and 100!';
        feedback.className = 'game-feedback';
        guessInput.value = '';
        guessInput.focus();
        return;
    }
    
    guessCount++;
    const guessesRemaining = maxGuesses - guessCount;
    
    // Check if guess is correct
    if (guess === secretNumber) {
        handleWin();
        return;
    }
    
    // Check if out of guesses
    if (guessesRemaining <= 0) {
        handleLose();
        return;
    }
    
    // Provide feedback
    const isHigher = guess < secretNumber;
    feedback.textContent = isHigher ? 'Higher!' : 'Lower!';
    feedback.className = `game-feedback ${isHigher ? 'higher' : 'lower'}`;
    
    // Add to history
    addToHistory(guess, isHigher);
    
    // Update stats
    updateStats();
    
    // Clear input and focus
    guessInput.value = '';
    guessInput.focus();
}

function handleWin() {
    gameActive = false;
    guessInput.disabled = true;
    submitBtn.disabled = true;
    
    feedback.textContent = 'Correct!';
    feedback.className = 'game-feedback correct';
    
    // Update winning streak
    winningStreak++;
    
    // Update best score (lower is better)
    if (bestScore === null || guessCount < bestScore) {
        bestScore = guessCount;
    }
    
    // Show win message
    winDetailEl.textContent = `It took you ${guessCount} ${guessCount === 1 ? 'guess' : 'guesses'}!`;
    winMessage.classList.remove('hidden');
    
    // Update stats display
    updateStats();
    
    // Trigger confetti
    triggerConfetti();
}

function handleLose() {
    gameActive = false;
    guessInput.disabled = true;
    submitBtn.disabled = true;
    
    feedback.textContent = 'Game Over!';
    feedback.className = 'game-feedback';
    
    // Reset winning streak on loss
    winningStreak = 0;
    
    // Show lose message
    secretNumberEl.textContent = secretNumber;
    loseMessage.classList.remove('hidden');
    
    // Update stats display
    updateStats();
}

function addToHistory(guess, isHigher) {
    const guessItem = document.createElement('div');
    guessItem.className = `guess-item ${isHigher ? 'higher' : 'lower'}`;
    guessItem.textContent = `Guess #${guessCount}: ${guess}`;
    guessHistory.insertBefore(guessItem, guessHistory.firstChild);
}

function updateStats() {
    guessesLeftEl.textContent = maxGuesses - guessCount;
    totalGuessesEl.textContent = guessCount;
    winningStreakEl.textContent = winningStreak;
    bestScoreEl.textContent = bestScore !== null ? bestScore : '—';
}

// --- CONFETTI ANIMATION ---
class ConfettiParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = Math.random() * -4 - 2;
        this.size = Math.random() * 16 + 10; // Bigger confetti (was 8+4, now 16+10)
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 15;
        this.color = this.getRandomColor();
        this.gravity = 0.2;
        this.fade = 1;
        this.fadeSpeed = Math.random() * 0.015 + 0.008;
    }
    
    getRandomColor() {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
            '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
            '#F8B739', '#EA5455', '#2ECC71', '#3498DB'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.rotation += this.rotationSpeed;
        this.fade -= this.fadeSpeed;
        
        // Add some air resistance
        this.vx *= 0.99;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.fade);
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        
        // Draw confetti piece (rectangle)
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        
        // Add some shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size / 3);
        
        ctx.restore();
    }
    
    isOffScreen() {
        return this.y > confettiCanvas.height || this.fade <= 0;
    }
}

let confettiParticles = [];
let confettiAnimationId = null;

function triggerConfetti() {
    const particleCount = 200; // More particles for bigger effect
    const centerX = confettiCanvas.width / 2;
    const startY = 0;
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
        const x = centerX + (Math.random() - 0.5) * 300; // Wider spread
        confettiParticles.push(new ConfettiParticle(x, startY));
    }
    
    // Start animation if not already running
    if (!confettiAnimationId) {
        animateConfetti();
    }
}

function animateConfetti() {
    const ctx = confettiCanvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    // Update and draw particles
    for (let i = confettiParticles.length - 1; i >= 0; i--) {
        const particle = confettiParticles[i];
        particle.update();
        particle.draw(ctx);
        
        // Remove off-screen particles
        if (particle.isOffScreen()) {
            confettiParticles.splice(i, 1);
        }
    }
    
    // Continue animation if there are particles
    if (confettiParticles.length > 0) {
        confettiAnimationId = requestAnimationFrame(animateConfetti);
    } else {
        confettiAnimationId = null;
    }
}

