
/* ==========================================
   TICTACTOON — CHARACTER SELECTION SYSTEM
========================================== */

const TOTAL_CHARACTERS = 20;
const STARTING_UNLOCKED = 5;

const STORAGE_KEYS = {
    unlocked: "tictactoon_unlockedCharacters",
    selected: "tictactoon_selectedCharacter"
};

/* ==========================================
   CHARACTER COLLECTION

   Add your images inside:
   images/characters/

   Example:
   images/characters/character1.png
========================================== */

const characters = [
    { id: 1, name: "Toon 01", image: "images/characters/character1.png", color: "#FFE5F0", description: "Your adventure begins here!" },
    { id: 2, name: "Toon 02", image: "images/characters/character2.png", color: "#E8E0FF", description: "Ready for a playful challenge!" },
    { id: 3, name: "Toon 03", image: "images/characters/character3.png", color: "#DDF4FF", description: "A new friend for your adventure!" },
    { id: 4, name: "Toon 04", image: "images/characters/character4.png", color: "#FFF0C9", description: "Let the fun begin!" },
    { id: 5, name: "Toon 05", image: "images/characters/character5.png", color: "#E1F7E9", description: "Your next Tic-Tac-Toon champion!" },

    ...Array.from({ length: 15 }, (_, index) => {
        const id = index + 6;

        const colors = [
            "#FFE5F0",
            "#E8E0FF",
            "#DDF4FF",
            "#FFF0C9",
            "#E1F7E9"
        ];

        return {
            id,
            name: `Toon ${String(id).padStart(2, "0")}`,
            image: `images/characters/character${id}.png`,
            color: colors[index % colors.length],
            description: "Win a game to unlock this character!"
        };
    })
];

/* ==========================================
   ELEMENTS
========================================== */

const characterGrid = document.getElementById("characterGrid");
const unlockedCount = document.getElementById("unlockedCount");
const characterTotal = document.getElementById("characterTotal");

const previewAvatar = document.getElementById("previewAvatar");
const selectedName = document.getElementById("selectedName");
const selectedDescription = document.getElementById("selectedDescription");

const playButton = document.getElementById("playButton");
const filterButtons = document.querySelectorAll(".filter-btn");

/* ==========================================
   LOAD SAVED PROGRESS
========================================== */

function loadUnlockedCharacters() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.unlocked);

        if (saved === null) {
            return Array.from(
                { length: STARTING_UNLOCKED },
                (_, index) => index + 1
            );
        }

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            throw new Error("Invalid saved character data");
        }

        return [
            ...new Set(
                parsed.filter(
                    id =>
                        Number.isInteger(id) &&
                        id >= 1 &&
                        id <= TOTAL_CHARACTERS
                )
            )
        ];
    } catch (error) {
        console.warn("Could not load character progress:", error);

        return Array.from(
            { length: STARTING_UNLOCKED },
            (_, index) => index + 1
        );
    }
}

let unlockedCharacters = loadUnlockedCharacters();

function saveUnlockedCharacters() {
    try {
        localStorage.setItem(
            STORAGE_KEYS.unlocked,
            JSON.stringify(unlockedCharacters)
        );
    } catch (error) {
        console.warn("Could not save character progress:", error);
    }
}

function loadSelectedCharacter() {
    try {
        const saved = Number(localStorage.getItem(STORAGE_KEYS.selected));

        if (
            Number.isInteger(saved) &&
            unlockedCharacters.includes(saved)
        ) {
            return saved;
        }
    } catch (error) {
        console.warn("Could not load selected character:", error);
    }

    return unlockedCharacters[0] || 1;
}

let selectedCharacterId = loadSelectedCharacter();

/* ==========================================
   SAVE SELECTED CHARACTER
========================================== */

function saveSelectedCharacter() {
    try {
        localStorage.setItem(
            STORAGE_KEYS.selected,
            String(selectedCharacterId)
        );
    } catch (error) {
        console.warn("Could not save selected character:", error);
    }
}

/* ==========================================
   IMAGE CREATION

   Missing images display a placeholder.
   Replace the placeholder with your image
   simply by adding the correctly named file.
========================================== */

function createCharacterImage(character, className = "character-avatar") {
    const image = document.createElement("img");

    image.className = className;
    image.src = character.image;
    image.alt = character.name;
    image.loading = "lazy";
    image.draggable = false;

    image.addEventListener("error", () => {
        image.style.display = "none";

        const placeholder = document.createElement("span");
        placeholder.className = "image-placeholder";
        placeholder.textContent = "🖼️";
        placeholder.setAttribute("aria-label", "Character image not added yet");

        if (image.parentElement) {
            image.parentElement.appendChild(placeholder);
        }
    }, { once: true });

    return image;
}

