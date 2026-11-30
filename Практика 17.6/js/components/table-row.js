export function createRow({ id, name, shelf, weight, storageTime }) {
    const row = document.createElement("tr");
    row.dataset.id = id;

    [name, shelf, weight, storageTime].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    actionCell.innerHTML = `<button type="button" class="button button--danger delete-button" data-action="delete">Удалить</button>`;
    row.appendChild(actionCell);

    return row;
}
