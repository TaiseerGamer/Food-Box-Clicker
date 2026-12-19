"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // =============================
    // VERSION
    // =============================

    const VERSION = "0.0.2";


    // =============================
    // EVENT DATES
    // =============================

    const WINTER_START =
        new Date("2026-12-19T12:00:00-05:00").getTime();

    const CHRISTMAS_START =
        new Date("2026-12-26T12:00:00-05:00").getTime();

    const EVENT_END =
        new Date("2027-01-02T12:00:00-05:00").getTime();


    // =============================
    // FOODS
    // =============================

    const foods = [

        {
            name: "🍞 Bread",
            rarity: "Common",
            value: 10
        },

        {
            name: "🍎 Apple",
            rarity: "Common",
            value: 10
        },

        {
            name: "🍪 Cookie",
            rarity: "Uncommon",
            value: 25
        },

        {
            name: "🌮 Taco",
            rarity: "Uncommon",
            value: 25
        },

        {
            name: "🍔 Burger",
            rarity: "Rare",
            value: 75
        },

        {
            name: "🍕 Pizza",
            rarity: "Rare",
            value: 75
        },

        {
            name: "🍣 Sushi",
            rarity: "Epic",
            value: 200
        },

        {
            name: "🥩 Steak",
            rarity: "Epic",
            value: 200
        },

        {
            name: "👑 Golden Cake",
            rarity: "Legendary",
            value: 1000
        }

    ];


    // =============================
    // WINTER EVENT FOODS
    // =============================

    const winterFoods = [

        {
            name: "❄️ Frozen Apple",
            rarity: "Winter",
            value: 150
        },

        {
            name: "🧊 Ice Cream",
            rarity: "Winter",
            value: 250
        },

        {
            name: "☃️ Snowman Cookie",
            rarity: "Winter",
            value: 500
        }

    ];


    // =============================
    // CHRISTMAS PART 2 FOODS
    // =============================

    const christmasFoods = [

        {
            name: "🍬 Candy Cane",
            rarity: "Christmas",
            value: 200
        },

        {
            name: "🍪 Gingerbread",
            rarity: "Christmas",
            value: 350
        },

        {
            name: "🎂 Festive Cake",
            rarity: "Christmas",
            value: 750
        }

    ];


    const allFoods = [
        ...foods,
        ...winterFoods,
        ...christmasFoods
    ];


    // =============================
    // STORAGE
    // =============================

    const SAVE_KEY = "foodBoxClicker_v002";

    function readStorage(key) {

        try {
            return localStorage.getItem(key);
        } catch (error) {
            console.warn("Storage unavailable:", error);
            return null;
        }

    }

    function writeStorage(key, value) {

        try {
            localStorage.setItem(key, value);
        } catch (error) {
            console.warn("Could not save:", error);
        }

    }

    function safeNumber(value) {

        const number = Number(value);

        if (!Number.isFinite(number) || number < 0) {
            return 0;
        }

        return Math.floor(number);
    }

    function safeParse(value, fallback) {

        try {
            return value ? JSON.parse(value) : fallback;
        } catch {
            return fallback;
        }

    }


    // =============================
    // LOAD GAME
    // =============================

    const defaultStats = {
        clicks: 0,
        boxes: 0,
        earned: 0,
        sold: 0
    };

    let money = 0;
    let inventory = [];
    let discovered = [];
    let stats = { ...defaultStats };

    const savedGame =
        safeParse(readStorage(SAVE_KEY), null);

    if (savedGame && typeof savedGame === "object") {

        money = safeNumber(savedGame.money);

        inventory = Array.isArray(savedGame.inventory)
            ? savedGame.inventory
            : [];

        discovered = Array.isArray(savedGame.discovered)
            ? savedGame.discovered
            : [];

        const loadedStats =
            savedGame.stats || {};

        stats = {
            clicks: safeNumber(loadedStats.clicks),
            boxes: safeNumber(loadedStats.boxes),
            earned: safeNumber(loadedStats.earned),
            sold: safeNumber(loadedStats.sold)
        };

    } else {

        // Import progress from previous versions.

        money = safeNumber(readStorage("money"));

        inventory = safeParse(
            readStorage("inventory"),
            []
        );

        if (!Array.isArray(inventory)) {
            inventory = [];
        }

    }


    // =============================
    // VALIDATE INVENTORY
    // =============================

    function findFood(name) {
        return allFoods.find(food => food.name === name);
    }

    inventory = inventory
        .filter(item => item && typeof item.name === "string")
        .map(item => findFood(item.name))
        .filter(Boolean);

    discovered = discovered.filter(name =>
        typeof name === "string" && findFood(name)
    );

    for (const food of inventory) {

        if (!discovered.includes(food.name)) {
            discovered.push(food.name);
        }

    }


    // =============================
    // HTML ELEMENTS
    // =============================

    const moneyText =
        document.getElementById("money");

    const coinBtn =
        document.getElementById("coinBtn");

    const resultText =
        document.getElementById("resultText");

    const inventoryList =
        document.getElementById("inventoryList");

    const foodCount =
        document.getElementById("foodCount");

    const collectionList =
        document.getElementById("collectionList");

    const collectionCount =
        document.getElementById("collectionCount");

    const collectionTotal =
        document.getElementById("collectionTotal");


    // =============================
    // SAVE GAME
    // =============================

    function saveGame() {

        const data = {
            version: VERSION,
            money,
            inventory,
            discovered,
            stats
        };

        writeStorage(
            SAVE_KEY,
            JSON.stringify(data)
        );

    }


    // =============================
    // UPDATE MONEY
    // =============================

    function updateMoney() {

        if (moneyText) {
            moneyText.textContent =
                money.toLocaleString();
        }

    }


    // =============================
    // COIN CLICKING
    // =============================

    if (coinBtn) {

        coinBtn.addEventListener("click", () => {

            money += 1;

            stats.clicks += 1;
            stats.earned += 1;

            updateMoney();
            updateStats();
            saveGame();

        });

    } else {

        console.error("Coin button missing!");

    }


    // =============================
    // BOX SETTINGS
    // =============================

    const boxes = {

        basic: {
            price: 50,
            chances: {
                Common: 55,
                Uncommon: 30,
                Rare: 12,
                Epic: 2.5,
                Legendary: 0.5
            }
        },

        rare: {
            price: 200,
            chances: {
                Common: 10,
                Uncommon: 30,
                Rare: 40,
                Epic: 17,
                Legendary: 3
            }
        },

        epic: {
            price: 500,
            chances: {
                Common: 0,
                Uncommon: 10,
                Rare: 35,
                Epic: 40,
                Legendary: 15
            }
        }

    };


    // =============================
    // RANDOM RARITY
    // =============================

    function chooseRarity(chances) {

        const roll = Math.random() * 100;

        let total = 0;

        for (const rarity in chances) {

            total += chances[rarity];

            if (roll < total) {
                return rarity;
            }

        }

        return "Common";

    }


    // =============================
    // EVENT STATUS
    // =============================

    function winterActive() {

        const now = Date.now();

        return now >= WINTER_START &&
               now < EVENT_END;

    }

    function christmasActive() {

        const now = Date.now();

        return now >= CHRISTMAS_START &&
               now < EVENT_END;

    }


    // =============================
    // RANDOM FOOD
    // =============================

    function randomFood(type) {

        const box = boxes[type];

        // Seasonal rewards are additional
        // possible drops during active events.

        if (christmasActive()) {

            const chance =
                type === "epic" ? 0.24 :
                type === "rare" ? 0.16 : 0.08;

            if (Math.random() < chance) {

                return christmasFoods[
                    Math.floor(
                        Math.random() *
                        christmasFoods.length
                    )
                ];

            }

        }

        if (winterActive()) {

            const chance =
                type === "epic" ? 0.20 :
                type === "rare" ? 0.12 : 0.06;

            if (Math.random() < chance) {

                return winterFoods[
                    Math.floor(
                        Math.random() *
                        winterFoods.length
                    )
                ];

            }

        }

        const rarity = chooseRarity(box.chances);

        const available = foods.filter(
            food => food.rarity === rarity
        );

        return available[
            Math.floor(
                Math.random() * available.length
            )
        ];

    }


    // =============================
    // OPEN BOX
    // =============================

    function openBox(type) {

        const box = boxes[type];

        if (!box) return;

        if (money < box.price) {

            if (resultText) {
                resultText.textContent =
                    "❌ Not enough money!";
            }

            return;

        }

        money -= box.price;

        stats.boxes += 1;

        const reward = randomFood(type);

        inventory.push(reward);

        if (!discovered.includes(reward.name)) {
            discovered.push(reward.name);
        }

        if (resultText) {

            resultText.textContent = "";

            const name = document.createElement("div");
            name.textContent = reward.name;

            const rarity = document.createElement("strong");
            rarity.textContent = reward.rarity;
            rarity.className =
                reward.rarity.toLowerCase();

            resultText.append(name, rarity);

        }

        updateMoney();
        updateInventory();
        updateCollection();
        updateStats();
        saveGame();

    }


    // =============================
    // SHOP BUTTONS
    // =============================

    document.querySelectorAll("[data-box]")
        .forEach(button => {

            button.addEventListener("click", () => {

                const type = button.dataset.box;

                openBox(type);

            });

        });


    // =============================
    // SELL FOOD
    // =============================

    function sellFood(name) {

        const index = inventory.findIndex(
            food => food.name === name
        );

        if (index === -1) return;

        const food = inventory[index];

        money += food.value;

        inventory.splice(index, 1);

        stats.sold += 1;
        stats.earned += food.value;

        updateMoney();
        updateInventory();
        updateStats();
        saveGame();

    }


    // =============================
    // INVENTORY
    // =============================

    function updateInventory() {

        if (!inventoryList) return;

        inventoryList.textContent = "";

        if (foodCount) {
            foodCount.textContent = inventory.length;
        }

        if (inventory.length === 0) {

            inventoryList.textContent =
                "Your inventory is empty.";

            return;

        }

        // Group duplicate foods.

        const grouped = new Map();

        inventory.forEach(food => {

            const amount = grouped.get(food.name) || 0;

            grouped.set(food.name, amount + 1);

        });

        grouped.forEach((amount, name) => {

            const food = findFood(name);

            if (!food) return;

            const card = document.createElement("div");
            card.className = "food-card";

            const title = document.createElement("h3");
            title.textContent = food.name;

            const rarity = document.createElement("p");
            rarity.textContent = food.rarity;
            rarity.className =
                food.rarity.toLowerCase();

            const quantity = document.createElement("p");
            quantity.textContent = "Owned: " + amount;

            const sellButton =
                document.createElement("button");

            sellButton.type = "button";

            sellButton.textContent =
                "Sell 1 for $" + food.value;

            sellButton.addEventListener("click", () => {
                sellFood(food.name);
            });

            card.append(
                title,
                rarity,
                quantity,
                sellButton
            );

            inventoryList.appendChild(card);

        });

    }


    // =============================
    // COLLECTION BOOK
    // =============================

    function updateCollection() {

        if (!collectionList) return;

        collectionList.textContent = "";

        if (collectionCount) {
            collectionCount.textContent =
                discovered.length;
        }

        if (collectionTotal) {
            collectionTotal.textContent =
                allFoods.length;
        }

        allFoods.forEach(food => {

            const unlocked =
                discovered.includes(food.name);

            const card = document.createElement("div");

            card.className =
                "food-card" +
                (unlocked ? "" : " locked");

            const title = document.createElement("h3");

            title.textContent =
                unlocked ? food.name : "❓ ???";

            const rarity = document.createElement("p");

            rarity.textContent = food.rarity;

            rarity.className =
                food.rarity.toLowerCase();

            card.append(title, rarity);

            collectionList.appendChild(card);

        });

    }


    // =============================
    // STATISTICS
    // =============================

    function updateStats() {

        const values = {

            totalClicks: stats.clicks,

            boxesOpened: stats.boxes,

            totalEarned: stats.earned,

            foodsSold: stats.sold

        };

        for (const id in values) {

            const element =
                document.getElementById(id);

            if (element) {

                element.textContent =
                    values[id].toLocaleString();

            }

        }

    }


    // =============================
    // COUNTDOWN FORMATTER
    // =============================

    function formatCountdown(target) {

        const difference =
            target - Date.now();

        if (difference <= 0) {
            return "00d 00h 00m 00s";
        }

        const days =
            Math.floor(difference / 86400000);

        const hours =
            Math.floor(
                (difference % 86400000) /
                3600000
            );

        const minutes =
            Math.floor(
                (difference % 3600000) /
                60000
            );

        const seconds =
            Math.floor(
                (difference % 60000) /
                1000
            );

        return (
            days + "d " +
            String(hours).padStart(2, "0") + "h " +
            String(minutes).padStart(2, "0") + "m " +
            String(seconds).padStart(2, "0") + "s"
        );

    }


    // =============================
    // EVENT COUNTDOWNS
    // =============================

    function updateCountdowns() {

        const now = Date.now();

        const winterCountdown =
            document.getElementById("winterCountdown");

        const winterStatus =
            document.getElementById("winterStatus");

        const christmasCountdown =
            document.getElementById("christmasCountdown");

        const christmasStatus =
            document.getElementById("christmasStatus");


        // WINTER EVENT

        if (winterCountdown && winterStatus) {

            if (now < WINTER_START) {

                winterCountdown.textContent =
                    formatCountdown(WINTER_START);

                winterStatus.textContent =
                    "Winter Event starts December 19!";

            } else if (now < EVENT_END) {

                winterCountdown.textContent =
                    formatCountdown(EVENT_END);

                winterStatus.textContent =
                    "❄️ LIVE! Time remaining:";

            } else {

                winterCountdown.textContent =
                    "Event Ended";

                winterStatus.textContent =
                    "Winter Event has finished.";

            }

        }


        // CHRISTMAS PART 2

        if (christmasCountdown && christmasStatus) {

            if (now < CHRISTMAS_START) {

                christmasCountdown.textContent =
                    formatCountdown(CHRISTMAS_START);

                christmasStatus.textContent =
                    "Part 2 starts December 26!";

            } else if (now < EVENT_END) {

                christmasCountdown.textContent =
                    formatCountdown(EVENT_END);

                christmasStatus.textContent =
                    "🎄 PART 2 IS LIVE!";

            } else {

                christmasCountdown.textContent =
                    "Event Ended";

                christmasStatus.textContent =
                    "Christmas Part 2 has finished.";

            }

        }

    }


    // =============================
    // START GAME
    // =============================

    updateMoney();

    updateInventory();

    updateCollection();

    updateStats();

    updateCountdowns();

    // Update countdown every second.

    setInterval(updateCountdowns, 1000);

    // Save imported progress in new format.

    saveGame();

    console.log(
        "Food Box Clicker v" +
        VERSION +
        " loaded successfully!"
    );

});