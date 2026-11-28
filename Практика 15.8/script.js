const API_URL = "https://sb-film.skillbox.cc/films";
const HEADERS = { email: "ovikdevil@gmail.com" };

const form = document.querySelector(".film-form");
const tableBody = document.querySelector(".film-table tbody");
const filterTitle = document.querySelector(".filter-title");
const filterGenre = document.querySelector(".filter-genre");
const filterYear = document.querySelector(".filter-year");
const filterWatched = document.querySelector(".filter-watched");
const deleteAllButton = document.querySelector(".delete-all-button");

const fields = ["title", "genre", "releaseYear"];

// проверка на заполненность полей и вывод ошибок
function validate(formData) {
  let isValid = true;

  fields.forEach((field) => {
    const error = document.querySelector(`.${field}-error`);
    const isEmpty = formData.get(field).trim() === "";

    error.textContent = isEmpty ? "Заполните поле" : "";

    if (isEmpty) {isValid = false;}
  });

  return isValid;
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

// создание строки таблицы с данными фильма
function createRow(film) {
  const row = document.createElement("tr");
  row.dataset.id = film.id;

  [film.title, film.genre, film.releaseYear, film.isWatched ? "Да" : "Нет"].forEach(
    (value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    }
  );

  const actionCell = document.createElement("td");
  const deleteButton = document.createElement("button");
  deleteButton.classList.add("delete-button");
  deleteButton.textContent = "Удалить";

  actionCell.appendChild(deleteButton);
  row.appendChild(actionCell);

  return row;
}

async function renderTable() {
  const filters = {
    title: filterTitle.value.trim(),
    genre: filterGenre.value.trim(),
    releaseYear: filterYear.value.trim(),
    isWatched: filterWatched.value,
  };

  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "") {params.set(key, value);}
  });

  const filmsResponse = await fetch(`${API_URL}?${params}`, {
    headers: HEADERS,
  });
  const films = await filmsResponse.json();

  tableBody.replaceChildren(...films.map(createRow));
}

form.addEventListener("submit", handleFormSubmit);

[filterTitle, filterGenre, filterYear].forEach((input) => {
  input.addEventListener("input", renderTable);
});
filterWatched.addEventListener("change", renderTable);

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
