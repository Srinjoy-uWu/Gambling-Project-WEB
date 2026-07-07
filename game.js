/**
 * SlotForge — game.js
 * Browser-based slot machine with game logic ported from CLI script.js
 * Constants, spin(), transpose(), and getWinnings() kept identical.
 * All I/O replaced with DOM manipulation.
 */

'use strict';

/* ============================================================
   CONSTANTS  (identical to CLI version)
   ============================================================ */
const ROWS = 3;
const COLS = 3;

const SYMBOLS_COUNT = {
  A: 3,
  B: 4,
  C: 6,
  D: 8,
};

const SYMBOLS_VALUES = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
};

/* Symbol display config (colours match CSS) */
const SYMBOL_META = {
  A: { color: '#ffd700', emoji: '🅰' },
  B: { color: '#c0c0f0', emoji: '🅱' },
  C: { color: '#90ee90', emoji: '©' },
  D: { color: '#87ceeb', emoji: '🄳' },
};

/* ============================================================
   CORE GAME FUNCTIONS  (ported 1-to-1 from CLI)
   ============================================================ */

/**
 * spin() — builds a weighted symbol pool and randomly fills a 3×3 reel grid.
 * Returns column-oriented reels (same as CLI).
 */
const spin = () => {
  const symbols = [];
  for (const [symbol, count] of Object.entries(SYMBOLS_COUNT)) {
    for (let i = 0; i < count; i++) {
      symbols.push(symbol);
    }
  }

  const reels = [];
  for (let i = 0; i < COLS; i++) {
    reels.push([]);
    const reelSymbols = [...symbols]; // copy so we can splice without mutation
    for (let j = 0; j < ROWS; j++) {
      const randomIndex = Math.floor(Math.random() * reelSymbols.length);
      const selectedSymbol = reelSymbols[randomIndex];
      reels[i].push(selectedSymbol);
      reelSymbols.splice(randomIndex, 1);
    }
  }
  return reels;
};

/**
 * transpose() — converts column-based reel data into row arrays for display.
 * Identical logic to CLI.
 */
const transpose = (reels) => {
  const rows = [];
  for (let i = 0; i < ROWS; i++) {
    rows.push([]);
    for (let j = 0; j < COLS; j++) {
      rows[i].push(reels[j][i]);
    }
  }
  return rows;
};

/**
 * getWinnings() — checks each bet line for matching symbols and calculates payout.
 * Returns { winnings, winningRows[] } (added winningRows for DOM highlight).
 * Core arithmetic identical to CLI.
 */
const getWinnings = (rows, bet, lines) => {
  let winnings = 0;
  const winningRows = [];

  for (let row = 0; row < lines; row++) {
    const symbols = rows[row];
    let allSame = true;

    for (const symbol of symbols) {
      if (symbol !== symbols[0]) {
        allSame = false;
        break;
      }
    }

    if (allSame) {
      winnings += bet * SYMBOLS_VALUES[symbols[0]];
      winningRows.push(row);
    }
  }

  return { winnings, winningRows };
};

/* ============================================================
   STATE
   ============================================================ */
let balance = 0;
let selectedLines = 1;
let lastRows = null;      // grid after last spin
let stats = { spins: 0, wins: 0, bestWin: 0 };

/* ============================================================
   DOM REFS
   ============================================================ */
const depositScreen  = document.getElementById('deposit-screen');
const gameScreen     = document.getElementById('game-screen');
const depositInput   = document.getElementById('deposit-input');
const depositError   = document.getElementById('deposit-error');
const depositBtn     = document.getElementById('deposit-btn');
const balanceEl      = document.getElementById('balance-value');
const betInput       = document.getElementById('bet-input');
const betError       = document.getElementById('bet-error');
const wagerValue     = document.getElementById('wager-value');
const spinBtn        = document.getElementById('spin-btn');
const resultMsg      = document.getElementById('result-msg');
const cashoutBtn     = document.getElementById('cashout-btn');
const winBanner      = document.getElementById('win-banner');
const winBannerText  = document.getElementById('win-banner-text');
const gameoverOverlay  = document.getElementById('gameover-overlay');
const gameoverRestart  = document.getElementById('gameover-restart');
const cashoutOverlay   = document.getElementById('cashout-overlay');
const cashoutRestart   = document.getElementById('cashout-restart');
const cashoutAmount    = document.getElementById('cashout-amount');
const statSpins        = document.getElementById('stat-spins');
const statWins         = document.getElementById('stat-wins');
const statBest         = document.getElementById('stat-best');

