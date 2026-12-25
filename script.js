function openApp(name) {
    if (name === "Calculator") {
        showCalculator();
    } else if (name === "Notes") {
        showNotes();
    } else if (name === "Games") {
        showGames();
    } else if (name === "Settings") {
        showSettings();
    } else {
        alert(name + " Coming Soon!");
    }
}

function showCalculator() {
    document.querySelector(".welcome").innerHTML = `
        <h2>🧮 NOVA Calculator</h2>
        <p>Calculate Anything</p>

        <div class="calculator">
            <input id="display" type="text" value="0" readonly>

            <div class="buttons">
                ${["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"].map(x =>
                    `<button onclick="calc('${x}')">${x}</button>`
                ).join("")}
            </div>

            <button onclick="goHome()">🏠 Home</button>
        </div>
    `;
}

function calc(value) {
    const display = document.getElementById("display");

    if (value === "C") {
        display.value = "0";
    } else if (value === "=") {
        try {
            if (!/^[0-9+*/.() -]+$/.test(display.value)) throw Error();
            const result = Function('"use strict"; return (' + display.value + ')')();
            if (!Number.isFinite(result)) throw Error();
            display.value = String(result);
        } catch {
            display.value = "Error";
        }
    } else {
        if (display.value === "0" || display.value === "Error") {
            display.value = value;
        } else {
            display.value += value;
        }
    }
}

function goHome() {
    location.reload();
}

function toggleMode() {
    document.body.classList.toggle("light");
}
function showNotes() {
    document.querySelector(".welcome").innerHTML = `
        <h2>📝 NOVA NOTES</h2>
        <p>Your Personal Notebook</p>

        <div class="notes-box">
            <input id="noteTitle" placeholder="Enter Note Title">

            <textarea id="noteText"
            placeholder="Write something here..."></textarea>

            <button onclick="saveNote()">💾 Save Note</button>
            <button onclick="goHome()">🏠 Home</button>

            <div id="notesList"></div>
        </div>
    `;

    displayNotes();
}

function saveNote() {
    const title = document.getElementById("noteTitle").value.trim();
    const text = document.getElementById("noteText").value.trim();

    if (!title || !text) {
        alert("Please enter title and note!");
        return;
    }

    let notes = JSON.parse(localStorage.getItem("novaNotes") || "[]");

    notes.push({
        id: Date.now(),
        title: title,
        text: text
    });

    localStorage.setItem("novaNotes", JSON.stringify(notes));

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteText").value = "";

    displayNotes();
}

function displayNotes() {
    const list = document.getElementById("notesList");

    let notes = JSON.parse(localStorage.getItem("novaNotes") || "[]");

    list.innerHTML = notes.map(note => `
        <div class="saved-note">
            <h3>${escapeHTML(note.title)}</h3>
            <p>${escapeHTML(note.text).replace(/\n/g, "<br>")}</p>
            <button onclick="deleteNote(${note.id})">🗑️ Delete</button>
        </div>
    `).join("");
}

function deleteNote(id) {
    let notes = JSON.parse(localStorage.getItem("novaNotes") || "[]");

    notes = notes.filter(note => note.id !== id);

    localStorage.setItem("novaNotes", JSON.stringify(notes));

    displayNotes();
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
function showGames() {
    document.querySelector(".welcome").innerHTML = `
        <h2>🎮 NOVA GAMING ZONE</h2>
        <p>Choose Your Favorite Game</p>

        <div class="game-box">
            <h3>⭕ Tic Tac Toe</h3>
            <button onclick="startTicTacToe()">Play Now</button>
        </div>

        <div id="gameArea"></div>
        <br>
        <button onclick="goHome()">🏠 Home</button>
    `;
}

function startTicTacToe() {
    let board = ["","","","","","","","",""];
    let gameOver = false;
    let player = "X";
    let computer = "O";

    const area = document.getElementById("gameArea");

    function winner(b, p) {
        const wins = [
            [0,1,2],[3,4,5],[6,7,8],
            [0,3,6],[1,4,7],[2,5,8],
            [0,4,8],[2,4,6]
        ];

        return wins.some(line =>
            line.every(i => b[i] === p)
        );
    }

    function render(message = "Your Turn (X)") {
        area.innerHTML = `
            <h3>🤖 You vs Computer</h3>
            <h4>${message}</h4>

            <div class="tic-grid">
                ${board.map((v,i) => `
                    <button data-index="${i}" 
                    ${v || gameOver ? "disabled" : ""}>
                    ${v}
                    </button>
                `).join("")}
            </div>

            <button id="restartGame">🔄 Restart Game</button>
        `;

        area.querySelectorAll("[data-index]").forEach(btn => {
            btn.addEventListener("click", () => {
                playerMove(Number(btn.dataset.index));
            });
        });

        document.getElementById("restartGame")
            .addEventListener("click", startTicTacToe);
    }

    function playerMove(i) {
        if (board[i] || gameOver) return;

        board[i] = player;

        if (winner(board, player)) {
            gameOver = true;
            render("🎉 YOU WIN!");
            return;
        }

        if (board.every(Boolean)) {
            gameOver = true;
            render("🤝 DRAW!");
            return;
        }

        render("🤖 Computer is thinking...");

        setTimeout(computerMove, 500);
    }

    function computerMove() {
        if (gameOver) return;

        let empty = board
            .map((v,i) => v === "" ? i : -1)
            .filter(i => i !== -1);

        // Computer first tries to win
        let move = empty.find(i => {
            let test = [...board];
            test[i] = computer;
            return winner(test, computer);
        });

        // Otherwise block the player
        if (move === undefined) {
            move = empty.find(i => {
                let test = [...board];
                test[i] = player;
                return winner(test, player);
            });
        }

        // Otherwise choose center or corner
        if (move === undefined && empty.includes(4)) {
            move = 4;
        }

        if (move === undefined) {
            let corners = [0,2,6,8].filter(i => empty.includes(i));
            if (corners.length) {
                move = corners[Math.floor(Math.random() * corners.length)];
            }
        }

        if (move === undefined) {
            move = empty[Math.floor(Math.random() * empty.length)];
        }

        board[move] = computer;

        if (winner(board, computer)) {
            gameOver = true;
            render("🤖 COMPUTER WINS!");
            return;
        }

        if (board.every(Boolean)) {
            gameOver = true;
            render("🤝 DRAW!");
            return;
        }

        render("Your Turn (X)");
    }

    render();
}
function showSettings() {
    document.querySelector(".welcome").innerHTML = `
        <h2>⚙️ NOVA HUB SETTINGS</h2>
        <p>Customize Your Experience</p>

        <div class="game-box">
            <h3>🌙 Appearance</h3>
            <button onclick="toggleMode()">Change Dark / Light Mode</button>

            <h3>🎨 Theme Color</h3>
            <button onclick="changeTheme('#6366f1')">Purple</button>
            <button onclick="changeTheme('#06b6d4')">Blue</button>
            <button onclick="changeTheme('#16a34a')">Green</button>
            <button onclick="changeTheme('#e11d48')">Pink</button>

            <h3>ℹ️ About</h3>
            <p>NOVA HUB</p>
            <p>Version 1.0</p>

            <br>
            <button onclick="goHome()">🏠 Home</button>
        </div>
    `;
}

function changeTheme(color) {
    document.documentElement.style.setProperty("--theme-color", color);
}