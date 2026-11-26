// ========================================
// TICTACTOON - GAME LOGIC
// ========================================

// PLAYER INFORMATION
const savedNickname = localStorage.getItem("tictactoon_playerNickname");

const playerNickname = savedNickname
? savedNickname.trim().slice(0, 16)
: "Player";

const selectedCharacterId = Number(
localStorage.getItem("tictactoon_selectedCharacter")
) || 1;

// GAME ELEMENTS
const cells = document.querySelectorAll(".game-cell");
const playerProfile = document.getElementById("playerProfile");
const aiProfile = document.getElementById("aiProfile");
const turnMessage = document.getElementById("turnMessage");
const turnIcon = document.getElementById("turnIcon");

const playerScoreElement = document.getElementById("playerScore");
const aiScoreElement = document.getElementById("aiScore");

const playerNameElement = document.getElementById("playerName");
const playerScoreName = document.getElementById("playerScoreName");
const nicknameHeading = document.getElementById("playerNickname");

const playerImage = document.getElementById("playerImage");
const aiImage = document.getElementById("aiImage");

const restartButton = document.getElementById("restartButton");
const changeCharacterButton = document.getElementById("changeCharacterButton");

// GAME SETTINGS
let HUMAN = "🐝";
let AI = "🌼";

let board = Array(9).fill("");
let currentTurn = HUMAN;
let gameOver = false;

// LEVEL PROGRESSION
let currentLevel = 1;

const gameThemes = [
    {
        name: "Honeybees & Flowers",
        playerSymbol: "🐝",
        aiSymbol: "🌼"
    },
    {
        name: "Pizza Party",
        playerSymbol: "🍕",
        aiSymbol: "🫒"
    },
    {
        name: "Space Adventure",
        playerSymbol: "🚀",
        aiSymbol: "👽"
    },
    {
        name: "Halloween",
        playerSymbol: "🎃",
        aiSymbol: "👻"
    },
    {
        name: "Coffee Café",
        playerSymbol: "☕",
        aiSymbol: "🫘"
    }
];

let nextLevelTimer;

let playerScore = 0;
let aiScore = 0;

// ========================================
// LOAD PLAYER INFORMATION
// ========================================

playerNameElement.textContent = playerNickname;
playerScoreName.textContent = playerNickname;
nicknameHeading.textContent = playerNickname;

playerImage.src =
`images/characters/character${selectedCharacterId}.png`;

aiImage.src = "images/characters/character2.png";

// ========================================
// TURN INDICATOR
// ========================================



function startNextLevel() {
    // Hide the result popup first
    const levelPopup = document.getElementById("levelPopup");

    if (levelPopup) {
        levelPopup.hidden = true;
    }

    // If all 5 levels are completed
    if (currentLevel >= 5) {
        turnIcon.textContent = "🏆";
        turnMessage.textContent =
            "All 5 levels completed! Championship time!";

        return;
    }

    // Move to the next level
    currentLevel++;

    const theme = gameThemes[currentLevel - 1];

    // Update level number
    document.getElementById("levelNumber").textContent =
        currentLevel;

    // Update player and AI symbols
    HUMAN = theme.playerSymbol;
    AI = theme.aiSymbol;

    // Apply the new theme
    document.body.dataset.theme = currentLevel;

    // Reset the board
    board = Array(9).fill("");
    currentTurn = HUMAN;
    gameOver = false;

    // Re-enable all board cells
    cells.forEach(cell => {
        cell.disabled = false;
    });

    // Render the fresh board
    renderBoard();
    updateTurnDisplay();

    // Announce the new level
    turnIcon.textContent = "🎉";
    turnMessage.textContent =
        `Level ${currentLevel}: ${theme.name}!`;
}






function updateTurnDisplay() {
playerProfile.classList.toggle(
"active-turn",
currentTurn === HUMAN && !gameOver
);

aiProfile.classList.toggle(
    "active-turn",
    currentTurn === AI && !gameOver
);

const playerIndicator = playerProfile.querySelector(".turn-indicator");
const aiIndicator = aiProfile.querySelector(".turn-indicator");

playerIndicator.textContent =
    currentTurn === HUMAN && !gameOver ? "YOUR TURN" : "";

aiIndicator.textContent =
    currentTurn === AI && !gameOver ? "AI TURN" : "";

if (!gameOver) {
    turnIcon.textContent = currentTurn === HUMAN ? "🌷" : "🤖";

    turnMessage.textContent = currentTurn === HUMAN
        ? `${playerNickname}, it's your turn!`
        : "Toon Bot is thinking...";
}


}

