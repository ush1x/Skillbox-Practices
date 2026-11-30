import { getItems, saveItems } from "../storage.js";
import { validate } from "../validators.js";

const rules = {
    name: ["required"],
    shelf: ["required"],
    weight: ["required", "positive"],
    storageTime: ["required", "date"],
};

export function renderAddPage(navigate) {
    const page = document.createElement("section");
    page.classList.add("add-section");

    page.innerHTML = `
        <h1 class="page-title page-title--center">Добавить запись</h1>

        <form class="add-form" novalidate>
            <div class="field">
                <input type="text" name="name" placeholder="Название">
                <span class="error name-error"></span>
            </div>

            <div class="field">
                <input type="text" name="shelf" placeholder="Полка">
                <span class="error shelf-error"></span>
            </div>

            <div class="field">
                <input type="number" name="weight" placeholder="Вес" step="any">
                <span class="error weight-error"></span>
            </div>

            <div class="field">
                <input type="date" name="storageTime">
                <span class="error storageTime-error"></span>
            </div>

            <button type="submit" class="button button--main submit-button">Добавить запись</button>
        </form>
    `;

    const form = page.querySelector(".add-form");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = new FormData(form);

        if (!validate(formData, rules, form)) {return;}

        const items = getItems();

        items.push({
            id: crypto.randomUUID(),
            name: formData.get("name").trim(),
            shelf: formData.get("shelf").trim(),
            weight: +formData.get("weight"),
            storageTime: formData.get("storageTime"),
        });

        saveItems(items);
        navigate("list");
    });

    return page;
}