/* ==========================================
   RENDER CHARACTER GRID
========================================== */

let currentFilter = "unlocked";

function renderCharacters() {
    characterGrid.replaceChildren();

    const visibleCharacters = characters.filter(character => {
        const isUnlocked = unlockedCharacters.includes(character.id);

        if (currentFilter === "unlocked") {
            return isUnlocked;
        }

        if (currentFilter === "locked") {
            return !isUnlocked;
        }

        return true;
    });

    visibleCharacters.forEach(character => {
        const isUnlocked = unlockedCharacters.includes(character.id);
        const isSelected = character.id === selectedCharacterId;

        const card = document.createElement("button");

        card.type = "button";
        card.className = "character-card";
        card.style.setProperty("--card-color", character.color);

        card.setAttribute(
            "aria-label",
            isUnlocked
                ? `Select ${character.name}`
                : `${character.name}, locked`
        );

        if (isSelected) {
            card.classList.add("selected");
            card.setAttribute("aria-pressed", "true");
        } else {
            card.setAttribute("aria-pressed", "false");
        }

        if (!isUnlocked) {
            card.classList.add("locked");
            card.disabled = true;
        }

        card.appendChild(createCharacterImage(character));

        const name = document.createElement("span");
        name.className = "character-name";
        name.textContent = character.name;
        card.appendChild(name);

        if (isSelected) {
            const check = document.createElement("span");

            check.className = "selected-check";
            check.textContent = "✓";
            check.setAttribute("aria-hidden", "true");

            card.appendChild(check);
        }

        if (!isUnlocked) {
            const lock = document.createElement("span");

            lock.className = "lock-overlay";
            lock.textContent = "🔒";
            lock.setAttribute("aria-hidden", "true");

            card.appendChild(lock);
        }

        if (isUnlocked) {
            card.addEventListener("click", () => {
                selectCharacter(character.id);
            });
        }

        characterGrid.appendChild(card);
    });

    unlockedCount.textContent = unlockedCharacters.length;

    characterTotal.textContent =
        `${visibleCharacters.length} Character${visibleCharacters.length === 1 ? "" : "s"}`;

    updateCharacterPreview();
}

/* ==========================================
   SELECT A CHARACTER
========================================== */

function selectCharacter(characterId) {
    if (!unlockedCharacters.includes(characterId)) {
        return;
    }

    selectedCharacterId = characterId;

    saveSelectedCharacter();
    renderCharacters();
}

/* ==========================================
   UPDATE SELECTED CHARACTER PREVIEW
========================================== */

function updateCharacterPreview() {
    const character = characters.find(
        item => item.id === selectedCharacterId
    );

    if (!character) {
        return;
    }

    previewAvatar.replaceChildren();

    previewAvatar.style.background =
        `linear-gradient(145deg, ${character.color}, #FFFFFF)`;

    previewAvatar.appendChild(
        createCharacterImage(character, "preview-character-image")
    );

    selectedName.textContent = character.name;
    selectedDescription.textContent =
        unlockedCharacters.includes(character.id)
            ? "Your chosen character is ready to play!"
            : character.description;
}

/* ==========================================
   FILTER BUTTONS
========================================== */

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(filterButton => {
            const isActive = filterButton === button;

            filterButton.classList.toggle("active", isActive);
            filterButton.setAttribute(
                "aria-pressed",
                String(isActive)
            );
        });

        renderCharacters();
    });
});

/* ==========================================
   UNLOCK A CHARACTER AFTER A PLAYER WIN

   The gameplay system will call this function
   when the player wins against the AI.

   Draws and AI victories do not unlock one.
========================================== */

function unlockNextCharacter() {
    for (const character of characters) {
        if (!unlockedCharacters.includes(character.id)) {
            unlockedCharacters.push(character.id);

            saveUnlockedCharacters();
            renderCharacters();

            return character;
        }
    }

    return null;
}

/* ==========================================
PLAY BUTTON
========================================== */

playButton.addEventListener("click", () => {


const nicknameInput = document.getElementById("playerNickname");

const nickname = nicknameInput
    ? nicknameInput.value.trim()
    : "";

if (!nickname) {
    alert("Please enter your nickname first! 🎀");

    if (nicknameInput) {
        nicknameInput.focus();
    }
    return;
}

// Save the player's nickname
localStorage.setItem(
    "tictactoon_playerNickname",
    nickname.slice(0, 16)
);

// Save the selected character
localStorage.setItem(
    "tictactoon_selectedCharacter",
    String(selectedCharacterId)
);

// Open the game page
window.location.href = "game.html";
});


/* ==========================================
   INITIALISE
========================================== */

renderCharacters();