// ========================================
// RENDER BOARD
// ========================================

function renderBoard() {
cells.forEach((cell, index) => {
cell.textContent = board[index];
cell.disabled = gameOver || board[index] !== "" ||
currentTurn !== HUMAN;


    cell.setAttribute(
        "aria-label",
        board[index]
            ? `Cell ${index + 1}: ${board[index]}`
            : `Empty cell ${index + 1}`
    );

    cell.style.color = board[index] === HUMAN
        ? "#D76BB9"
        : "#7C68D8";
});


}

// ========================================
// CHECK WINNER
// ========================================

const winningCombinations = [
[0, 1, 2],
[3, 4, 5],
[6, 7, 8],
[0, 3, 6],
[1, 4, 7],
[2, 5, 8],
[0, 4, 8],
[2, 4, 6]
];

function getWinner(currentBoard) {
for (const combination of winningCombinations) {
const [a, b, c] = combination;


    if (
        currentBoard[a] &&
        currentBoard[a] === currentBoard[b] &&
        currentBoard[a] === currentBoard[c]
    ) {
        return currentBoard[a];
    }
}

return null;


}

// ========================================
// AI - MINIMAX
// ========================================

function minimax(currentBoard, isMaximizing) {
const winner = getWinner(currentBoard);


if (winner === AI) return 10;
if (winner === HUMAN) return -10;

const emptyCells = currentBoard
    .map((value, index) => value === "" ? index : null)
    .filter(index => index !== null);

if (emptyCells.length === 0) return 0;

if (isMaximizing) {
    let bestScore = -Infinity;

    for (const index of emptyCells) {
        currentBoard[index] = AI;

        const score = minimax(currentBoard, false);

        currentBoard[index] = "";
        bestScore = Math.max(bestScore, score);
    }

    return bestScore;
}

let bestScore = Infinity;

for (const index of emptyCells) {
    currentBoard[index] = HUMAN;

    const score = minimax(currentBoard, true);

    currentBoard[index] = "";
    bestScore = Math.min(bestScore, score);
}

return bestScore;


}


function getAIMove() {
    const emptyCells = board
        .map((value, index) => value === "" ? index : null)
        .filter(index => index !== null);

    if (emptyCells.length === 0) return -1;

    // 1. If AI can win immediately, take the winning move.
    for (const index of emptyCells) {
        board[index] = AI;
        const winner = getWinner(board);
        board[index] = "";

        if (winner === AI) {
            return index;
        }
    }

    // 2. Block the player if they can win on their next move.
    for (const index of emptyCells) {
        board[index] = HUMAN;
        const winner = getWinner(board);
        board[index] = "";

        if (winner === HUMAN) {
            return index;
        }
    }

    // 3. Sometimes choose a random legal move to make AI beatable.
    // This gives the player more opportunities to win.
    if (Math.random() < 0.45) {
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }

    // 4. Otherwise, use minimax to choose a strong move.
    let bestScore = -Infinity;
    let bestMoves = [];

    for (const index of emptyCells) {
        board[index] = AI;

        const score = minimax(board, false);

        board[index] = "";

        if (score > bestScore) {
            bestScore = score;
            bestMoves = [index];
        } else if (score === bestScore) {
            bestMoves.push(index);
        }
    }

    return bestMoves[
        Math.floor(Math.random() * bestMoves.length)
    ];
}



// ========================================
// UNLOCK NEXT CHARACTER
// ========================================

function unlockNextCharacter() {
const storageKey = "tictactoon_unlockedCharacters";


let unlockedCharacters;

try {
    unlockedCharacters = JSON.parse(
        localStorage.getItem(storageKey)
    );
} catch {
    unlockedCharacters = null;
}

if (
    !Array.isArray(unlockedCharacters) ||
    unlockedCharacters.length === 0
) {
    unlockedCharacters = [1, 2, 3, 4, 5];
}

// Support either numeric IDs or character objects.
const unlockedIds = unlockedCharacters.map(character =>
    typeof character === "object"
        ? Number(character.id)
        : Number(character)
);

for (let id = 1; id <= 20; id++) {
    if (!unlockedIds.includes(id)) {
        unlockedCharacters.push(id);

        localStorage.setItem(
            storageKey,
            JSON.stringify(unlockedCharacters)
        );

        return id;
    }
}

return null;


}


// Start the next level after this game ends



