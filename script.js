const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const gameModeSelect = document.getElementById("gameModeSelect");
const scoreXText = document.getElementById("scoreX");
const scoreOText = document.getElementById("scoreO");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;
let scoreX = 0;
let scoreO = 0;
let isSinglePlayer = false;

const winningPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function updateThemeButtonText() {
  const isDarkMode = document.body.classList.contains("dark-mode");
  themeToggleBtn.textContent = isDarkMode ? "Light Mode" : "Dark Mode";
}

function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  const isDarkMode = document.body.classList.contains("dark-mode");
  localStorage.setItem("ticTacToeDarkMode", String(isDarkMode));
  updateThemeButtonText();
}

function loadSavedTheme() {
  const savedDarkMode = localStorage.getItem("ticTacToeDarkMode") === "true";
  if (savedDarkMode) {
    document.body.classList.add("dark-mode");
  }
  updateThemeButtonText();
}

function updateTurnStatus() {
  if (isSinglePlayer && currentPlayer === "O") {
    statusText.textContent = "Bot is thinking...";
    return;
  }
  statusText.textContent = `Player ${currentPlayer}'s turn`;
}

function evaluateBoardAfterMove() {
  if (checkWinner()) {
    if (currentPlayer === "X") {
      scoreX += 1;
    } else {
      scoreO += 1;
    }
    updateScoreUI();
    statusText.textContent = isSinglePlayer && currentPlayer === "O"
      ? "Bot wins!"
      : `Player ${currentPlayer} wins!`;
    gameActive = false;
    disableBoard();
    return true;
  }

  if (checkDraw()) {
    statusText.textContent = "It's a draw!";
    gameActive = false;
    return true;
  }

  return false;
}

function makeMove(index) {
  if (!gameActive || board[index] !== "") {
    return false;
  }

  board[index] = currentPlayer;
  cells[index].textContent = currentPlayer;
  return true;
}

function findWinningMove(player) {
  for (const pattern of winningPatterns) {
    const [a, b, c] = pattern;
    const values = [board[a], board[b], board[c]];
    const playerCount = values.filter((value) => value === player).length;
    const emptyCount = values.filter((value) => value === "").length;

    if (playerCount === 2 && emptyCount === 1) {
      if (board[a] === "") return a;
      if (board[b] === "") return b;
      return c;
    }
  }
  return -1;
}

function getBotMove() {
  // Priority: win -> block -> center -> corner -> random
  const winMove = findWinningMove("O");
  if (winMove !== -1) return winMove;

  const blockMove = findWinningMove("X");
  if (blockMove !== -1) return blockMove;

  if (board[4] === "") return 4;

  const corners = [0, 2, 6, 8].filter((index) => board[index] === "");
  if (corners.length > 0) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  const availableMoves = board
    .map((value, index) => (value === "" ? index : -1))
    .filter((index) => index !== -1);

  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

function playBotTurn() {
  if (!isSinglePlayer || !gameActive || currentPlayer !== "O") {
    return;
  }

  statusText.textContent = "Bot is thinking...";

  setTimeout(() => {
    if (!gameActive || currentPlayer !== "O") {
      return;
    }

    const botMoveIndex = getBotMove();
    makeMove(botMoveIndex);

    if (evaluateBoardAfterMove()) {
      return;
    }

    currentPlayer = "X";
    updateTurnStatus();
  }, 350);
}

function handleCellClick(event) {
  const index = Number(event.target.dataset.index);

  // In single-player mode, the human only plays as X.
  if (isSinglePlayer && currentPlayer !== "X") {
    return;
  }

  if (!makeMove(index)) {
    return;
  }

  if (evaluateBoardAfterMove()) {
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateTurnStatus();

  if (isSinglePlayer) {
    playBotTurn();
  }
}

function checkWinner() {
  for (const pattern of winningPatterns) {
    const [a, b, c] = pattern;
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return true;
    }
  }
  return false;
}

function checkDraw() {
  return board.every((cell) => cell !== "");
}

function disableBoard() {
  cells.forEach((cell) => {
    cell.disabled = true;
  });
}

function updateScoreUI() {
  scoreXText.textContent = String(scoreX);
  scoreOText.textContent = String(scoreO);
}

function resetGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  gameActive = true;
  updateTurnStatus();

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.disabled = false;
  });
}

function handleGameModeChange() {
  isSinglePlayer = gameModeSelect.value === "single-player";
  resetGame();
}

cells.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

restartBtn.addEventListener("click", resetGame);
themeToggleBtn.addEventListener("click", toggleTheme);
gameModeSelect.addEventListener("change", handleGameModeChange);

loadSavedTheme();
