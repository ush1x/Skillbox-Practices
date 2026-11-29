const form = document.querySelector(".movie-form");
const submitButton = document.querySelector(".submit-button");
const cancelButton = document.querySelector(".cancel-button");
const sortSelect = document.querySelector(".sort-select");
const sortButton = document.querySelector(".sort-button");
const tableBody = document.querySelector(".movie-table tbody");

const MIN_YEAR = 1888;
const MAX_YEAR = new Date().getFullYear() + 5;

const checkersDict = {
    required: {
        test: (value) => value.trim() !== "",
        message: "Заполните поле",
    },
    letters: {
        test: (value) => /[A-Za-zА-Яа-яЁё]/.test(value),
        message: "Значение должно содержать буквы",
    },
    year: {
        test: (value) => +value % 1 === 0 && +value >= MIN_YEAR && +value <= MAX_YEAR,
        message: `Введите год (целое число) от ${MIN_YEAR} до ${MAX_YEAR}`,
    },
};

const validators = {
    title: ["required"],
    genre: ["required", "letters"],
    year: ["required", "year"],
};

let movies = JSON.parse(localStorage.getItem("movies")) || [
    { id: crypto.randomUUID(), title: "Назад в будущее", genre: "Приключение", year: 1985, watched: true },
    { id: crypto.randomUUID(), title: "Матрица", genre: "Киберпанк", year: 1999, watched: false },
];
let editingId = null;

const actions = {
    delete(id, row) {
        movies = movies.filter((movie) => movie.id !== id);
        saveMovies();
        row.remove();

        if (editingId === id) {
            exitEditMode();
        }
    },

    edit(id) {
        const movie = movies.find((item) => item.id === id);
        editingId = id;

        Object.entries(movie).forEach(([name, value]) => {
            const input = form.querySelector(`[name="${name}"]`);

            if (!input) {return;}

            if (input.type === "checkbox") {
                input.checked = value;
            } else {
                input.value = value;
            }
        });

        clearErrors();
        submitButton.textContent = "Обновить";
        cancelButton.hidden = false;
    },
};

function saveMovies() {
    localStorage.setItem("movies", JSON.stringify(movies));
}

function createRow({ id, title, genre, year, watched }) {
    const row = document.createElement("tr");
    row.dataset.id = id;

    [title, genre, year, watched ? "Да" : "Нет"].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    const actionsCell = document.createElement("td");
    actionsCell.innerHTML = `
        <button data-action="edit">Редактировать</button>
        <button data-action="delete">Удалить</button>
    `;
    row.appendChild(actionsCell);

    return row;
}

function renderMovies() {
    tableBody.replaceChildren(...movies.map(createRow));
}

function clearErrors() {
    Object.keys(validators).forEach((field) => {
        document.querySelector(`.${field}-error`).textContent = "";
    });
}

function validate(formData) {
    return Object.entries(validators)
        .map(([field, checkers]) => {
            const failedChecker = checkers.find(
                (checker) => !checkersDict[checker].test(formData.get(field))
            );

            document.querySelector(`.${field}-error`).textContent = failedChecker
                ? checkersDict[failedChecker].message
                : "";

            return !failedChecker;
        })
        .every((isValid) => isValid);
}

function exitEditMode() {
    editingId = null;
    form.reset();
    clearErrors();
    submitButton.textContent = "Добавить";
    cancelButton.hidden = true;
}

function compare(a, b) {
    if (typeof a === "number" && typeof b === "number") {return a - b;}

    return String(a).localeCompare(String(b), "ru");
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);

    if (!validate(formData)) {return;}

    const data = {
        title: formData.get("title").trim(),
        genre: formData.get("genre").trim(),
        year: +formData.get("year"),
        watched: formData.has("watched"),
    };

    if (editingId === null) {
        const movie = { id: crypto.randomUUID(), ...data };
        movies.push(movie);
        tableBody.appendChild(createRow(movie));
    } else {
        const movie = movies.find((item) => item.id === editingId);
        Object.assign(movie, data);
        tableBody.querySelector(`[data-id="${editingId}"]`).replaceWith(createRow(movie));
    }

    saveMovies();
    exitEditMode();
});

cancelButton.addEventListener("click", exitEditMode);

tableBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");

    if (!button) {return;}

    const row = button.closest("tr");

    actions[button.dataset.action](row.dataset.id, row);
});

sortButton.addEventListener("click", () => {
    const key = sortSelect.value;

    movies.sort((a, b) => compare(a[key], b[key]));
    saveMovies();
    renderMovies();
});

renderMovies();