// ========================================
// END GAME
// ========================================


function finishGame(result) {
    if (gameOver) return;

    gameOver = true;

    // Get the completed level's theme before moving forward
    const completedTheme = gameThemes[currentLevel - 1];

    let winnerText = "";
    let popupIcon = "🏆";
    let popupMessage = "";

    if (result === HUMAN) {
        playerScore++;
        playerScoreElement.textContent = playerScore;

        const unlockedId = unlockNextCharacter();

        winnerText = `${playerNickname} won Level ${currentLevel}! 🎉`;
        popupIcon = "🏆";
        popupMessage = unlockedId
            ? `Amazing! You unlocked Toon ${unlockedId}! 🎁`
            : "Amazing performance! Keep going! 🌟";

        turnIcon.textContent = "🏆";
        turnMessage.textContent = winnerText;

    } else if (result === AI) {
        aiScore++;
        aiScoreElement.textContent = aiScore;

        winnerText = "Toon Bot won this level!";
        popupIcon = "🤖";
        popupMessage = "Don't give up! The next level is waiting. 💜";

        turnIcon.textContent = "🤖";
        turnMessage.textContent = winnerText;

    } else {
        winnerText = "It's a Draw! 🤝";
        popupIcon = "🤝";
        popupMessage = "A close match! Let's see what happens next. 🌸";

        turnIcon.textContent = "🤝";
        turnMessage.textContent = winnerText;
    }

    updateTurnDisplay();
    renderBoard();

    // Prevent further moves after the game ends
    cells.forEach(cell => {
        cell.disabled = true;
    });

    // Fill the Level Result Popup
    document.getElementById("popupIcon").textContent = popupIcon;
    document.getElementById("popupLevelTitle").textContent =
        `Level ${currentLevel} Completed!`;

    document.getElementById("popupThemeName").textContent =
        completedTheme.name;

    document.getElementById("popupWinner").textContent = winnerText;
    document.getElementById("popupMessage").textContent = popupMessage;
    document.getElementById("popupPlayerName").textContent = playerNickname;
    document.getElementById("popupPlayerScore").textContent = playerScore;
    document.getElementById("popupAiScore").textContent = aiScore;

    const nextButton = document.getElementById("nextLevelButton");

    if (currentLevel >= 5) {
        nextButton.textContent = "Finish Championship 🏆";
    } else {
        nextButton.textContent = "Next Level ➜";
    }

    // Show the popup and stop automatic level changes
    clearTimeout(nextLevelTimer);
    document.getElementById("levelPopup").hidden = false;
}



// ========================================
// PLAYER MOVE
// ========================================

function handlePlayerMove(event) {
const index = Number(event.currentTarget.dataset.index);


if (
    gameOver ||
    currentTurn !== HUMAN ||
    board[index] !== ""
) {
    return;
}

board[index] = HUMAN;

if (getWinner(board) === HUMAN) {
    renderBoard();
    finishGame(HUMAN);
    return;
}

if (board.every(cell => cell !== "")) {
    renderBoard();
    finishGame(null);
    return;
}

currentTurn = AI;

renderBoard();
updateTurnDisplay();

// Give the AI a small delay so its move feels natural.
setTimeout(makeAIMove, 450);


}

// ========================================
// AI MOVE
// ========================================

function makeAIMove() {
if (gameOver) return;


const index = getAIMove();

if (index === -1) {
    finishGame(null);
    return;
}

board[index] = AI;

if (getWinner(board) === AI) {
    renderBoard();
    finishGame(AI);
    return;
}

if (board.every(cell => cell !== "")) {
    renderBoard();
    finishGame(null);
    return;
}

currentTurn = HUMAN;

renderBoard();
updateTurnDisplay();


}

// ========================================
// RESTART MATCH
// ========================================

function restartGame() {
board = Array(9).fill("");
currentTurn = HUMAN;
gameOver = false;


renderBoard();
updateTurnDisplay();


}

// ========================================
// CHANGE CHARACTER
// ========================================

changeCharacterButton.addEventListener("click", () => {
window.location.href = "index.html";
});

// ========================================
// EVENT LISTENERS
// ========================================

cells.forEach(cell => {
cell.addEventListener("click", handlePlayerMove);
});

restartButton.addEventListener("click", restartGame);

// ========================================
// START GAME
// ========================================

renderBoard();
updateTurnDisplay();


document.getElementById("nextLevelButton").addEventListener("click", () => {
    startNextLevel();
});