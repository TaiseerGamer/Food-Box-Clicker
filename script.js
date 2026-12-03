let money = 0;

const moneyText = document.getElementById("money");
const resultText = document.getElementById("resultText");
const inventoryList = document.getElementById("inventoryList");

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

document.getElementById("coinBtn").addEventListener("click", () => {
    money++;
    updateMoney();
});

function updateMoney() {
    moneyText.textContent = money;
}

function addInventory(food) {
    const li = document.createElement("li");
    li.textContent = food.name + " - " + food.rarity;
    inventoryList.appendChild(li);
}

function randomFood(boxType) {
    let pool = [];

    if (boxType === "basic") {
        pool = [
            foods[0], foods[1],
            foods[0], foods[1],
            foods[2], foods[3],
            foods[4]
        ];
    }

    if (boxType === "rare") {
        pool = [
            foods[2], foods[3],
            foods[4], foods[5],
            foods[4], foods[5],
            foods[6],
            foods[8]
        ];
    }

    if (boxType === "epic") {
        pool = [
            foods[4], foods[5],
            foods[6], foods[7],
            foods[6], foods[7],
            foods[8], foods[8]
        ];
    }

    return pool[Math.floor(Math.random() * pool.length)];
}

function openBox(type) {

    let cost = 0;

    if (type === "basic") cost = 50;
    if (type === "rare") cost = 200;
    if (type === "epic") cost = 500;

    if (money < cost) {
        alert("Not enough money!");
        return;
    }

    money -= cost;
    updateMoney();

    const food = randomFood(type);

    resultText.innerHTML = `
        ${food.name}<br>
        Rarity: <b>${food.rarity}</b>
    `;

    addInventory(food);
}