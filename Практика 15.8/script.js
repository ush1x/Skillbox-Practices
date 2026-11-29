const API_URL = "https://sb-film.skillbox.cc/films";

const HEADERS = { email: prompt("Введите ваш email") };

const form = document.querySelector(".film-form");
const filterForm = document.querySelector(".filter-form");
const tableBody = document.querySelector(".film-table tbody");
const deleteAllButton = document.querySelector(".delete-all-button");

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
  releaseYear: ["required", "year"],
};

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

function handleFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(form);

  if (!validate(formData)) {return;}

  const film = {
    title: formData.get("title").trim(),
    genre: formData.get("genre").trim(),
    releaseYear: formData.get("releaseYear").trim(),
    isWatched: formData.has("isWatched"),
  };

  addFilm(film);
}

async function addFilm(film) {
  await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...HEADERS,
    },
    body: JSON.stringify(film),
  });

  form.reset();
  renderTable();
}

function createRow({ id, title, genre, releaseYear, isWatched }) {
  const row = document.createElement("tr");
  row.dataset.id = id;

  [title, genre, releaseYear, isWatched ? "Да" : "Нет"].forEach((value) => {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
  });

  const actionCell = document.createElement("td");
  const deleteButton = document.createElement("button");
  deleteButton.classList.add("delete-button");
  deleteButton.textContent = "Удалить";

  actionCell.appendChild(deleteButton);
  row.appendChild(actionCell);

  return row;
}

async function renderTable() {
  const params = new URLSearchParams();

  new FormData(filterForm).forEach((value, key) => {
    if (value.trim() !== "") {params.set(key, value.trim());}
  });

  const filmsResponse = await fetch(`${API_URL}?${params}`, {
    headers: HEADERS,
  });
  const films = await filmsResponse.json();

  tableBody.replaceChildren(...films.map(createRow));
}

form.addEventListener("submit", handleFormSubmit);

filterForm.addEventListener("input", renderTable);
filterForm.addEventListener("submit", (e) => e.preventDefault());

tableBody.addEventListener("click", async (event) => {
  const button = event.target.closest(".delete-button");

  if (!button) {return;}

  const id = button.closest("tr").dataset.id;

  await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: HEADERS,
  });

  renderTable();
});

deleteAllButton.addEventListener("click", async () => {
  await fetch(API_URL, {
    method: "DELETE",
    headers: HEADERS,
  });

  renderTable();
});

renderTable();
