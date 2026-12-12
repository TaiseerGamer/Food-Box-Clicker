const foods = [
    { name: "🍞 Bread", rarity: "Common" },
    { name: "🍎 Apple", rarity: "Common" },

    { name: "🍪 Cookie", rarity: "Uncommon" },
    { name: "🌮 Taco", rarity: "Uncommon" },

    { name: "🍔 Burger", rarity: "Rare" },
    { name: "🍕 Pizza", rarity: "Rare" },

    { name: "🍣 Sushi", rarity: "Epic" },
    { name: "🥩 Steak", rarity: "Epic" },

    { name: "👑 Golden Cake", rarity: "Legendary" }
];

let money = Number(localStorage.getItem("money")) || 0;
let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

const moneyText = document.getElementById("money");
const coinBtn = document.getElementById("coinBtn");
const resultText = document.getElementById("resultText");
const inventoryList = document.getElementById("inventoryList");
const foodCount = document.getElementById("foodCount");

updateMoney();
loadInventory();
startCountdown();

coinBtn.addEventListener("click", () => {
    money++;
    updateMoney();
    saveGame();
});

function updateMoney() {
    moneyText.textContent = money;
}

function saveGame() {
    localStorage.setItem("money", money);
    localStorage.setItem("inventory", JSON.stringify(inventory));
}

function loadInventory() {

    inventoryList.innerHTML = "";

    inventory.forEach(food => {

        const li = document.createElement("li");

        li.textContent =
            `${food.name} - ${food.rarity}`;

        li.classList.add(
            food.rarity.toLowerCase()
        );

        inventoryList.appendChild(li);
    });

    foodCount.textContent = inventory.length;
}

function addFood(food) {

    inventory.push(food);

    saveGame();

    loadInventory();
}

function randomFood(type) {

    let pool = [];

    if (type === "basic") {

        pool = [
            foods[0], foods[0],
            foods[1], foods[1],
            foods[2],
            foods[3],
            foods[4]
        ];

    } else if (type === "rare") {

        pool = [
            foods[2],
            foods[3],
            foods[4],
            foods[5],
            foods[6],
            foods[6],
            foods[8]
        ];

    } else {

        pool = [
            foods[4],
            foods[5],
            foods[6],
            foods[7],
            foods[7],
            foods[8],
            foods[8]
        ];

    }

    return pool[Math.floor(Math.random() * pool.length)];
}

function openBox(type) {

    let price = 0;

    if (type === "basic") price = 50;
    if (type === "rare") price = 200;
    if (type === "epic") price = 500;

    if (money < price) {
        alert("Not enough money!");
        return;
    }

    money -= price;

    updateMoney();

    const reward = randomFood(type);

    resultText.innerHTML =
        `${reward.name}<br><b>${reward.rarity}</b>`;

    addFood(reward);

    saveGame();
}

function startCountdown() {

    const countdown =
        document.getElementById("countdown");

    const target =
        new Date("2026-12-19T12:00:00-05:00");

    function updateCountdown() {

        const now = new Date();

        const diff = target - now;

        if (diff <= 0) {

            countdown.textContent =
                "❄️ Winter Event Started!";

            return;
        }

        const days =
            Math.floor(diff / 86400000);

        const hours =
            Math.floor((diff % 86400000) / 3600000);

        const minutes =
            Math.floor((diff % 3600000) / 60000);

        const seconds =
            Math.floor((diff % 60000) / 1000);

        countdown.textContent =
            `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }

    updateCountdown();

    setInterval(updateCountdown, 1000);
}