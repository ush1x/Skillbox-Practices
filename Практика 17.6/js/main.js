import { createLoader } from "./components/loader.js";

const LOAD_DELAY = 300;
const app = document.querySelector(".app");

const pageLoaders = {
    list: async () => (await import("./pages/list.js")).renderListPage,
    add: async () => (await import("./pages/add.js")).renderAddPage,
};

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function navigate(pageName) {
    app.replaceChildren(createLoader());

    const renderPage = await pageLoaders[pageName]();
    await wait(LOAD_DELAY);

    app.replaceChildren(renderPage(navigate));
}

navigate("list");
