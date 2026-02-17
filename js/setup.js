const defaultAmounts = ["50", "25", "20", "10", "5", "2", "1", "1", "1"];
const amountGrid = document.getElementById("amountGrid");
const presentInput = document.getElementById("presentName");
const message = document.getElementById("setupMessage");
const addAmountButton = document.getElementById("addAmount");
const removeAmountButton = document.getElementById("removeAmount");
let currentAmounts = [];

function buildAmountField(index, value) {
    const field = document.createElement("div");
    field.className = "field amount-field";

    const label = document.createElement("label");
    label.setAttribute("for", `amount-${index + 1}`);
    label.textContent = `Amount ${index + 1}`;

    const input = document.createElement("input");
    input.id = `amount-${index + 1}`;
    input.type = "text";
    input.value = value || "";
    input.dataset.amount = "";

    field.appendChild(label);
    field.appendChild(input);
    return field;
}

function renderAmountFields() {
    amountGrid.querySelectorAll(".amount-field").forEach((field) => field.remove());
    currentAmounts.forEach((value, index) => {
        amountGrid.appendChild(buildAmountField(index, value));
    });
}

function readAmounts() {
    const inputs = Array.from(amountGrid.querySelectorAll("[data-amount]"));
    return inputs.map((input) => input.value.trim());
}

function loadSetup() {
    const storedName = localStorage.getItem("tetEventPresentName");
    const storedAmounts = JSON.parse(localStorage.getItem("tetEventAmounts") || "null");

    presentInput.value = storedName || "Tet Lucky Envelope";
    if (Array.isArray(storedAmounts) && storedAmounts.length > 0) {
        currentAmounts = storedAmounts;
    } else {
        currentAmounts = [...defaultAmounts];
    }
    renderAmountFields();
}

function saveSetup() {
    const presentName = presentInput.value.trim() || "Tet Lucky Envelope";
    const values = readAmounts().filter((value) => value !== "");

    if (values.length === 0) {
        message.textContent = "Add at least one envelope amount.";
        return false;
    }

    if (values.length !== readAmounts().length) {
        message.textContent = "Please fill every amount field or remove empty ones.";
        return false;
    }

    localStorage.setItem("tetEventPresentName", presentName);
    localStorage.setItem("tetEventAmounts", JSON.stringify(values));
    message.textContent = "Preset saved.";
    currentAmounts = values;
    renderAmountFields();
    return true;
}

addAmountButton.addEventListener("click", () => {
    currentAmounts = readAmounts();
    currentAmounts.push("");
    renderAmountFields();
    message.textContent = "";
});

removeAmountButton.addEventListener("click", () => {
    currentAmounts = readAmounts();
    if (currentAmounts.length <= 1) {
        message.textContent = "Keep at least one amount.";
        return;
    }
    currentAmounts.pop();
    renderAmountFields();
    message.textContent = "";
});

document.getElementById("saveSetup").addEventListener("click", () => {
    saveSetup();
});

document.getElementById("goOrder").addEventListener("click", () => {
    if (saveSetup()) {
        window.location.href = "order.html";
    }
});

loadSetup();
