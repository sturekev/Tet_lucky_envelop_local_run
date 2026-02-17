const envelopeGrid = document.getElementById("envelopeGrid");
const turnLabel = document.getElementById("turnLabel");
const roundStatus = document.getElementById("roundStatus");
const sidebarList = document.getElementById("sidebarList");
const pickMessage = document.getElementById("pickMessage");
const presentTitle = document.getElementById("presentTitle");

let amounts = [];
let remaining = [];
let envelopeOrder = [];
let names = [];
let results = [];
let turnIndex = 0;

function shuffleList(list) {
    const array = [...list];
    for (let i = array.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function isFinished() {
    return turnIndex >= names.length || remaining.length === 0;
}

function removeById(list, id) {
    return list.filter((item) => item.id !== id);
}

function removeAmountOnce(list, amount) {
    const index = list.findIndex((item) => item.amount === amount);
    if (index === -1) {
        return list;
    }
    return [...list.slice(0, index), ...list.slice(index + 1)];
}

function buildEnvelopeOrder(values) {
    const base = values.map((amount, index) => ({
        id: `env-${index}`,
        amount: amount
    }));
    return shuffleList(base);
}

function loadData() {
    presentTitle.textContent = "Tet Envelope Flow";

    amounts = JSON.parse(localStorage.getItem("tetEventAmounts") || "[]");
    names = JSON.parse(localStorage.getItem("tetEventNames") || "[]");
    results = JSON.parse(localStorage.getItem("tetEventResults") || "[]");
    turnIndex = Number(localStorage.getItem("tetEventTurnIndex") || "0");
    const storedSignature = localStorage.getItem("tetEventAmountsSignature") || "";
    const amountSignature = Array.isArray(amounts) ? amounts.join("|") : "";

    if (!Array.isArray(amounts) || !Array.isArray(names)) {
        amounts = [];
        names = [];
    }

    if (!amountSignature) {
        envelopeOrder = [];
        localStorage.setItem("tetEventEnvelopeOrder", JSON.stringify(envelopeOrder));
        localStorage.setItem("tetEventAmountsSignature", amountSignature);
    } else if (amountSignature !== storedSignature) {
        results = [];
        turnIndex = 0;
        envelopeOrder = buildEnvelopeOrder(amounts);
        localStorage.setItem("tetEventEnvelopeOrder", JSON.stringify(envelopeOrder));
        localStorage.setItem("tetEventAmountsSignature", amountSignature);
    } else {
        const storedOrder = JSON.parse(localStorage.getItem("tetEventEnvelopeOrder") || "null");
        if (Array.isArray(storedOrder) && storedOrder.length === amounts.length) {
            envelopeOrder = storedOrder;
        } else {
            envelopeOrder = buildEnvelopeOrder(amounts);
            localStorage.setItem("tetEventEnvelopeOrder", JSON.stringify(envelopeOrder));
            localStorage.setItem("tetEventAmountsSignature", amountSignature);
        }
    }

    if (Number.isNaN(turnIndex) || turnIndex < 0) {
        turnIndex = 0;
    }
    if (Array.isArray(results) && results.length > turnIndex) {
        turnIndex = results.length;
    }
    if (turnIndex > names.length) {
        turnIndex = names.length;
    }

    if (Array.isArray(results) && results.length === 0 && turnIndex === 0 && envelopeOrder.length) {
        envelopeOrder = shuffleList(envelopeOrder);
        localStorage.setItem("tetEventEnvelopeOrder", JSON.stringify(envelopeOrder));
    }

    remaining = [...envelopeOrder];
    results.forEach((entry) => {
        if (!entry) {
            return;
        }
        if (entry.envelopeId) {
            remaining = removeById(remaining, entry.envelopeId);
            return;
        }
        if (entry.amount) {
            remaining = removeAmountOnce(remaining, entry.amount);
        }
    });
}

function saveState() {
    localStorage.setItem("tetEventResults", JSON.stringify(results));
    localStorage.setItem("tetEventTurnIndex", String(turnIndex));
}

function renderSidebar() {
    sidebarList.innerHTML = "";
    if (!names.length) {
        const row = document.createElement("div");
        row.className = "list-item";
        row.textContent = "Add names to start.";
        sidebarList.appendChild(row);
        return;
    }

    if (!isFinished()) {
        const row = document.createElement("div");
        row.className = "list-item";
        row.textContent = "Results hidden until all turns finish.";
        sidebarList.appendChild(row);
        return;
    }

    names.forEach((name, index) => {
        const row = document.createElement("div");
        row.className = "list-item";

        const text = document.createElement("div");
        const result = results[index];
        text.textContent = result ? `${name} - ${result.amount}` : `${name} - waiting`;

        row.appendChild(text);
        sidebarList.appendChild(row);
    });
}

function renderGrid() {
    envelopeGrid.innerHTML = "";
    remaining.forEach((envelope) => {
        const button = document.createElement("button");
        button.className = "envelope";
        button.textContent = "🧧";
        button.addEventListener("click", () => pickEnvelope(envelope));
        envelopeGrid.appendChild(button);
    });
}

function updateStatus() {
    if (!names.length || !amounts.length) {
        turnLabel.textContent = "Add names and amounts before picking.";
        pickMessage.textContent = "Go to the preset and order pages first.";
        return;
    }

    if (isFinished()) {
        roundStatus.textContent = "All turns finished";
        if (remaining.length === 0 && turnIndex < names.length) {
            turnLabel.textContent = "No envelopes left.";
            pickMessage.textContent = "Add more amounts or reset the round.";
            return;
        }
        turnLabel.textContent = "Round complete.";
        pickMessage.textContent = "Everyone has picked an envelope.";
        return;
    }

    roundStatus.textContent = `Turn ${turnIndex + 1} of ${names.length}`;
    turnLabel.textContent = `${names[turnIndex]} picks now.`;
    pickMessage.textContent = "";
}

function pickEnvelope(envelope) {
    if (turnIndex >= names.length || remaining.length === 0) {
        return;
    }

    results[turnIndex] = {
        name: names[turnIndex],
        amount: envelope.amount,
        envelopeId: envelope.id
    };
    remaining = removeById(remaining, envelope.id);
    turnIndex += 1;
    saveState();
    renderGrid();
    renderSidebar();
    updateStatus();
    pickMessage.textContent = `Picked: ${envelope.amount}`;
}

document.getElementById("resetRound").addEventListener("click", () => {
    localStorage.setItem("tetEventTurnIndex", "0");
    localStorage.setItem("tetEventResults", JSON.stringify([]));
    loadData();
    renderGrid();
    renderSidebar();
    updateStatus();
});

loadData();
renderGrid();
renderSidebar();
updateStatus();
