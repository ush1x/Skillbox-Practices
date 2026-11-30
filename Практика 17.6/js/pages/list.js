import { getItems, saveItems } from "../storage.js";
import { createRow } from "../components/table-row.js";

function compare(a, b) {
    if (typeof a === "number" && typeof b === "number") {return a - b;}

    return String(a).localeCompare(String(b), "ru", { numeric: true });
}

export function renderListPage(navigate) {
    const page = document.createElement("section");

    page.innerHTML = `
        <div class="page-header">
            <h1 class="page-title">Склад</h1>
            <button type="button" class="button button--main add-page-button">Добавить запись</button>
        </div>

        <table class="items-table">
            <thead>
                <tr>
                    <th data-action="sort" data-key="name">Название</th>
                    <th data-action="sort" data-key="shelf">Полка</th>
                    <th data-action="sort" data-key="weight">Вес</th>
                    <th data-action="sort" data-key="storageTime">Время хранения</th>
                    <th></th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
    `;

    const addPageButton = page.querySelector(".add-page-button");
    const table = page.querySelector(".items-table");
    const tableBody = page.querySelector("tbody");

    let items = getItems();

    tableBody.replaceChildren(...items.map(createRow));

    addPageButton.addEventListener("click", () => navigate("add"));

    const actions = {
        sort(target) {
            const key = target.dataset.key;
            items.sort((a, b) => compare(a[key], b[key]));
            saveItems(items);
            tableBody.replaceChildren(...items.map(createRow));
        },
        delete(target) {
            const row = target.closest("tr");
            items = items.filter((item) => item.id !== row.dataset.id);
            saveItems(items);
            row.remove();
        },
    };

    table.addEventListener("click", (event) => {
        const target = event.target.closest("[data-action]");

        if (!target) {return;}

        const handler = actions[target.dataset.action];

        if (handler) {handler(target);}
    });

    return page;
}