/* ============================================================
   HELPERS
   ============================================================ */
const fmt = (n) => '$' + n.toFixed(2);

const showError = (el, msg) => { el.textContent = msg; };
const clearError = (el) => { el.textContent = ''; };

const setBalance = (n) => {
  balance = n;
  balanceEl.textContent = fmt(n);
  balanceEl.classList.remove('bump');
  void balanceEl.offsetWidth; // reflow to restart animation
  balanceEl.classList.add('bump');
};

const getCell = (row, col) => document.getElementById(`cell-${row}-${col}`);
const getIndicator = (row) => document.getElementById(`indicator-${row}`);

const clearGrid = () => {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = getCell(r, c);
      cell.className = 'reel-cell';
      cell.removeAttribute('data-sym');
      cell.querySelector('.symbol').textContent = '?';
      cell.querySelector('.symbol').style.color = '';
    }
    getIndicator(r).className = 'row-indicator';
  }
};

/** Update row indicators to show which lines are active */
const updateIndicators = () => {
  for (let r = 0; r < ROWS; r++) {
    const ind = getIndicator(r);
    ind.classList.toggle('active', r < selectedLines);
  }
};

/** Render the 3×3 grid with symbol values */
const renderGrid = (rows) => {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const sym = rows[r][c];
      const cell = getCell(r, c);
      cell.setAttribute('data-sym', sym);
      const span = cell.querySelector('.symbol');
      span.textContent = sym;
      span.style.color = SYMBOL_META[sym]?.color || '#fff';
    }
  }
};

/** Highlight winning rows with glow effect */
const highlightWins = (winningRows) => {
  for (const row of winningRows) {
    for (let c = 0; c < COLS; c++) {
      getCell(row, c).classList.add('win');
    }
    const ind = getIndicator(row);
    ind.classList.add('win-row');
    ind.classList.remove('active');
  }
};

/** Show/hide the win banner */
const showWinBanner = (text) => {
  if (text) {
    winBannerText.textContent = text;
    winBanner.classList.add('active');
  } else {
    winBanner.classList.remove('active');
    winBannerText.textContent = '';
  }
};

/** Update wager display */
const updateWager = () => {
  const bet = parseFloat(betInput.value) || 0;
  wagerValue.textContent = fmt(bet * selectedLines);
};

/** Update session stats display */
const updateStats = () => {
  statSpins.textContent = stats.spins;
  statWins.textContent  = stats.wins;
  statBest.textContent  = fmt(stats.bestWin);
};

