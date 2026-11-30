const PING_URL = "https://sb-film.skillbox.cc/ping";
const SLOW_TIME = 500;
const CHECK_INTERVAL = 5000;

const notification = document.querySelector(".notification");

function showNotification(text, type) {
    notification.textContent = text;
    notification.className = `notification notification--${type}`;
    notification.hidden = false;
}

function hideNotification() {
    notification.hidden = true;
}

async function checkConnection() {
    const startTime = Date.now();

    try {
        const response = await fetch(PING_URL, { method: "POST" });

        if (!response.ok) {
            throw new Error("Ошибка запроса");
        }

        if (Date.now() - startTime > SLOW_TIME) {
            showNotification("Медленное соединение", "slow");
        } else {
            hideNotification();
        }
    } catch {
        showNotification("Неполадки с сетью", "error");
    }
}

checkConnection();
setInterval(checkConnection, CHECK_INTERVAL);
