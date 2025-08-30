document.addEventListener("DOMContentLoaded", () => {
  const boxes = document.querySelectorAll(".box");
  const msgContainer = document.querySelector(".msg-container");
  const msg = document.querySelector("#msg");
  const newGameBtn = document.querySelector("#new-btn");
  const resetGameBtn = document.querySelector("#reset-game-btn");
  const resetScoresBtn = document.querySelector("#reset-scores-btn");
  const pvpBtn = document.querySelector("#pvp-mode-btn");
  const pvbBtn = document.querySelector("#pvb-mode-btn");
  const line = document.querySelector("#winning-line");
  const playerOScoreDisplay = document.querySelector("#player-o-score-display");
  const playerXScoreDisplay = document.querySelector("#player-x-score-display");
  const playerXLabel = document.querySelector("#player-x-label");

  let currentPlayer = "O";
  let board = ["", "", "", "", "", "", "", "", ""];
  let gameActive = true;
  let playerOScore = 0;
  let playerXScore = 0;
  let isPvBot = false;

  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], 
    [0, 3, 6], [1, 4, 7], [2, 5, 8], 
    [0, 4, 8], [2, 4, 6], 
  ];

  const winLineClasses = [
    "line-horizontal-0", "line-horizontal-1", "line-horizontal-2",
    "line-vertical-0", "line-vertical-1", "line-vertical-2",
    "line-diagonal-0", "line-diagonal-1",
  ];

  function resetBoard() {
    board.fill("");
    boxes.forEach((box, i) => {
      box.innerText = "";
      box.disabled = false;
      box.style.color = "";
      box.setAttribute("aria-label", `Tic Tac Toe cell ${i + 1} empty`);
    });
    gameActive = true;
    msgContainer.classList.add("hide");
    line.className = "winning-line hide-line";
    currentPlayer = "O";
  }

  function resetScores() {
    playerOScore = 0;
    playerXScore = 0;
    updateScores();
    resetBoard();
  }

  function updateScores() {
    playerOScoreDisplay.innerText = playerOScore;
    playerXScoreDisplay.innerText = playerXScore;
  }

  function showMessage(text) {
    msg.innerText = text;
    msgContainer.classList.remove("hide");
    gameActive = false;
  }

  function drawLine(index) {
    line.className = `winning-line ${winLineClasses[index]}`;
    line.classList.remove("hide-line");
  }

  function checkWinner() {
    for (let i = 0; i < winPatterns.length; i++) {
      const [a, b, c] = winPatterns[i];
      if (board[a] && board[a] === board[b] && board[b] === board[c]) {
        drawLine(i);
        if (board[a] === "O") {
          playerOScore++;
        } else {
          playerXScore++;
        }
        updateScores();
        showMessage(`Winner: Player ${board[a]}`);
        disableAllBoxes();
        return true;
      }
    }
    if (!board.includes("")) {
      showMessage("It's a Draw!");
      return true;
    }
    return false;
  }

  function disableAllBoxes() {
    boxes.forEach((box) => (box.disabled = true));
  }

  function botMove() {
    disableAllBoxes();
    const bestMove = minimax(board, "X").index;
    board[bestMove] = "X";
    boxes[bestMove].innerText = "X";
    boxes[bestMove].style.color = "#f44336";
    boxes[bestMove].setAttribute("aria-label", `Cell ${bestMove + 1} marked with X`);
    boxes[bestMove].disabled = true;
    currentPlayer = "O";
    if (!checkWinner()) {
      boxes.forEach((box, i) => {
        if (board[i] === "") box.disabled = false;
      });
    }
  }

  function minimax(newBoard, player, alpha = -Infinity, beta = Infinity) {
    const availSpots = newBoard
      .map((val, i) => (val === "" ? i : null))
      .filter((i) => i !== null);
    if (checkWin(newBoard, "X")) return { score: 10 };
    if (checkWin(newBoard, "O")) return { score: -10 };
    if (availSpots.length === 0) return { score: 0 };
    const moves = [];
    for (let i = 0; i < availSpots.length; i++) {
      const move = {};
      move.index = availSpots[i];
      newBoard[availSpots[i]] = player;
      if (player === "X") {
        const result = minimax(newBoard, "O", alpha, beta);
        move.score = result.score;
      } else {
        const result = minimax(newBoard, "X", alpha, beta);
        move.score = result.score;
      }
      newBoard[availSpots[i]] = "";
      moves.push(move);
      if (player === "X") {
        alpha = Math.max(alpha, move.score);
        if (beta <= alpha) break;
      } else {
        beta = Math.min(beta, move.score);
        if (beta <= alpha) break;
      }
    }
    let bestMove;
    if (player === "X") {
      let bestScore = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score > bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score < bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    }
    return moves[bestMove];
  }

  function checkWin(boardToCheck, player) {
    if (!boardToCheck || !player) return false;
    return winPatterns.some((pattern) =>
      pattern.every((index) => boardToCheck[index] === player)
    );
  }

  function handleClick(index) {
    try {
      if (!gameActive || board[index] !== "" || (isPvBot && currentPlayer === "X")) return;
      board[index] = currentPlayer;
      boxes[index].innerText = currentPlayer;
      boxes[index].style.color = currentPlayer === "O" ? "#4caf50" : "#f44336";
      boxes[index].setAttribute("aria-label", `Cell ${index + 1} marked with ${currentPlayer}`);
      boxes[index].disabled = true;
      if (!checkWinner()) {
        currentPlayer = currentPlayer === "O" ? "X" : "O";
        if (isPvBot && currentPlayer === "X") {
          setTimeout(botMove, 300);
        }
      }
    } catch (error) {
      console.error("Error handling click:", error);
      showMessage("An error occurred. Please reset the game.");
    }
  }

  boxes.forEach((box, index) => {
    box.addEventListener("click", () => handleClick(index));
  });

  function setMode(pvbMode) {
    isPvBot = pvbMode;
    resetScores();
    resetBoard();
    pvbBtn.classList.toggle("active", pvbMode);
    pvpBtn.classList.toggle("active", !pvbMode);
    pvbBtn.disabled = pvbMode;
    pvpBtn.disabled = !pvbMode;
    playerXLabel.innerText = pvbMode ? "Bot (X)" : "Player X";
  }

  pvbBtn.addEventListener("click", () => setMode(true));
  pvpBtn.addEventListener("click", () => setMode(false));
  newGameBtn.addEventListener("click", resetBoard);
  resetGameBtn.addEventListener("click", resetBoard);
  resetScoresBtn.addEventListener("click", resetScores);

  setMode(false); 
});