/** Confetti burst for big wins */
const confetti = (count = 40) => {
  const colors = ['#ffd700', '#ffcc44', '#f5a623', '#fff', '#38d9a9', '#ff6b6b'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left: ${Math.random() * 100}vw;
      top: ${20 + Math.random() * 40}vh;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-delay: ${Math.random() * 0.4}s;
      animation-duration: ${1 + Math.random()}s;
      transform: rotate(${Math.random() * 360}deg);
    `;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
};

/* ============================================================
   SCREEN TRANSITIONS
   ============================================================ */
const showGame = () => {
  depositScreen.classList.remove('active');
  gameScreen.classList.add('active');
};

const showDeposit = () => {
  gameScreen.classList.remove('active');
  depositScreen.classList.add('active');
  depositInput.value = '';
  clearError(depositError);
};

const resetGame = () => {
  clearGrid();
  showWinBanner(null);
  resultMsg.textContent = '';
  resultMsg.className   = 'result-msg';
  betInput.value = '';
  clearError(betError);
  updateWager();
  stats = { spins: 0, wins: 0, bestWin: 0 };
  updateStats();
  updateIndicators();
};

/* ============================================================
   DEPOSIT FLOW
   ============================================================ */
depositBtn.addEventListener('click', () => {
  const val = parseFloat(depositInput.value);

  if (isNaN(val) || val <= 0) {
    showError(depositError, 'Please enter a valid amount greater than $0.');
    depositInput.focus();
    return;
  }

  clearError(depositError);
  setBalance(val);
  resetGame();
  showGame();
});

depositInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') depositBtn.click();
});

/* Quick deposit buttons */
document.querySelectorAll('.quick-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    depositInput.value = btn.dataset.amount;
    clearError(depositError);
  });
});

/* ============================================================
   LINES SELECTION
   ============================================================ */
document.querySelectorAll('.line-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.line-btn').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    selectedLines = parseInt(btn.dataset.lines, 10);
    updateIndicators();
    updateWager();
  });
});

/* ============================================================
   BET QUICK-FILL
   ============================================================ */
document.querySelectorAll('.bet-quick-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const frac = parseFloat(btn.dataset.frac);
    // All-in is frac=1 but split by lines; quick fill sets per-line bet
    const perLine = Math.max(1, Math.floor((balance * frac) / selectedLines));
    betInput.value = perLine;
    clearError(betError);
    updateWager();
  });
});

betInput.addEventListener('input', () => {
  clearError(betError);
  updateWager();
});

/* ============================================================
   SPIN LOGIC
   ============================================================ */
let isSpinning = false;

spinBtn.addEventListener('click', () => {
  if (isSpinning) return;

  const bet = parseFloat(betInput.value);

  // --- Validation ---
  if (isNaN(bet) || bet <= 0) {
    showError(betError, 'Enter a valid bet amount.');
    betInput.focus();
    return;
  }

  const totalWager = bet * selectedLines;

  if (totalWager > balance) {
    showError(betError, `Total wager $${totalWager.toFixed(2)} exceeds balance ${fmt(balance)}.`);
    return;
  }

  clearError(betError);

  // --- Deduct wager ---
  setBalance(balance - totalWager);
  isSpinning = true;
  spinBtn.classList.add('spinning');
  spinBtn.disabled = true;
  cashoutBtn.disabled = true;

  // Clear previous result state
  clearGrid();
  showWinBanner(null);
  resultMsg.textContent = '';
  resultMsg.className = 'result-msg';
  updateIndicators();

  // --- Animate spinning cells ---
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      getCell(r, c).classList.add('spinning');
      getCell(r, c).querySelector('.symbol').textContent = '?';
    }
  }

  // Reveal with staggered column delays (visual flair)
  const reels   = spin();
  const rows    = transpose(reels);
  lastRows      = rows;

  const revealColumn = (col, delay) => {
    setTimeout(() => {
      for (let r = 0; r < ROWS; r++) {
        const cell = getCell(r, col);
        cell.classList.remove('spinning');
        const sym = rows[r][col];
        cell.setAttribute('data-sym', sym);
        const span = cell.querySelector('.symbol');
        span.textContent = sym;
        span.style.color = SYMBOL_META[sym]?.color || '#fff';
      }

      // After last column lands, evaluate result
      if (col === COLS - 1) {
        setTimeout(() => resolveResult(rows, bet), 200);
      }
    }, delay);
  };

  revealColumn(0, 350);
  revealColumn(1, 600);
  revealColumn(2, 850);
});

/** Called after the grid is fully revealed */
const resolveResult = (rows, bet) => {
  const { winnings, winningRows } = getWinnings(rows, bet, selectedLines);

  stats.spins++;

  if (winnings > 0) {
    setBalance(balance + winnings);
    highlightWins(winningRows);
    showWinBanner(`You won ${fmt(winnings)}! 🎉`);
    resultMsg.textContent = `+${fmt(winnings)} — ${winningRows.length > 1 ? winningRows.length + ' winning lines!' : 'Winning line!'}`;
    resultMsg.className = 'result-msg win';
    stats.wins++;
    if (winnings > stats.bestWin) stats.bestWin = winnings;
    if (winnings >= bet * selectedLines * 3) confetti(60);  // big win confetti
    else confetti(20);
  } else {
    showWinBanner(null);
    resultMsg.textContent = 'No match — spin again!';
    resultMsg.className = 'result-msg loss';
  }

  updateStats();

  // Re-enable controls
  isSpinning = false;
  spinBtn.classList.remove('spinning');
  spinBtn.disabled = false;
  cashoutBtn.disabled = false;

  // Check game-over
  if (balance <= 0) {
    setTimeout(() => {
      gameoverOverlay.hidden = false;
    }, 800);
  }
};

/* ============================================================
   CASH OUT
   ============================================================ */
cashoutBtn.addEventListener('click', () => {
  cashoutAmount.textContent = fmt(balance);
  cashoutOverlay.hidden = false;
});

cashoutRestart.addEventListener('click', () => {
  cashoutOverlay.hidden = true;
  showDeposit();
});

/* ============================================================
   GAME OVER
   ============================================================ */
gameoverRestart.addEventListener('click', () => {
  gameoverOverlay.hidden = true;
  showDeposit();
});

/* ============================================================
   INIT
   ============================================================ */
(function init() {
  updateIndicators();
  updateWager();
  depositInput.focus();
})();
