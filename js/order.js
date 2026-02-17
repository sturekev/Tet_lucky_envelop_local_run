const orderList = document.getElementById("orderList");
const nameInput = document.getElementById("nameInput");
const message = document.getElementById("orderMessage");
const presentLabel = document.getElementById("presentLabel");
let names = [];

function loadOrder() {
    const storedName = localStorage.getItem("tetEventPresentName");
    const storedNames = JSON.parse(localStorage.getItem("tetEventNames") || "[]");

    presentLabel.textContent = storedName || "Tet Envelope Flow";
    names = Array.isArray(storedNames) ? storedNames : [];
    nameInput.value = names.join("\n");
    renderList();
}

function renderList() {
    orderList.innerHTML = "";
    names.forEach((name, index) => {
        const item = document.createElement("li");
        item.className = "list-item";

        const nameWrap = document.createElement("div");
        nameWrap.textContent = name;
        if (index === 0) {
            const pill = document.createElement("span");
            pill.className = "pill";
            pill.textContent = "First";
            nameWrap.appendChild(document.createTextNode(" "));
            nameWrap.appendChild(pill);
        }

        const buttons = document.createElement("div");
        buttons.className = "sort-buttons";

        const up = document.createElement("button");
        up.className = "icon-btn";
        up.textContent = "Up";
        up.disabled = index === 0;
        up.addEventListener("click", () => moveName(index, -1));

        const down = document.createElement("button");
        down.className = "icon-btn";
        down.textContent = "Down";
        down.disabled = index === names.length - 1;
        down.addEventListener("click", () => moveName(index, 1));

        buttons.appendChild(up);
        buttons.appendChild(down);
        item.appendChild(nameWrap);
        item.appendChild(buttons);
        orderList.appendChild(item);
    });
}

function moveName(index, direction) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= names.length) {
        return;
    }
    const updated = [...names];
    const [moved] = updated.splice(index, 1);
    updated.splice(nextIndex, 0, moved);
    names = updated;
    renderList();
}

function saveOrder() {
    if (!names.length) {
        message.textContent = "Add at least one name.";
        return false;
    }
    localStorage.setItem("tetEventNames", JSON.stringify(names));
    message.textContent = "Order saved.";
    return true;
}

document.getElementById("loadNames").addEventListener("click", () => {
    const inputNames = nameInput.value
        .split("\n")
        .map((name) => name.trim())
        .filter((name) => name !== "");

    names = inputNames;
    renderList();
    message.textContent = "";
});

document.getElementById("saveOrder").addEventListener("click", () => {
    saveOrder();
});

document.getElementById("startPicking").addEventListener("click", () => {
    if (!saveOrder()) {
        return;
    }

    localStorage.setItem("tetEventTurnIndex", "0");
    localStorage.setItem("tetEventResults", JSON.stringify([]));
    window.location.href = "pick.html";
});

document.getElementById("clearOrder").addEventListener("click", () => {
    names = [];
    nameInput.value = "";
    renderList();
    message.textContent = "Order cleared.";
});

loadOrder();
