require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    AttachmentBuilder
} = require("discord.js");


const axios = require("axios");

const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("@napi-rs/canvas");

const BALANCE_FILE = "./balances.json";
const DEVELOPER_USER_ID = process.env.DEVELOPER_USER_ID;
const PROFILE_ASSETS_DIR = path.join(__dirname, "assets");
const PREMIUM_STORE_URL = "https://slugcompany.myshopify.com";
const PREMIUM_BADGES = {
    member: "⭐ Premium Member",
    supporter: "💎 Teo Supporter",
    investor: "💎 Teo Investor",
    og: "💎 OG Supporter"
};
const PREMIUM_PROFILE_COLORS = {
    green: { background: "#2e8b57", text: "#ffffff" },
    blue: { background: "#2878b5", text: "#ffffff" },
    purple: { background: "#7542a6", text: "#ffffff" },
    gold: { background: "#d4af37", text: "#111111" },
    black: { background: "#171717", text: "#ffffff" }
};
const PREMIUM_PROFILE_CARDS = {
    chips: { name: "Poker Chips", file: "chips.png" },
    fast: { name: "Fast", file: "fast.png" },
    hiroller: { name: "High Roller", file: "hiroller.png" },
    galaxy: { name: "Galaxy", file: "galaxy.png" },
    lostmind: { name: "Lost My Mind", file: "lostmind.png" }
};
const XP_PER_LEVEL = 100;
const GLOBAL_XP_REWARDS = {
    work: 5,
    fish: 5,
    crime: 8,
    robbery: 10,
    blackjack: 3,
    slots: 2,
    daily: 10
};
const FISHING_XP_BY_RARITY = {
    Common: 5,
    Uncommon: 10,
    Rare: 20,
    Epic: 40,
    Legendary: 80,
    Mythic: 150
};
const PROFILE_THEMES = {
    default: { textColor: "#111111" }
};

const FISHING_RODS = {
    wooden: {
        name: "🪵 Wooden Rod",
        price: 0,
        rareFishMultiplier: 1,
        collectibleDropChance: 1,
        eventCatchChance: 0.25
    },
    carbon: {
        name: "🔩 Carbon Rod",
        price: 2000,
        rareFishMultiplier: 1.05,
        collectibleDropChance: 2,
        eventCatchChance: 0.5
    },
    diamond: {
        name: "💎 Diamond Rod",
        price: 5000,
        rareFishMultiplier: 1.1,
        collectibleDropChance: 4,
        eventCatchChance: 1
    },
    alien: {
        name: "👽 Alien Rod",
        price: 10000,
        rareFishMultiplier: 1.15,
        collectibleDropChance: 7,
        eventCatchChance: 2
    }
};

const FISH_CATALOG = [
    { id: "bluegill", name: "Bluegill", emoji: "🐟", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "magikarp", name: "Magikarp", emoji: "🐟", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "perch", name: "Perch", emoji: "🐟", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "crappie", name: "Crappie", emoji: "🐟", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "minnow", name: "Minnow", emoji: "🐟", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "sunfish", name: "Sunfish", emoji: "🐠", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "glizzy_grouper_common", name: "Glizzy Grouper", emoji: "🌭", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "pocket_shark", name: "Pocket Shark", emoji: "🦈", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "dookfish", name: "DookFish", emoji: "💩", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "goopfish", name: "GoopFish", emoji: "🐙", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "jellyfish", name: "Jellyfish ⋅˚₊‧ ଳ ‧₊˚ ⋅", emoji: "🪼", rarity: "Common", sellMin: 10, sellMax: 50 },
    { id: "clownfish", name: "Clownfish", emoji: "🐠", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "bass", name: "Bass", emoji: "🐟", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "catfish", name: "Catfish", emoji: "🐟", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "walleye", name: "Walleye", emoji: "🐟", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "pike", name: "Pike", emoji: "🐟", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "carp", name: "Carp", emoji: "🐟", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "chudfish", name: "Chudfish", emoji: "🐟", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "young_slugfish", name: "Young Slugfish", emoji: "🐌", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "pepe_toad", name: "Pepe Toad", emoji: "🐸", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "glizzy_grouper_uncommon", name: "Glizzy Grouper", emoji: "🌭", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "franco_fish", name: "Franco Fish", emoji: "🐡", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "rickyfish", name: "RickyFish", emoji: "🦀", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "sticky_shack_fish", name: "Sticky Shack Fish", emoji: "💦", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "goonfish", name: "GoonFish", emoji: "😵‍💫", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "fih", name: "Fih", emoji: "🥀", rarity: "Uncommon", sellMin: 50, sellMax: 150 },
    { id: "squid", name: "Squid", emoji: "🦑", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "lobster", name: "Lobster", emoji: "🦞", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "pufferfish", name: "Pufferfish", emoji: "🐡", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "baby_shark", name: "Baby Shark", emoji: "🦈", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "octopus", name: "Octopus", emoji: "🐙", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "minecraft_cod", name: "Minecraft Cod", emoji: "⬛", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "frostbite_flounder", name: "Frostbite Flounder", emoji: "🧊", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "suspicious_salmon", name: "Suspicious Salmon", emoji: "🤨", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "remy_gator", name: "Remy-gator", emoji: "🐊", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "flip_mingo", name: "Flip-Mingo", emoji: "🦩", rarity: "Rare", sellMin: 150, sellMax: 500 },
    { id: "whale_pup", name: "Whale Pup", emoji: "🐋", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "golden_shrimp", name: "Golden Shrimp", emoji: "🦐", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "great_white", name: "Great White", emoji: "🦈", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "dragon_eel", name: "Dragon Eel", emoji: "🐉", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "teo_coin_fish", name: "Teo Coin Fish", emoji: "💰", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "penjamin_fish", name: "Penjamin Fish", emoji: "🖋️", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "casino_carp", name: "Casino Carp", emoji: "🎰", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "hali_butt", name: "Hali-Butt", emoji: "🐠", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "white_whale", name: "White Whale", emoji: "🐋", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "megalodon", name: "Megalodon", emoji: "🦈", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "kraken", name: "Kraken", emoji: "🐙", rarity: "Epic", sellMin: 500, sellMax: 2000 },
    { id: "king_salmon", name: "King Salmon", emoji: "👑", rarity: "Legendary", sellMin: 2500, sellMax: 2500 },
    { id: "sea_dragon", name: "Sea Dragon", emoji: "🐲", rarity: "Legendary", sellMin: 2500, sellMax: 2500 },
    { id: "crystal_carp", name: "Crystal Carp", emoji: "💎", rarity: "Legendary", sellMin: 2500, sellMax: 2500 },
    { id: "mega_slugfish", name: "Mega Slugfish", emoji: "🐌", rarity: "Legendary", sellMin: 2500, sellMax: 2500 },
    { id: "travis_scott_fish", name: "Travis Scott Fish ˗ˏˋ ✞ ˎˊ˗", emoji: "🎤", rarity: "Legendary", sellMin: 2500, sellMax: 2500 },
    { id: "trump_fish", name: "Trump Fish", emoji: "👱🏼‍♂️", rarity: "Legendary", sellMin: 2500, sellMax: 2500 },
    { id: "ancient_slugfish", name: "Ancient Slugfish", emoji: "🐌", rarity: "Mythic", sellMin: 5000, sellMax: 5000, specialChance: 0.1 },
    { id: "ricky_fish", name: "A Ricky Fish", emoji: "👽", rarity: "Mythic", sellMin: 8000, sellMax: 8000, specialChance: 0.05 },
    { id: "baby_godzilla", name: "Baby Godzilla", emoji: "🦖", rarity: "Mythic", sellMin: 10000, sellMax: 10000, specialChance: 0.01 },
    { id: "cosmic_catfish", name: "Cosmic Catfish", emoji: "🚀", rarity: "Mythic", sellMin: 5000, sellMax: 10000, specialChance: 0.01 },
    { id: "radioactive_tuna", name: "Radioactive Tuna", emoji: "☢️", rarity: "Mythic", sellMin: 5000, sellMax: 10000, specialChance: 0.01 },
    { id: "lebron_fish", name: "Lebron Fish", emoji: "🤴🏿", rarity: "Mythic", sellMin: 5000, sellMax: 10000, specialChance: 0.01 }
];
const FISH_BY_ID = Object.fromEntries(FISH_CATALOG.map(fish => [fish.id, fish]));
const FISH_RARITY_ODDS = {
    Common: 60,
    Uncommon: 25,
    Rare: 10,
    Epic: 4,
    Legendary: 0.9
};
const SPECIAL_FISH_CHANCE = FISH_CATALOG.reduce(
    (total, fish) => total + (fish.specialChance || 0),
    0
);
const BASE_COMMON_FISH_ODDS = Math.max(
    0,
    100 -
        Object.entries(FISH_RARITY_ODDS)
            .filter(([rarity]) => rarity !== "Common")
            .reduce((total, [, chance]) => total + chance, 0) -
        SPECIAL_FISH_CHANCE
);
const FISH_COLLECTIBLES = [
    "🐚 Reclaim",
    "🪙 Old Coin",
    "🦪 Pearl",
    "✨ Golden Scale"
];
const GTA6_EVENT_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const GTA6_EVENT_ANNOUNCEMENT =
    "🌴 **GTA VI CRIME WAVE EVENT IS LIVE** 🌴\n" +
    "Vice City fever has officially arrived.\n" +
    "For the next 7 days, criminals across the server are taking advantage of the chaos and cashing in while they still can.\n\n" +
    "💰 **Event Bonuses**\n" +
    "🔥 Crime payouts increased by 50%\n" +
    "🍀 Crime success rate increased by 15 percentage points\n" +
    "⏱️ Crime cooldown reduced by 25%\n" +
    "🎁 Rare event collectibles can now drop from successful crimes\n" +
    "🎮 The GTA VI Preorder Ticket has a 1% drop chance and sells for 5,000 TC\n\n" +
    "🚔 **A Word of Warning...**\n" +
    "Law enforcement is overwhelmed, but they're still watching.\n" +
    "Big payouts mean bigger risks.\n" +
    "Use `!crime` to participate. Keep collectibles or sell them with `!sellcollectible`.\n\n" +
    "🌴 Event ends 7 days after it starts. Get rich while you can!";
const GTA6_EVENT_LOOT = [
    { name: "🏎️ Stolen Sports Car", chance: 5 },
    { name: "💎 Diamond Briefcase", chance: 10 },
    { name: "🌴 Vice City Passport", chance: 25 },
    { name: "📿 Gold Chain", chance: 25 },
    { name: "📰 GTA 6 Hype Poster", chance: 25 },
    { name: "🎮 GTA VI Preorder Ticket", chance: 1 }
];
const GTA6_SPECIAL_CRIMES = [
    {
        success: "You won an underground street race and collected the prize pool.",
        minReward: 500,
        maxReward: 2500,
        failure: "A state trooper recognized your license plate. Crash repairs are due.",
        failureFine: 800
    },
    {
        success: "You smuggled rare collectibles through the marina.",
        minReward: 1000,
        maxReward: 4000,
        failure: "The Coast Guard intercepted your boat.",
        failureFine: 950
    },
    {
        success: "You gathered high-value gear for a casino heist.",
        minReward: 2000,
        maxReward: 7500,
        failure: "Your casino heist equipment was confiscated.",
        failureFine: 1200
    },
    {
        success: "You stole valuable props from a movie set in Vice City.",
        minReward: 750,
        maxReward: 3500,
        failure: "Security footage of the movie-set theft went viral.",
        failureFine: 1200
    }
];
const GTA6_EVENT_FAILURES = [
    { message: "A state trooper recognized your license plate.", fine: 800 },
    { message: "Security footage went viral online.", fine: 1200 },
    { message: "The Coast Guard intercepted your boat.", fine: 950 }
];
const GTA6_EVENT_SUCCESS_MESSAGES = [
    "🌴 GTA 6 HYPE! You boosted a luxury car in Vice City.",
    "💎 You smuggled rare collectibles through the marina.",
    "🏙️ You made a high-value score before the authorities arrived."
];
const ROBBERY_COLLECTIBLES = [
    { name: "🧦 Lucky Sock", saleValue: 50, message: target => `🧦 You stole ${target}'s lucky sock.` },
    { name: "📦 Mystery Package", saleValue: 500, message: target => `📦 You stole a mystery package from ${target}.` },
    { name: "🥔 Potato", saleValue: 150, message: target => `🥔 You stole a potato from ${target}.` },
    { name: "🐌 Championship Racing Slug", saleValue: 1000, message: target => `🐌 You stole ${target}'s championship racing slug.` },
    { name: "🏌️ Lucky Golf Ball", saleValue: 500, message: target => `🏌️ You stole ${target}'s lucky golf ball.` },
    { name: "🎰 Casino Chip", saleValue: 1000, message: target => `🎰 You stole ${target}'s casino chip.` }
];
const COLLECTIBLE_NAMES = [
    ...FISH_COLLECTIBLES,
    ...GTA6_EVENT_LOOT.map(collectible => collectible.name),
    ...ROBBERY_COLLECTIBLES.map(collectible => collectible.name)
];
const COLLECTIBLE_SALE_VALUES = {
    reclaim: 500,
    oldcoin: 1000,
    pearl: 1000,
    goldenscale: 500,
    luckysock: 50,
    mysterypackage: 500,
    potato: 150,
    championshipracingslug: 1000,
    luckygolfball: 500,
    casinochip: 1000,
    stolensportscar: 2000,
    diamondbriefcase: 1000,
    vicecitypassport: 500,
    goldchain: 750,
    gta6hypeposter: 250,
    gtavipreorderticket: 5000
};
const JUNK_ITEMS = [
    { id: "old_boot", name: "Old Boot", emoji: "🥾", article: "an", joke: "At least it wasn't empty." },
    { id: "shopping_cart", name: "Shopping Cart", emoji: "🛒", article: "a", joke: "The lake's newest shopping cart." },
    { id: "wet_sock", name: "Wet Sock", emoji: "🧦", article: "a", joke: "Somehow, it's still wet." },
    { id: "broken_phone", name: "Broken Phone", emoji: "📱", article: "a", joke: "No signal down here either." },
    { id: "tin_can", name: "Tin Can", emoji: "🥫", article: "a", joke: "It rattles ominously." },
    { id: "lost_package", name: "Lost Package", emoji: "📦", article: "a", joke: "Looks familiar..." }
];

const workCooldowns = new Map();
const begCooldowns = new Map();
const fishingCooldowns = new Map();
const golfCooldowns = new Map();
const GOLF_COOLDOWN_MS = 60 * 60 * 1000;

function loadBalances() {
    if (!fs.existsSync(BALANCE_FILE)) {
        fs.writeFileSync(BALANCE_FILE, "{}");
    }

    const balances = JSON.parse(fs.readFileSync(BALANCE_FILE, "utf8"));
    let changed = false;

    for (const [userId, userData] of Object.entries(balances)) {
        if (typeof userData === "number") {
            const previousTitles = legacyTitles[userId] || {};
            const ownedTitles = (previousTitles.owned || []).map(
                titleKey => titleShop[titleKey]?.name || titleKey
            );
            const currentTitle =
                titleShop[previousTitles.equipped]?.name ||
                (ownedTitles.includes(previousTitles.equipped)
                    ? previousTitles.equipped
                    : null);

            balances[userId] = {
                coins: userData,
                titles: ownedTitles,
                currentTitle,
                workBoostJobsRemaining: 0,
                fakeMustaches: 0,
                crimePasses: 0,
                informantCrimesRemaining: 0,
                luckyBaits: 0,
                fishingBoat: false,
                padlocks: 0,
                collectibles: [],
                fishingRod: "wooden",
                ownedFishingRods: ["wooden"],
                fishInventory: {},
                fishCollection: [],
                fishCaught: 0,
                profileBackground: "default",
                ownedProfileBackgrounds: ["default"],
                avatarFrame: "default",
                profileTheme: "default",
                premium: { active: false, tier: "Premium", expires: null },
                premiumBadge: "investor",
                premiumProfileColor: null,
                premiumProfileCard: null
            };
            changed = true;
        } else {
            if (!Array.isArray(userData.titles)) {
                userData.titles = [];
                changed = true;
            }
            if (userData.currentTitle === undefined) {
                userData.currentTitle = null;
                changed = true;
            }
            if (
                !userData.premium ||
                typeof userData.premium !== "object" ||
                Array.isArray(userData.premium)
            ) {
                userData.premium = { active: false, tier: "Premium", expires: null };
                changed = true;
            } else {
                if (typeof userData.premium.active !== "boolean") {
                    userData.premium.active = false;
                    changed = true;
                }
                if (typeof userData.premium.tier !== "string" || !userData.premium.tier) {
                    userData.premium.tier = "Premium";
                    changed = true;
                }
                if (
                    userData.premium.expires !== null &&
                    (typeof userData.premium.expires !== "string" ||
                        !Number.isFinite(Date.parse(userData.premium.expires)))
                ) {
                    userData.premium.expires = null;
                    userData.premium.active = false;
                    changed = true;
                }
            }
            if (!Object.prototype.hasOwnProperty.call(PREMIUM_BADGES, userData.premiumBadge)) {
                userData.premiumBadge = "investor";
                changed = true;
            }
            if (
                userData.premiumProfileColor !== null &&
                !Object.prototype.hasOwnProperty.call(
                    PREMIUM_PROFILE_COLORS,
                    userData.premiumProfileColor
                )
            ) {
                userData.premiumProfileColor = null;
                changed = true;
            }
            if (
                userData.premiumProfileCard !== null &&
                !Object.prototype.hasOwnProperty.call(
                    PREMIUM_PROFILE_CARDS,
                    userData.premiumProfileCard
                )
            ) {
                userData.premiumProfileCard = null;
                changed = true;
            }
            if (userData.workBoostJobsRemaining === undefined) {
                userData.workBoostJobsRemaining = 0;
                changed = true;
            }
            for (const boostCount of [
                "fakeMustaches",
                "crimePasses",
                "informantCrimesRemaining",
                "luckyBaits",
                "padlocks"
            ]) {
                if (!Number.isSafeInteger(userData[boostCount]) || userData[boostCount] < 0) {
                    userData[boostCount] = 0;
                    changed = true;
                }
            }
            if (typeof userData.fishingBoat !== "boolean") {
                userData.fishingBoat = false;
                changed = true;
            }
            if (!Array.isArray(userData.collectibles)) {
                userData.collectibles = [];
                changed = true;
            } else {
                const renamedCollectibles = userData.collectibles.map(item => {
                    if (normalizeFishingName(getCollectibleName(item)) !== "seaglass") {
                        return item;
                    }
                    return typeof item === "string"
                        ? "🐚 Reclaim"
                        : { ...item, name: "🐚 Reclaim" };
                });
                if (renamedCollectibles.some((item, index) => item !== userData.collectibles[index])) {
                    userData.collectibles = renamedCollectibles;
                    changed = true;
                }
            }
            if (!Array.isArray(userData.ownedFishingRods)) {
                userData.ownedFishingRods = ["wooden"];
                changed = true;
            } else {
                const validRods = userData.ownedFishingRods.filter(
                    rodId => FISHING_RODS[rodId]
                );
                if (validRods.length !== userData.ownedFishingRods.length) {
                    userData.ownedFishingRods = validRods;
                    changed = true;
                }
                if (!userData.ownedFishingRods.includes("wooden")) {
                    userData.ownedFishingRods.push("wooden");
                    changed = true;
                }
            }
            if (
                !FISHING_RODS[userData.fishingRod] ||
                !userData.ownedFishingRods.includes(userData.fishingRod)
            ) {
                userData.fishingRod = "wooden";
                changed = true;
            }
            if (
                !userData.fishInventory ||
                typeof userData.fishInventory !== "object" ||
                Array.isArray(userData.fishInventory)
            ) {
                userData.fishInventory = {};
                changed = true;
            } else {
                for (const [fishId, count] of Object.entries(userData.fishInventory)) {
                    if (!FISH_BY_ID[fishId] || !Number.isInteger(count) || count <= 0) {
                        delete userData.fishInventory[fishId];
                        changed = true;
                    }
                }
            }
            if (!Array.isArray(userData.fishCollection)) {
                userData.fishCollection = [];
                changed = true;
            } else {
                const fishCollection = [
                    ...new Set(userData.fishCollection.filter(fishId => FISH_BY_ID[fishId]))
                ];
                if (fishCollection.length !== userData.fishCollection.length) {
                    userData.fishCollection = fishCollection;
                    changed = true;
                }
            }
            if (!Number.isInteger(userData.fishCaught) || userData.fishCaught < 0) {
                userData.fishCaught = 0;
                changed = true;
            }
            if (Object.prototype.hasOwnProperty.call(userData, "junkInventory")) {
                delete userData.junkInventory;
                changed = true;
            }
            for (const cosmetic of ["profileBackground", "avatarFrame", "profileTheme"]) {
                if (typeof userData[cosmetic] !== "string" || !userData[cosmetic]) {
                    userData[cosmetic] = "default";
                    changed = true;
                }
            }
            if (!Array.isArray(userData.ownedProfileBackgrounds)) {
                userData.ownedProfileBackgrounds = ["default"];
                if (userData.profileBackground !== "default") {
                    userData.ownedProfileBackgrounds.push(userData.profileBackground);
                }
                changed = true;
            } else {
                if (!userData.ownedProfileBackgrounds.includes("default")) {
                    userData.ownedProfileBackgrounds.push("default");
                    changed = true;
                }
                if (!userData.ownedProfileBackgrounds.includes(userData.profileBackground)) {
                    userData.ownedProfileBackgrounds.push(userData.profileBackground);
                    changed = true;
                }
            }
        }
    }

    if (changed) {
        saveBalances(balances);
    }

    return balances;
}

function saveBalances(balances) {
    fs.writeFileSync(BALANCE_FILE, JSON.stringify(balances, null, 2));
}

function isPremiumActive(user, now = Date.now()) {
    if (!user?.premium?.active) {
        return false;
    }

    return user.premium.expires === null ||
        Date.parse(user.premium.expires) > now;
}

function getBalance(userId, channel) {
    const balances = loadBalances();

    if (!(userId in balances)) {
        balances[userId] = {
            coins: 1000,
            titles: [],
            currentTitle: null,
            workBoostJobsRemaining: 0,
            fakeMustaches: 0,
            crimePasses: 0,
            informantCrimesRemaining: 0,
            luckyBaits: 0,
            fishingBoat: false,
            padlocks: 0,
            collectibles: [],
            fishingRod: "wooden",
            ownedFishingRods: ["wooden"],
            fishInventory: {},
            fishCollection: [],
            fishCaught: 0,
            profileBackground: "default",
            ownedProfileBackgrounds: ["default"],
            avatarFrame: "default",
            profileTheme: "default",
            premium: { active: false, tier: "Premium", expires: null },
            premiumBadge: "investor",
            premiumProfileColor: null,
            premiumProfileCard: null
        };
        saveBalances(balances);
    }

    const user = balances[userId];
    unlockBalanceAchievements(userId, user.coins);
    const unlockedTitles = unlockBalanceTitles(user);
    if (unlockedTitles.length > 0) {
        saveBalances(balances);
        notifyTitleUnlocks(channel, unlockedTitles);
    }
    trackBalanceStats(userId, user.coins, channel);
    return user.coins;
}

const shop = require("./shop.json");
const boostShop = require("./boostshop.json");

const titleShop = {
    oi: { name: "🗣️ Oi", price: 2500 },
    youngslug: { name: "🐌 Young Slug", price: 5000 },
    rickystinks: { name: "🦨 Ricky Stink's", price: 10000 },
    highroller: { name: "🎲 High Roller", price: 25000 },
    slugger: { name: "🥊 Slugger", price: 1500000 },
    teoelite: { name: "💎 Teo Elite", price: 100000 },
    teolegend: { name: "👑 Teo Legend", price: 250000 },
    betamaster: { name: "🧪 Beta Master", price: 0 },
    thebroke: { name: "The Broke", price: 500 },
    bankrupt: { name: "Bankrupt", price: 0 },
    debtcollectorsfavoritecustomer: {
        name: "Debt Collector's Favorite Customer",
        price: 2500
    },
    professionalloser: { name: "Professional Loser", price: 1500 },
    walkingrisk: { name: "Walking Risk", price: 5000 },
    financialmenace: { name: "Financial Menace", price: 3000 },
    founder: { name: "Founder", price: 0, premium: true },
    vip: { name: "VIP", price: 5000, premium: true },
    bigdawg: { name: "Big Dawg", price: 2500, premium: true },
    certifiedgambler: { name: "Certified Gambler", price: 2500, premium: true },
    bigmoney: { name: "Big Money", price: 10000, premium: true },
    moneyman: { name: "Money Man", price: 15000, premium: true }
};

function isPremiumTitle(titleName) {
    return Object.values(titleShop).some(
        title => title.name === titleName && title.premium
    );
}

const titlesPath = "./titles.json";
let legacyTitles = {};

if (fs.existsSync(titlesPath)) {
    const savedTitles = fs.readFileSync(titlesPath, "utf8");
    if (savedTitles.trim()) {
        legacyTitles = JSON.parse(savedTitles);
    }
}

const STATS_FILE = "./stats.json";

function loadOrders() {
    if (!fs.existsSync("./orders.json")) {
        fs.writeFileSync("./orders.json", "[]");
    }

    return JSON.parse(fs.readFileSync("./orders.json", "utf8"));
}

function saveOrders(orders) {
    fs.writeFileSync("./orders.json", JSON.stringify(orders, null, 2));
}

function loadStats() {

    if (!fs.existsSync(STATS_FILE)) {
        fs.writeFileSync(STATS_FILE, "{}");
    }

    return JSON.parse(
        fs.readFileSync(STATS_FILE)
    );
}

function saveStats(stats) {

    fs.writeFileSync(
        STATS_FILE,
        JSON.stringify(stats, null, 2)
    );
}

function getStats(userId) {

    const stats = loadStats();
    const defaults = {
        globalXp: 0,
        fishingXp: 0,
        gamblingXp: 0,
        crimeXp: 0,
        dailyClaims: 0,
        workCount: 0,
        crimeSuccess: 0,
        crimeFail: 0,
        crimeCount: 0,
        successfulRobberies: 0,
        robberyCaught: 0,
        robberyCoinsStolen: 0,
        gambleWins: 0,
        gambleLosses: 0,
        slotSpins: 0,
        holdemWins: 0,
        holdemLosses: 0,
        holdemWinStreak: 0,
        blackjackPlayed: 0,
        blackjackWins: 0,
        blackjackLosses: 0,
        blackjackNaturals: 0,
        largestBalanceEver: 0,
        largestLossEver: 0,
        longestDrive: 0,
        birdies: 0,
        eagles: 0,
        holeInOnes: 0,
        golfPlayed: 0,
        totalGamblingLosses: 0,
        brokeTimes: 0,
        consecutiveGamblingLossDays: 0,
        lastGamblingLossDate: null,
        bankruptcyStartedAt: null
    };
    let changed = false;

    if (!stats[userId]) {
        stats[userId] = defaults;
        changed = true;
    } else {
        for (const [key, value] of Object.entries(defaults)) {
            if (stats[userId][key] === undefined) {
                stats[userId][key] = key === "crimeCount"
                    ? (stats[userId].crimeSuccess || 0) + (stats[userId].crimeFail || 0)
                    : value;
                changed = true;
            }
        }
    }
    for (const key of ["globalXp", "fishingXp", "gamblingXp", "crimeXp"]) {
        if (!Number.isSafeInteger(stats[userId][key]) || stats[userId][key] < 0) {
            stats[userId][key] = 0;
            changed = true;
        }
    }

    if (changed) {
        saveStats(stats);
    }

    return stats[userId];
}

function getLevelProgress(totalXp) {
    if (!Number.isSafeInteger(totalXp) || totalXp < 0) {
        throw new Error("Experience points must be a non-negative safe integer.");
    }

    const totalXpAtLevel = level => XP_PER_LEVEL * ((level - 1) * level / 2);
    let level = Math.max(
        1,
        Math.floor((1 + Math.sqrt(1 + 8 * totalXp / XP_PER_LEVEL)) / 2)
    );
    while (level > 1 && totalXp < totalXpAtLevel(level)) {
        level--;
    }
    while (totalXp >= totalXpAtLevel(level + 1)) {
        level++;
    }

    return {
        level,
        xpIntoLevel: totalXp - totalXpAtLevel(level),
        xpRequired: XP_PER_LEVEL * level
    };
}

function awardExperience(userId, awards) {
    const xpKeys = {
        global: "globalXp",
        fishing: "fishingXp",
        gambling: "gamblingXp",
        crime: "crimeXp"
    };
    const userStats = getStats(userId);
    for (const [category, amount] of Object.entries(awards)) {
        const key = xpKeys[category];
        if (!key || !Number.isSafeInteger(amount) || amount < 0) {
            throw new Error(`Invalid experience award for ${category}: ${amount}`);
        }
        const updatedXp = userStats[key] + amount;
        if (!Number.isSafeInteger(updatedXp)) {
            throw new Error(`Experience total exceeded the safe integer range for ${userId}.`);
        }
        userStats[key] = updatedXp;
    }

    const stats = loadStats();
    stats[userId] = userStats;
    saveStats(stats);
}

function recordRobberyProgress(userId, { successful = false, caught = false, coinsStolen = 0 } = {}) {
    getStats(userId);
    const stats = loadStats();
    const userStats = stats[userId];

    if (successful) {
        userStats.successfulRobberies++;
    }
    if (caught) {
        userStats.robberyCaught++;
    }
    userStats.robberyCoinsStolen += coinsStolen;

    const checks = [
        [userStats.robberyCaught >= 5, "🚨 Busted"],
        [userStats.robberyCaught >= 25, "🤡 Professional Failure"],
        [userStats.robberyCaught >= 50, "📸 Caught in 4K"],
        [userStats.successfulRobberies >= 25, "🦝 Bandit"],
        [userStats.successfulRobberies >= 50, "🎭 Highway Robber"],
        [userStats.successfulRobberies >= 100, "👑 Crime Lord"],
        [userStats.robberyCoinsStolen >= 1000, "💰 Petty Thief"],
        [userStats.robberyCoinsStolen >= 10000, "💸 Sticky Fingers"],
        [userStats.robberyCoinsStolen >= 50000, "🤑 Master Thief"],
        [userStats.robberyCoinsStolen >= 100000, "👑 Kingpin"]
    ];
    const unlocked = [];
    for (const [condition, achievement] of checks) {
        if (condition && unlockAchievement(userId, achievement)) {
            unlocked.push(achievement);
        }
    }

    saveStats(stats);
    return unlocked;
}

function trackBalanceStats(userId, balance, channel, balanceUpdated = false) {
    const statsData = loadStats();
    const userStats = getStats(userId);
    let changed = false;
    const now = Date.now();
    const unlocked = [];

    if (balance > userStats.largestBalanceEver) {
        userStats.largestBalanceEver = balance;
        changed = true;
    }

    if (balance >= 10000 &&
        (balanceUpdated || userStats.bankruptcyStartedAt === null)) {
        userStats.bankruptcyStartedAt = now;
        changed = true;
    }

    if (balanceUpdated && balance === 0) {
        const startedAt = userStats.bankruptcyStartedAt;
        if (
            startedAt !== null &&
            now >= startedAt &&
            now - startedAt < 60 * 60 * 1000 &&
            unlockAchievement(userId, "☠️ Speedrun Bankruptcy")
        ) {
            unlocked.push("☠️ Speedrun Bankruptcy");
        }
        userStats.bankruptcyStartedAt = null;
        changed = true;
    }

    if (changed) {
        statsData[userId] = userStats;
        saveStats(statsData);
    }

    notifyAchievementUnlocks(channel, unlocked);
}

const achievementsPath = "./achievements.json";

let achievementData = {};

if (fs.existsSync(achievementsPath)) {
    achievementData = JSON.parse(
        fs.readFileSync(achievementsPath, "utf8")
    );
}

const crimeCooldowns = new Map();

function setBalance(userId, amount, channel) {
    const balances = loadBalances();
    if (!balances[userId]) {
        balances[userId] = {
            coins: 1000,
            titles: [],
            currentTitle: null,
            workBoostJobsRemaining: 0,
            fakeMustaches: 0,
            crimePasses: 0,
            informantCrimesRemaining: 0,
            luckyBaits: 0,
            fishingBoat: false,
            padlocks: 0,
            collectibles: [],
            fishingRod: "wooden",
            ownedFishingRods: ["wooden"],
            fishInventory: {},
            fishCollection: [],
            fishCaught: 0,
            profileBackground: "default",
            ownedProfileBackgrounds: ["default"],
            avatarFrame: "default",
            profileTheme: "default",
            premium: { active: false, tier: "Premium", expires: null },
            premiumBadge: "investor",
            premiumProfileColor: null,
            premiumProfileCard: null
        };
    }
    const user = balances[userId];
    user.coins = amount;
    const unlockedTitles = unlockBalanceTitles(user);
    saveBalances(balances);
    unlockBalanceAchievements(userId, amount);
    notifyTitleUnlocks(channel, unlockedTitles);
    trackBalanceStats(userId, amount, channel, true);
}

function saveAchievements() {
    fs.writeFileSync(
        achievementsPath,
        JSON.stringify(achievementData, null, 2)
    );
}

function unlockAchievement(userId, achievement) {
    if (!achievementData[userId]) {
        achievementData[userId] = [];
    }

    if (achievement === "🤡 All In Andy") {
        const legacyIndex = achievementData[userId].indexOf("All In Andy");
        if (legacyIndex !== -1) {
            if (achievementData[userId].includes(achievement)) {
                achievementData[userId].splice(legacyIndex, 1);
            } else {
                achievementData[userId][legacyIndex] = achievement;
            }
            saveAchievements();
            return false;
        }
    }

    if (!achievementData[userId].includes(achievement)) {
        achievementData[userId].push(achievement);
        saveAchievements();
        return true;
    }

    return false;
}

function unlockBalanceAchievements(userId, balance) {
    const milestones = [
        [10000, "💰 Teo Collector"],
        [100000, "🏦 Teo Investor"],
        [1000000, "👑 Teo Millionaire"]
    ];

    for (const [threshold, achievement] of milestones) {
        if (balance >= threshold) {
            unlockAchievement(userId, achievement);
        }
    }
}

function unlockBalanceTitles(user) {
    const unlocked = [];
    if (user.coins >= 10000 && !user.titles.includes("Coin Collector")) {
        user.titles.push("Coin Collector");
        unlocked.push("Coin Collector");
    }
    return unlocked;
}

function notifyTitleUnlocks(channel, unlockedTitles) {
    if (!channel || unlockedTitles.length === 0) {
        return;
    }

    channel.send(
        unlockedTitles.map(title => `🏆 New Title Unlocked: ${title}!`).join("\n")
    ).catch(error => console.error("Failed to send title unlock notice:", error));
}

function notifyAchievementUnlocks(channel, unlockedAchievements) {
    if (!channel || unlockedAchievements.length === 0) {
        return;
    }

    channel.send(
        `🏆 Achievement Unlocked!\n${unlockedAchievements.join("\n")}`
    ).catch(error => console.error("Failed to send achievement unlock notice:", error));
}

function unlockUserTitle(userId, title, channel) {
    const balances = loadBalances();
    const user = balances[userId] || {
        coins: 1000,
        titles: [],
        currentTitle: null,
        workBoostJobsRemaining: 0,
        fakeMustaches: 0,
        crimePasses: 0,
        informantCrimesRemaining: 0,
        luckyBaits: 0,
        fishingBoat: false,
        padlocks: 0,
        collectibles: [],
        fishingRod: "wooden",
        ownedFishingRods: ["wooden"],
        fishInventory: {},
        fishCollection: [],
        fishCaught: 0,
        profileBackground: "default",
        ownedProfileBackgrounds: ["default"],
        avatarFrame: "default",
        profileTheme: "default",
        premium: { active: false, tier: "Premium", expires: null },
        premiumBadge: "investor",
        premiumProfileColor: null,
        premiumProfileCard: null
    };
    balances[userId] = user;

    if (user.titles.includes(title)) {
        return false;
    }

    user.titles.push(title);
    saveBalances(balances);
    notifyTitleUnlocks(channel, [title]);
    return true;
}

function recordGamble(
    userId,
    won,
    { slotSpin = false, jackpot = false, channel, lossAmount = 0 } = {}
) {
    const stats = loadStats();
    stats[userId] = getStats(userId);
    stats[userId][won ? "gambleWins" : "gambleLosses"]++;

    if (!won && lossAmount > 0) {
        stats[userId].largestLossEver = Math.max(
            stats[userId].largestLossEver,
            lossAmount
        );
        stats[userId].totalGamblingLosses += lossAmount;

        const today = new Date().toISOString().slice(0, 10);
        if (stats[userId].lastGamblingLossDate !== today) {
            const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
                .toISOString()
                .slice(0, 10);
            stats[userId].consecutiveGamblingLossDays =
                stats[userId].lastGamblingLossDate === yesterday
                    ? stats[userId].consecutiveGamblingLossDays + 1
                    : 1;
            stats[userId].lastGamblingLossDate = today;
        }

        if (loadBalances()[userId]?.coins === 0) {
            stats[userId].brokeTimes++;
        }
    }

    if (slotSpin) {
        stats[userId].slotSpins++;
    }

    saveStats(stats);

    if (jackpot) {
        unlockUserTitle(userId, "Jackpot Hunter", channel);
    }

    const unlocked = [];
    const totalGambles = stats[userId].gambleWins + stats[userId].gambleLosses;
    const checks = [
        [totalGambles >= 1, "🎲 First Gamble"],
        [stats[userId].gambleWins >= 100, "💎 Casino King"],
        [stats[userId].gambleLosses >= 200, "💀 Degenerate"],
        [slotSpin && stats[userId].slotSpins >= 100, "🎰 Slot Addict"],
        [jackpot, "🪙 Teo Jackpot"]
    ];

    for (const [condition, achievement] of checks) {
        if (condition && unlockAchievement(userId, achievement)) {
            unlocked.push(achievement);
        }
    }

    const lossAchievements = [
        [
            stats[userId].totalGamblingLosses >= 10000,
            "🎰 Gambling Addict"
        ],
        [
            stats[userId].brokeTimes >= 5,
            "💸 Financially Responsiblen't"
        ],
        [
            stats[userId].totalGamblingLosses >= 50000,
            "📉 Market Crash"
        ],
        [
            stats[userId].consecutiveGamblingLossDays >= 10,
            "🐌 Slug Economics"
        ]
    ];

    for (const [condition, achievement] of lossAchievements) {
        if (condition && unlockAchievement(userId, achievement)) {
            unlocked.push(achievement);
        }
    }

    return unlocked;
}

function addAchievementNotice(reply, unlocked) {
    if (unlocked.length === 0) {
        return reply;
    }

    return `${reply}\n\n🏆 Achievement Unlocked!\n${unlocked.join("\n")}`;
}

async function showAllInWarning(message, bet, balance) {
    const allIn = bet === balance;
    const highStake = bet >= 10000;
    if (!allIn && !highStake) {
        return allIn;
    }

    const warnings = allIn ? [
        "Are you sure?",
        `Buddy, you have $${balance} left.`,
        "The house loves seeing you walk in.",
        "99% of gamblers quit before they hit it big.",
        "Surely this time it'll be different.",
        "The house appreciates your donation.",
        "I've got a good feeling about this. - Famous Last Words",
        "You miss 100% of the gambles you don't take.",
        "Financial advisors hate this one trick.",
        "All your eggs. One basket.",
        "Let it rideeee",
        "A mysterious voice whispers: 'Don't.'"
    ] : [];
    if (highStake) {
        warnings.push(
            "You're betting HOW much?!",
            "This could buy a lot of bookmarks.",
            "Risk level: Catastrophic.",
            "This outcome will be studied by historians."
        );
    }

    const warning = warnings[Math.floor(Math.random() * warnings.length)];
    await message.reply(warning);
    return allIn;
}

function getAllInLossNotice(message, allIn, finalBalance) {
    if (!allIn) {
        return { text: "", unlocked: [] };
    }

    const unlocked = unlockAchievement(message.author.id, "🤡 All In Andy")
        ? ["🤡 All In Andy"]
        : [];
    const username = message.member?.displayName || message.author.username;
    return {
        text: finalBalance === 0
            ? `\n\n💀 ${username} just lost EVERYTHING.\nFinal balance: 0 TC`
            : "",
        unlocked
    };
}

const pokerSuits = ["♠", "♥", "♦", "♣"];
const pokerRanks = [
    { value: 2, label: "2" },
    { value: 3, label: "3" },
    { value: 4, label: "4" },
    { value: 5, label: "5" },
    { value: 6, label: "6" },
    { value: 7, label: "7" },
    { value: 8, label: "8" },
    { value: 9, label: "9" },
    { value: 10, label: "10" },
    { value: 11, label: "J" },
    { value: 12, label: "Q" },
    { value: 13, label: "K" },
    { value: 14, label: "A" }
];

function createPokerDeck() {
    return pokerSuits.flatMap(suit =>
        pokerRanks.map(rank => ({ suit, ...rank }))
    );
}

function shufflePokerDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}

function getStraightHigh(ranks) {
    const uniqueRanks = [...new Set(ranks)].sort((a, b) => b - a);
    if (uniqueRanks.includes(14)) {
        uniqueRanks.push(1);
    }

    let consecutive = 1;
    for (let i = 1; i < uniqueRanks.length; i++) {
        if (uniqueRanks[i] === uniqueRanks[i - 1] - 1) {
            consecutive++;
            if (consecutive >= 5) {
                return uniqueRanks[i] + 4;
            }
        } else if (uniqueRanks[i] !== uniqueRanks[i - 1]) {
            consecutive = 1;
        }
    }

    return 0;
}

function evaluateFiveCardHand(cards) {
    const ranks = cards.map(card => card.value).sort((a, b) => b - a);
    const counts = new Map();
    for (const rank of ranks) {
        counts.set(rank, (counts.get(rank) || 0) + 1);
    }

    const groups = [...counts.entries()]
        .sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    const flush = cards.every(card => card.suit === cards[0].suit);
    const straightHigh = getStraightHigh(ranks);

    if (flush && straightHigh) {
        return {
            score: [8, straightHigh],
            name: straightHigh === 14 ? "Royal Flush" : "Straight Flush"
        };
    }
    if (groups[0][1] === 4) {
        return {
            score: [7, groups[0][0], groups[1][0]],
            name: "Four of a Kind"
        };
    }
    if (groups[0][1] === 3 && groups[1][1] === 2) {
        return {
            score: [6, groups[0][0], groups[1][0]],
            name: "Full House"
        };
    }
    if (flush) {
        return { score: [5, ...ranks], name: "Flush" };
    }
    if (straightHigh) {
        return { score: [4, straightHigh], name: "Straight" };
    }
    if (groups[0][1] === 3) {
        return {
            score: [3, groups[0][0], ...groups.slice(1).map(group => group[0])],
            name: "Three of a Kind"
        };
    }
    if (groups[0][1] === 2 && groups[1][1] === 2) {
        return {
            score: [2, groups[0][0], groups[1][0], groups[2][0]],
            name: "Two Pair"
        };
    }
    if (groups[0][1] === 2) {
        return {
            score: [1, groups[0][0], ...groups.slice(1).map(group => group[0])],
            name: "One Pair"
        };
    }
    return { score: [0, ...ranks], name: "High Card" };
}

function comparePokerScores(left, right) {
    for (let i = 0; i < Math.max(left.length, right.length); i++) {
        const difference = (left[i] || 0) - (right[i] || 0);
        if (difference !== 0) {
            return difference;
        }
    }
    return 0;
}

function evaluatePokerHand(cards) {
    let bestHand = null;
    for (let a = 0; a < cards.length - 4; a++) {
        for (let b = a + 1; b < cards.length - 3; b++) {
            for (let c = b + 1; c < cards.length - 2; c++) {
                for (let d = c + 1; d < cards.length - 1; d++) {
                    for (let e = d + 1; e < cards.length; e++) {
                        const hand = evaluateFiveCardHand([
                            cards[a], cards[b], cards[c], cards[d], cards[e]
                        ]);
                        if (
                            !bestHand ||
                            comparePokerScores(hand.score, bestHand.score) > 0
                        ) {
                            bestHand = hand;
                        }
                    }
                }
            }
        }
    }
    return bestHand;
}

function formatPokerCard(card) {
    return `${card.suit}${card.label}`;
}

function unlockHoldemAchievements(userId, { won, bet, playerHand, riverWin, stats }) {
    const unlocked = [];
    const checks = [
        [stats.holdemWins >= 10, "🃏 Card Shark"],
        [riverWin, "🎰 River Rat"],
        [bet >= 10000, "💰 High Roller"],
        [stats.holdemWinStreak >= 5, "🔥 Hot Streak"],
        [playerHand.name === "Full House", "👑 Poker King"],
        [playerHand.name === "Royal Flush", "💎 Royal Blood"]
    ];

    for (const [condition, achievement] of checks) {
        if (condition && unlockAchievement(userId, achievement)) {
            unlocked.push(achievement);
        }
    }

    return unlocked;
}

const BLACKJACK_GAMES_FILE = "./blackjack-games.json";

function loadBlackjackGames() {
    if (!fs.existsSync(BLACKJACK_GAMES_FILE)) {
        fs.writeFileSync(BLACKJACK_GAMES_FILE, "{}");
    }

    return JSON.parse(fs.readFileSync(BLACKJACK_GAMES_FILE, "utf8"));
}

function saveBlackjackGames(games) {
    fs.writeFileSync(BLACKJACK_GAMES_FILE, JSON.stringify(games, null, 2));
}

const blackjackGames = loadBlackjackGames();

function getBlackjackTotal(hand) {
    let total = 0;
    let aces = 0;
    for (const card of hand) {
        if (card.value === 14) {
            total += 11;
            aces++;
        } else {
            total += Math.min(card.value, 10);
        }
    }
    while (total > 21 && aces > 0) {
        total -= 10;
        aces--;
    }
    return total;
}

function getBlackjackRareEvent(hand) {
    if (hand.length !== 3) {
        return null;
    }
    if (hand.every(card => card.value === 7)) {
        return "luckySeven";
    }
    if (hand.every(card => card.value === 14)) {
        return "tripleAces";
    }
    return null;
}

function finishBlackjack(userId, game, { result, credit = 0, natural = false, channel, message }) {
    const statsData = loadStats();
    const stats = getStats(userId);
    const won = ["win", "natural", "charlie", "luckySeven", "tripleAces"].includes(result);
    if (won) {
        stats.blackjackWins++;
    } else if (result === "loss") {
        stats.blackjackLosses++;
    }
    if (natural) {
        stats.blackjackNaturals++;
    }
    statsData[userId] = stats;
    saveStats(statsData);

    const unlocked = [];
    if (natural && stats.blackjackNaturals >= 10 &&
        unlockAchievement(userId, "💰 Casino Favorite")) {
        unlocked.push("💰 Casino Favorite");
    }
    if (stats.blackjackWins >= 25 &&
        unlockAchievement(userId, "🎲 Card Counter")) {
        unlocked.push("🎲 Card Counter");
    }
    if (stats.blackjackWins >= 100 &&
        unlockAchievement(userId, "👑 House Destroyer")) {
        unlocked.push("👑 House Destroyer");
    }
    if (result === "luckySeven" &&
        unlockAchievement(userId, "⭐ Lucky Seven")) {
        unlocked.push("⭐ Lucky Seven");
    }

    if (result === "win" || result === "natural" || result === "charlie" ||
        result === "luckySeven" || result === "tripleAces") {
        unlocked.push(...recordGamble(userId, true));
    } else if (result === "loss") {
        unlocked.push(...recordGamble(userId, false, { lossAmount: game.bet }));
    }

    const balances = loadBalances();
    const balance = balances[userId].coins + credit;
    setBalance(userId, balance, channel);
    const allInLoss = getAllInLossNotice(
        message,
        game.allIn && result === "loss",
        balance
    );
    unlocked.push(...allInLoss.unlocked);

    delete blackjackGames[userId];
    saveBlackjackGames(blackjackGames);

    return {
        balance,
        unlocked: [...new Set(unlocked)],
        allInLossNotice: allInLoss.text
    };
}

function resolveBlackjackStand(userId, game, message, actionNotice = "") {
    while (getBlackjackTotal(game.dealerHand) < 17) {
        game.dealerHand.push(game.deck.pop());
    }

    const playerTotal = getBlackjackTotal(game.playerHand);
    const dealerTotal = getBlackjackTotal(game.dealerHand);
    const result = dealerTotal > 21 || playerTotal > dealerTotal
        ? "win"
        : playerTotal === dealerTotal
            ? "push"
            : "loss";
    const credit = result === "win"
        ? game.bet * 2
        : result === "push"
            ? game.bet
            : 0;
    const settlement = finishBlackjack(userId, game, {
        result,
        credit,
        channel: message.channel,
        message
    });
    const outcome = result === "win"
        ? `🎉 You win! +${game.bet.toLocaleString()} TC`
        : result === "push"
            ? "🤝 Push! Your bet is returned."
            : `💀 Dealer wins. You lose ${game.bet.toLocaleString()} TC.`;
    const actionText = actionNotice ? `${actionNotice}\n\n` : "";

    return addAchievementNotice(
        `🃏 **Blackjack**\n\n${actionText}` +
        `**Dealer:** ${game.dealerHand.map(formatPokerCard).join(" ")} (${dealerTotal})\n` +
        `**You:** ${game.playerHand.map(formatPokerCard).join(" ")} (${playerTotal})\n\n` +
        `${outcome}\n💰 Balance: ${settlement.balance.toLocaleString()} TC${settlement.allInLossNotice}`,
        settlement.unlocked
    );
}

const DAILY_FILE = "./daily.json";

function loadDailyData() {
    if (!fs.existsSync(DAILY_FILE)) {
        fs.writeFileSync(DAILY_FILE, "{}");
    }

    return JSON.parse(
        fs.readFileSync(DAILY_FILE, "utf8")
    );
}

function saveDailyData(data) {
    fs.writeFileSync(DAILY_FILE, JSON.stringify(data, null, 2));
}

const GTA6_EVENT_FILE = "./gta6-event.json";

function loadGta6Event() {
    if (!fs.existsSync(GTA6_EVENT_FILE)) {
        return { startedAt: null };
    }

    const event = JSON.parse(fs.readFileSync(GTA6_EVENT_FILE, "utf8"));
    if (
        !event ||
        typeof event !== "object" ||
        Array.isArray(event) ||
        (event.startedAt !== null && (
            !Number.isSafeInteger(event.startedAt) ||
            event.startedAt < 0 ||
            event.startedAt > Number.MAX_SAFE_INTEGER - GTA6_EVENT_DURATION_MS
        ))
    ) {
        throw new Error("GTA VI event data must contain a valid startedAt timestamp.");
    }
    return event;
}

function saveGta6Event(event) {
    fs.writeFileSync(GTA6_EVENT_FILE, JSON.stringify(event, null, 2));
}

function isGta6EventActive(event, now = Date.now()) {
    return Number.isSafeInteger(event.startedAt) &&
        now >= event.startedAt &&
        now < event.startedAt + GTA6_EVENT_DURATION_MS;
}

function rollGta6EventLoot() {
    let roll = Math.random() * 100;
    for (const collectible of GTA6_EVENT_LOOT) {
        if (roll < collectible.chance) {
            return collectible;
        }
        roll -= collectible.chance;
    }
    return null;
}

function awardGta6EventLoot(userId) {
    const collectible = rollGta6EventLoot();
    if (!collectible) {
        return null;
    }

    const balances = loadBalances();
    const user = balances[userId];
    if (!user) {
        throw new Error(`Cannot award GTA VI event loot to unknown user ${userId}.`);
    }
    user.collectibles.push(collectible.name);
    saveBalances(balances);
    return collectible;
}

function formatGta6EventLootNotice(collectible) {
    return collectible
        ? `\n🎁 Event collectible: **${collectible.name}** added to your inventory. ` +
            "Keep it or sell it with `!sellcollectible`."
        : "";
}

const ROBBERY_DATA_FILE = "./robbery.json";
const ROB_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const ROB_TARGET_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

function loadRobberyData() {
    if (!fs.existsSync(ROBBERY_DATA_FILE)) {
        fs.writeFileSync(ROBBERY_DATA_FILE, "{}");
    }

    const data = JSON.parse(fs.readFileSync(ROBBERY_DATA_FILE, "utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Robbery cooldown data must be a JSON object.");
    }
    return data;
}

function saveRobberyData(data) {
    fs.writeFileSync(ROBBERY_DATA_FILE, JSON.stringify(data, null, 2));
}

function getRobberyState(data, userId, now = Date.now()) {
    const state = data[userId] || {
        lastRobAt: 0,
        targetRobAt: {}
    };
    if (
        !Number.isSafeInteger(state.lastRobAt) ||
        !state.targetRobAt ||
        typeof state.targetRobAt !== "object" ||
        Array.isArray(state.targetRobAt)
    ) {
        throw new Error(`Invalid robbery cooldown data for user ${userId}.`);
    }
    for (const [targetId, timestamp] of Object.entries(state.targetRobAt)) {
        if (!Number.isSafeInteger(timestamp)) {
            throw new Error(`Invalid robbery cooldown timestamp for user ${userId}.`);
        }
        if (now - timestamp >= ROB_TARGET_COOLDOWN_MS) {
            delete state.targetRobAt[targetId];
        }
    }
    return state;
}

function formatRobberyCooldown(remaining) {
    const totalHours = Math.ceil(remaining / (60 * 60 * 1000));
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    if (days > 0 && hours > 0) {
        return `${days} day(s) and ${hours} hour(s)`;
    }
    return days > 0 ? `${days} day(s)` : `${totalHours} hour(s)`;
}

const API_KEY = process.env.BALLDONTLIE_API_KEY;

const whoAmIGames = {};

function getProfileAssetPath(category, assetName) {
    if (typeof assetName !== "string" || !/^[a-z0-9_-]+$/i.test(assetName)) {
        throw new Error(`Invalid profile ${category} name.`);
    }

    return path.join(PROFILE_ASSETS_DIR, category, `${assetName}.png`);
}

function catchFish(rod, minimumRarity = null) {
    const rarityOrder = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];
    const minimumRarityIndex = minimumRarity === null
        ? 0
        : rarityOrder.indexOf(minimumRarity);
    if (minimumRarityIndex < 0) {
        throw new Error(`Unknown minimum fish rarity: ${minimumRarity}`);
    }

    const fishPool = minimumRarity === null
        ? FISH_CATALOG
        : FISH_CATALOG.filter(fish => rarityOrder.indexOf(fish.rarity) >= minimumRarityIndex);
    const fishCountsByRarity = fishPool.reduce((counts, fish) => {
        if (!fish.specialChance) {
            counts[fish.rarity] = (counts[fish.rarity] || 0) + 1;
        }
        return counts;
    }, {});
    const weightedFish = fishPool.map(fish => {
        const baseWeight = fish.specialChance
            ? fish.specialChance
            : (fish.rarity === "Common"
                ? BASE_COMMON_FISH_ODDS
                : FISH_RARITY_ODDS[fish.rarity]) / fishCountsByRarity[fish.rarity];

        return {
            fish,
            weight: baseWeight * (fish.rarity === "Common" ? 1 : rod.rareFishMultiplier)
        };
    });
    const totalWeight = weightedFish.reduce((total, entry) => total + entry.weight, 0);
    let roll = Math.random() * totalWeight;

    for (const entry of weightedFish) {
        roll -= entry.weight;
        if (roll < 0) {
            return entry.fish;
        }
    }

    return weightedFish[weightedFish.length - 1].fish;
}

function getFishSaleValue(fish) {
    return Math.floor(Math.random() * (fish.sellMax - fish.sellMin + 1)) + fish.sellMin;
}

function normalizeFishingName(value) {
    return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getCollectibleName(collectible) {
    const name = typeof collectible === "string" ? collectible : collectible?.name;
    return typeof name === "string" ? name : "";
}

function drawFittedText(
    context,
    text,
    x,
    y,
    maxWidth,
    initialSize,
    minSize,
    color,
    align = "left"
) {
    let fontSize = initialSize;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = "middle";

    while (fontSize > minSize) {
        context.font = `${fontSize}px Arial, sans-serif`;
        if (context.measureText(text).width <= maxWidth) {
            break;
        }
        fontSize--;
    }

    context.font = `${fontSize}px Arial, sans-serif`;
    context.fillText(text, x, y);
}

async function generateProfileCard({
    user,
    username,
    avatarUrl,
    balance,
    achievementCount,
    stats
}) {
    const theme = PROFILE_THEMES[user.profileTheme];
    if (!theme) {
        throw new Error(`Unknown profile theme: ${user.profileTheme}`);
    }

    const activePremium = isPremiumActive(user);
    const selectedPremiumCard = activePremium && user.premiumProfileCard
        ? PREMIUM_PROFILE_CARDS[user.premiumProfileCard]
        : null;
    const selectedPremiumColor = activePremium && user.premiumProfileColor
        ? PREMIUM_PROFILE_COLORS[user.premiumProfileColor]
        : null;
    const background = selectedPremiumCard
        ? await loadImage(path.join(
            PROFILE_ASSETS_DIR,
            "premium-cards",
            selectedPremiumCard.file
        ))
        : await loadImage(getProfileAssetPath(
            "backgrounds",
            selectedPremiumColor ? "default" : user.profileBackground
        ));
    const canvas = createCanvas(background.width, background.height);
    const context = canvas.getContext("2d");
    context.drawImage(background, 0, 0, background.width, background.height);
    if (selectedPremiumColor && !selectedPremiumCard) {
        context.fillStyle = selectedPremiumColor.background;
        context.fillRect(0, 0, background.width, background.height);
    }

    const avatarResponse = await axios.get(avatarUrl, {
        responseType: "arraybuffer"
    });
    const avatar = await loadImage(Buffer.from(avatarResponse.data));

    if (selectedPremiumCard) {
        const avatarSize = 380;
        const avatarX = 15;
        const avatarY = 5;
        context.save();
        context.beginPath();
        context.arc(
            avatarX + avatarSize / 2,
            avatarY + avatarSize / 2,
            avatarSize / 2,
            0,
            Math.PI * 2
        );
        context.clip();
        context.drawImage(avatar, avatarX, avatarY, avatarSize, avatarSize);
        context.restore();

        context.beginPath();
        context.roundRect(430, 21, 650, 54, 14);
        context.fillStyle = "#eeeeee";
        context.fill();
        drawFittedText(
            context, "Username:", 435, 50, 140, 32, 14, "#111111"
        );
        drawFittedText(
            context, username, 580, 50, 485, 32, 12, "#111111"
        );

        const premiumTextColor = "#111111";
        const currentTitle = user.currentTitle &&
            (!isPremiumTitle(user.currentTitle) || activePremium)
            ? user.currentTitle
            : "None";
        const boostTypes = [
            user.workBoostJobsRemaining > 0 ? `Energy ×${user.workBoostJobsRemaining.toLocaleString()}` : null,
            user.fakeMustaches > 0 ? `Mustache ×${user.fakeMustaches.toLocaleString()}` : null,
            user.crimePasses > 0 ? `Crime Pass ×${user.crimePasses.toLocaleString()}` : null,
            user.informantCrimesRemaining > 0 ? `Informant ×${user.informantCrimesRemaining.toLocaleString()}` : null,
            user.luckyBaits > 0 ? `Bait ×${user.luckyBaits.toLocaleString()}` : null,
            user.padlocks > 0 ? `Padlock ×${user.padlocks.toLocaleString()}` : null,
            user.fishingBoat ? "Fishing Boat" : null
        ].filter(Boolean);
        const boostSummary = boostTypes.length > 1
            ? `${boostTypes[0]} +${boostTypes.length - 1} more`
            : boostTypes[0] || "None";
        const premiumStatus = `Active · ${PREMIUM_BADGES[user.premiumBadge]}`;
        const fields = [
            [`${balance.toLocaleString()} TC`, 590, 115, 485, 35],
            [premiumStatus, 700, 165, 380, 32],
            [currentTitle, 85, 420, 400, 32],
            [boostSummary, 210, 485, 300, 24],
            [achievementCount.toString(), 835, 420, 230, 32],
            [`${stats.largestBalanceEver.toLocaleString()} TC`, 900, 485, 170, 30],
            [`${stats.longestDrive.toLocaleString()} yards`, 835, 545, 235, 30],
            [`${stats.largestLossEver.toLocaleString()} TC`, 825, 605, 245, 30],
            [user.fishCaught.toLocaleString(), 815, 665, 255, 30],
            [FISHING_RODS[user.fishingRod]?.name || "Wooden Rod", 830, 720, 240, 30]
        ];
        for (const [text, x, y, maxWidth, fontSize] of fields) {
            drawFittedText(
                context, text, x, y, maxWidth, fontSize, 12, premiumTextColor
            );
        }

        return canvas.toBuffer("image/png");
    }

    const scaleX = background.width / 768;
    const scaleY = background.height / 1152;
    const scale = Math.min(scaleX, scaleY);
    const avatarSize = 520 * scale;
    const avatarX = 384 * scaleX - avatarSize / 2;
    const avatarY = 371 * scaleY - avatarSize / 2;

    context.save();
    context.beginPath();
    context.arc(
        avatarX + avatarSize / 2,
        avatarY + avatarSize / 2,
        avatarSize / 2,
        0,
        Math.PI * 2
    );
    context.clip();
    context.drawImage(avatar, avatarX, avatarY, avatarSize, avatarSize);
    context.restore();

    if (user.avatarFrame !== "default") {
        const frame = await loadImage(
            getProfileAssetPath("avatar-frames", user.avatarFrame)
        );
        context.drawImage(frame, avatarX, avatarY, avatarSize, avatarSize);
    }

    const textColor = selectedPremiumColor?.text || theme.textColor;
    drawFittedText(
        context, username, 384 * scaleX, 68 * scaleY,
        710 * scaleX, 50 * scale, 16 * scale, textColor, "center"
    );
    if (activePremium) {
        drawFittedText(
            context,
            PREMIUM_BADGES[user.premiumBadge],
            384 * scaleX,
            125 * scaleY,
            710 * scaleX,
            28 * scale,
            14 * scale,
            textColor,
            "center"
        );
    }

    const currentTitle = user.currentTitle &&
        (!isPremiumTitle(user.currentTitle) || activePremium)
        ? user.currentTitle
        : "None";
    const values = [
        [balance.toLocaleString(), 280, 683, 455, 30],
        [currentTitle, 190, 768, 545, 30],
        [achievementCount.toString(), 365, 865, 370, 30],
        [`${stats.largestBalanceEver.toLocaleString()} TC`, 480, 966, 255, 24],
        [`${stats.largestLossEver.toLocaleString()} TC`, 330, 1055, 405, 26],
        [
            `${user.workBoostJobsRemaining > 0 ? "Yes" : "No"} | Longest Drive: ${stats.longestDrive.toLocaleString()} Yards`,
            275,
            1124,
            460,
            26
        ]
    ];

    for (const [text, x, y, maxWidth, fontSize] of values) {
        drawFittedText(
            context,
            text,
            x * scaleX,
            y * scaleY,
            maxWidth * scaleX,
            fontSize * scale,
            15 * scale,
            textColor
        );
    }

    return canvas.toBuffer("image/png");
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once("ready", () => {
    console.log(`🏀 ${client.user.tag} is online!`);
});

client.on("messageCreate", async (message) => {

    if (message.author.bot) return;

    
if (message.content === "!ping") {
message.reply("🏀 Pong!");
}

if (/^!premium(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/);
    if (args.length === 1) {
        const userId = message.author.id;
        getBalance(userId, message.channel);
        const user = loadBalances()[userId];
        const active = isPremiumActive(user);
        const expires = user.premium.expires
            ? new Date(user.premium.expires).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric"
            })
            : "Lifetime";
        const status = active ? "Active ✅" : "Inactive ❌";

        return message.reply(
            `💎 **Teo Premium Status**\n\n` +
            `Status: ${status}\n` +
            `Badge: ${active ? PREMIUM_BADGES[user.premiumBadge] : "None"}\n` +
            `Tier: ${user.premium.tier || "Premium"}\n` +
            `Discord ID: ${userId}\n` +
            `Renewal Date: ${active ? expires : "—"}\n\n` +
            `Use !premiumperks to see benefits.\n` +
            (active
                ? "Use !premiumcolor, !premiumcard, and !premiumbadge to customize your profile."
                : `Subscribe at ${PREMIUM_STORE_URL}; then contact an admin with your Discord ID.`)
        );
    }

    const action = args[1].toLowerCase();
    if (!["add", "remove"].includes(action)) {
        return message.reply(
            "Usage: !premium | !premium add @user [days] | !premium remove @user"
        );
    }
    if (!DEVELOPER_USER_ID) {
        console.error("Premium management is disabled: DEVELOPER_USER_ID is not configured.");
        return message.reply("❌ Premium management is not configured.");
    }
    if (message.author.id !== DEVELOPER_USER_ID) {
        return message.reply("❌ Only the bot owner can manage Premium.");
    }

    const target = message.mentions.users.first();
    const expectedArgCount = action === "add" ? [3, 4] : [3];
    if (
        !target ||
        message.mentions.users.size !== 1 ||
        !expectedArgCount.includes(args.length)
    ) {
        return message.reply(
            "Usage: !premium add @user [days] | !premium remove @user"
        );
    }

    const days = action === "add" && args.length === 4 ? Number(args[3]) : 30;
    if (
        action === "add" &&
        (!Number.isSafeInteger(days) || days < 1 || days > 3650)
    ) {
        return message.reply("Premium duration must be a whole number from 1 to 3650 days.");
    }

    getBalance(target.id, message.channel);
    const balances = loadBalances();
    const user = balances[target.id];
    if (action === "add") {
        const now = Date.now();
        const currentExpiry = isPremiumActive(user, now) && user.premium.expires
            ? Date.parse(user.premium.expires)
            : now;
        user.premium = {
            active: true,
            tier: "Premium",
            expires: new Date(currentExpiry + days * 24 * 60 * 60 * 1000).toISOString()
        };
        saveBalances(balances);
        return message.reply(
            `✅ Premium activated for **${target.username}** for ${days} days.\n` +
            `Renewal date: ${new Date(user.premium.expires).toLocaleDateString("en-US")}`
        );
    }

    user.premium.active = false;
    if (user.currentTitle && isPremiumTitle(user.currentTitle)) {
        user.currentTitle = null;
    }
    saveBalances(balances);
    return message.reply(`❌ Premium removed for **${target.username}**.`);
}

if (message.content.trim().toLowerCase() === "!premiumshop") {
    const premiumTitles = Object.entries(titleShop)
        .filter(([, title]) => title.premium)
        .map(([key, title]) =>
            `${title.name} — ${title.price === 0 ? "Free with membership" : `${title.price.toLocaleString()} TC`} (\`!buy ${key}\`)`
        )
        .join("\n");
    const cards = Object.entries(PREMIUM_PROFILE_CARDS)
        .map(([key, card]) => `${card.name} (\`!premiumcard ${key}\`)`)
        .join("\n");

    return message.reply(
        `💎 **Teo Premium Shop**\n\n` +
        `Membership: $2.99/month — ${PREMIUM_STORE_URL}\n` +
        `Premium-only titles:\n${premiumTitles}\n\n` +
        `Profile colors: Green, Blue, Purple, Gold, Black (\`!premiumcolor <color>\`)\n` +
        `Premium profile cards (free with membership):\n${cards}\n` +
        `Choose a badge with \`!premiumbadge <member|supporter|investor|og>\`.`
    );
}

if (message.content.trim().toLowerCase() === "!premiumperks") {
    return message.reply(
        `💎 **Teo Premium Perks**\n\n` +
        `⭐ Premium profile badge\n` +
        `🏷️ Exclusive titles and premium jobs\n` +
        `🎨 Free profile colors and five exclusive profile cards\n` +
        `🎁 1,000 TC daily reward (instead of 500 TC)\n` +
        `🛍️ Subscribe for $2.99/month: ${PREMIUM_STORE_URL}`
    );
}

if (/^!premiumbadge(?:\s|$)/i.test(message.content)) {
    const requestedBadge = message.content
        .slice("!premiumbadge".length)
        .trim()
        .toLowerCase();
    const userId = message.author.id;
    getBalance(userId, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    if (!isPremiumActive(user)) {
        return message.reply("❌ This command requires active Teo Premium.");
    }
    if (!Object.prototype.hasOwnProperty.call(PREMIUM_BADGES, requestedBadge)) {
        return message.reply("Usage: !premiumbadge <member|supporter|investor|og>");
    }
    user.premiumBadge = requestedBadge;
    saveBalances(balances);
    return message.reply(`✅ Your profile badge is now **${PREMIUM_BADGES[requestedBadge]}**.`);
}

if (/^!premiumcolor(?:\s|$)/i.test(message.content)) {
    const requestedColor = message.content
        .slice("!premiumcolor".length)
        .trim()
        .toLowerCase();
    const userId = message.author.id;
    getBalance(userId, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    if (!isPremiumActive(user)) {
        return message.reply("❌ This command requires active Teo Premium.");
    }
    if (requestedColor === "off") {
        user.premiumProfileColor = null;
        saveBalances(balances);
        return message.reply("✅ Premium profile color disabled.");
    }
    if (!Object.prototype.hasOwnProperty.call(PREMIUM_PROFILE_COLORS, requestedColor)) {
        return message.reply("Usage: !premiumcolor <green|blue|purple|gold|black|off>");
    }
    user.premiumProfileColor = requestedColor;
    user.premiumProfileCard = null;
    saveBalances(balances);
    return message.reply(`✅ Your Premium profile color is now **${requestedColor}**.`);
}

if (/^!premiumcard(?:\s|$)/i.test(message.content)) {
    const requestedCard = message.content
        .slice("!premiumcard".length)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    const userId = message.author.id;
    getBalance(userId, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    if (!isPremiumActive(user)) {
        return message.reply("❌ This command requires active Teo Premium.");
    }
    if (requestedCard === "off") {
        user.premiumProfileCard = null;
        saveBalances(balances);
        return message.reply("✅ Premium profile card disabled.");
    }
    const card = PREMIUM_PROFILE_CARDS[requestedCard];
    if (!card) {
        return message.reply("Usage: !premiumcard <chips|fast|hiroller|galaxy|lostmind|off>");
    }
    const cardPath = path.join(PROFILE_ASSETS_DIR, "premium-cards", card.file);
    if (!fs.existsSync(cardPath)) {
        console.error(`Missing Premium profile card image: ${cardPath}`);
        return message.reply("❌ This Premium profile card is temporarily unavailable.");
    }
    user.premiumProfileCard = requestedCard;
    user.premiumProfileColor = null;
    saveBalances(balances);
    return message.reply(`✅ Your Premium profile card is now **${card.name}**.`);
}

if (/^!gta6event(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/);
    const event = loadGta6Event();
    const now = Date.now();

    if (args.length === 1) {
        if (!isGta6EventActive(event, now)) {
            return message.reply(
                "🌴 The GTA VI Crime Wave event is not active. The bot owner can start it with `!gta6event start`."
            );
        }
        const endsAt = event.startedAt + GTA6_EVENT_DURATION_MS;
        const endTimestamp = Math.floor(endsAt / 1000);
        return message.reply(
            `🌴 **GTA VI Crime Wave is active!**\n` +
            `Event ends <t:${endTimestamp}:F> (<t:${endTimestamp}:R>).`
        );
    }

    if (args.length !== 2 || args[1].toLowerCase() !== "start") {
        return message.reply("Usage: !gta6event [start]");
    }
    if (!DEVELOPER_USER_ID) {
        console.error("GTA VI event start is disabled: DEVELOPER_USER_ID is not configured.");
        return message.reply("❌ GTA VI event management is not configured.");
    }
    if (message.author.id !== DEVELOPER_USER_ID) {
        return message.reply("❌ Only the bot owner can start the GTA VI event.");
    }
    if (!message.guild) {
        return message.reply("Start the event in a server channel so the announcement can be posted.");
    }
    if (isGta6EventActive(event, now)) {
        const endTimestamp = Math.floor(
            (event.startedAt + GTA6_EVENT_DURATION_MS) / 1000
        );
        return message.reply(
            `The GTA VI event is already active and ends <t:${endTimestamp}:R>.`
        );
    }

    saveGta6Event({ startedAt: now });
    return message.reply(GTA6_EVENT_ANNOUNCEMENT);
}
 
if (message.content.trim().toLowerCase() === "!help") {
    const helpText = `
📖 Teo Bot Commands

📊 **Profile & Stats**
!profile - View your profile card, Global XP, and skill levels
Each next level requires 100 × your current level in XP; levels continue past 50.
!balance - View your Teo Coin balance
!inventory - View coins, titles, boosts, fish, and collectibles
!achievements - View achievements and how to unlock them
!leaderboard - View the richest users
!payouts - View game payouts
!premium - Check Premium status and renewal date
!premiumperks - View Premium benefits
!premiumshop - View Premium titles and profile cosmetics
!premiumbadge <member|supporter|investor|og> - Choose a Premium badge
!premiumcolor <green|blue|purple|gold|black|off> - Choose a Premium profile color
!premiumcard <chips|fast|hiroller|galaxy|lostmind|off> - Choose a Premium profile card
!gta6event [start] - View/start the 7-day event (owner only to start)

🛒 **Slug Co. Store**
!shop - View the main store
!buy <item> [amount] - Purchase item(s) with Teo Coins
!boostshop - View boosts
!buyboost <item> [amount] - Purchase boost(s)
!title <title> - Equip an unlocked title
!profilebackground <color> - Equip an owned profile card background
!orders - View pending orders

💰 **Economy**
!daily - Claim your daily reward
!work - Work for Teo Coins
!beg - Ask for Teo Coins (6-hour cooldown)
!crime - Commit a crime for a chance at coins
!rob @user - Attempt a robbery (1-day cooldown; 3 days per target)
!give @user <amount> - Send Teo Coins

🎣 **Fishing**
!fish - Fish (15% chance of junk; 1-minute cooldown, 30 seconds with a Fishing Boat)
!fishdex - View your permanent fish collection
!sellfish <fish|all> [amount] - Sell caught fish
!sellcollectible <name|all> [amount] - Sell collectibles
!fishingrod [rod] - View or equip an owned rod

⛳ **Golf**
!golf - Play a golf round (1-hour cooldown)

🎰 **Casino**
!coinflip <bet> <heads/tails>
!slots <bet>
!holdem <bet> - Play Texas Hold 'Em
!blackjack <bet> - Start a Blackjack hand
!hit / !stand / !doubledown - Play your active Blackjack hand
!craps <bet>
!roulette <bet> <red/black/odd/even/number>
!roulette number <0-36> <amount>
!lastspin <red/black/odd/even/high/low> - Free daily spin under 1,000 TC
!lastspin number <0-36> - Choose a number for your free daily spin

🏀 **NBA**
!games - View today's games
!standings - View conference standings
!teams - List NBA teams
!divisions - View NBA divisions
!champions - View NBA championship history
!randomteam - Get a random NBA team

🎉 **Other**
!roll - Roll a die
!8ball <question> - Ask the magic 8-ball
!joke - Get a random joke
!ping - Check whether the bot is responsive
!about - View bot information
!help - Show this command list

    `.trim();
    const maxPageLength = 1750;
    const lines = helpText.split("\n");
    const pages = [];
    let page = "";

    for (const line of lines) {
        const nextLine = `${line}\n`;
        if (page && page.length + nextLine.length > maxPageLength) {
            pages.push(page.trimEnd());
            page = "";
        }
        page += nextLine;
    }
    if (page) {
        pages.push(page.trimEnd());
    }

    for (let index = 0; index < pages.length; index++) {
        const content = index === 0
            ? pages[index]
            : `📖 Teo Bot Commands (continued)\n\n${pages[index]}`;
        if (index === 0) {
            await message.reply(content);
        } else {
            await message.channel.send(content);
        }
    }
    return;
}

if (message.content === "!games") {
    message.reply(`
🏀 Today's NBA Games

Bulls vs Bucks
Lakers vs Warriors
Celtics vs Heat
    `);
}

if (message.content === "!standings") {
    message.reply(`
🏀 Eastern Conference

1. Celtics
2. Bucks
3. Cavaliers
4. Knicks
5. Heat

🏀 Western Conference

1. Thunder
2. Nuggets
3. Timberwolves
4. Mavericks
5. Lakers
    `);
}

if (message.content === "!about") {
    message.reply(`
🏀 Hoop Stat

Created by Goldybonez

Version 1.0
NBA Statistics and Scores Bot
    `);
}

if (message.content === "!teams") {
    message.reply(`
🏀 NBA Teams

Eastern Conference

ATL - Atlanta Hawks
BOS - Boston Celtics
BKN - Brooklyn Nets
CHA - Charlotte Hornets
CHI - Chicago Bulls
CLE - Cleveland Cavaliers
DET - Detroit Pistons
IND - Indiana Pacers
MIA - Miami Heat
MIL - Milwaukee Bucks
NYK - New York Knicks
ORL - Orlando Magic
PHI - Philadelphia 76ers
TOR - Toronto Raptors
WAS - Washington Wizards

Western Conference

DAL - Dallas Mavericks
DEN - Denver Nuggets
GSW - Golden State Warriors
HOU - Houston Rockets
LAC - Los Angeles Clippers
LAL - Los Angeles Lakers
MEM - Memphis Grizzlies
MIN - Minnesota Timberwolves
NOP - New Orleans Pelicans
OKC - Oklahoma City Thunder
PHX - Phoenix Suns
POR - Portland Trail Blazers
SAC - Sacramento Kings
SAS - San Antonio Spurs
UTA - Utah Jazz
    `);
}

if (message.content === "!divisions") {
    message.reply(`
🏀 NBA Divisions

🔵 EASTERN CONFERENCE

Atlantic Division
• BOS - Boston Celtics
• BKN - Brooklyn Nets
• NYK - New York Knicks
• PHI - Philadelphia 76ers
• TOR - Toronto Raptors

Central Division
• CHI - Chicago Bulls
• CLE - Cleveland Cavaliers
• DET - Detroit Pistons
• IND - Indiana Pacers
• MIL - Milwaukee Bucks

Southeast Division
• ATL - Atlanta Hawks
• CHA - Charlotte Hornets
• MIA - Miami Heat
• ORL - Orlando Magic
• WAS - Washington Wizards

🔴 WESTERN CONFERENCE

Northwest Division
• DEN - Denver Nuggets
• MIN - Minnesota Timberwolves
• OKC - Oklahoma City Thunder
• POR - Portland Trail Blazers
• UTA - Utah Jazz

Pacific Division
• GSW - Golden State Warriors
• LAC - Los Angeles Clippers
• LAL - Los Angeles Lakers
• PHX - Phoenix Suns
• SAC - Sacramento Kings

Southwest Division
• DAL - Dallas Mavericks
• HOU - Houston Rockets
• MEM - Memphis Grizzlies
• NOP - New Orleans Pelicans
• SAS - San Antonio Spurs
    `);
}

if (message.content === "!champions") {
    message.reply(`
🏆 Recent NBA Champions

2026 - New York Knicks
2025 - Oklahoma City Thunder
2024 - Boston Celtics
2023 - Denver Nuggets
2022 - Golden State Warriors
2021 - Milwaukee Bucks
2020 - Los Angeles Lakers
2019 - Toronto Raptors
2018 - Golden State Warriors
2017 - Golden State Warriors
2016 - Cleveland Cavaliers
2015 - Golden State Warriors
    `);
}

if (message.content === "!joke") {

    const response = await axios.get(
        "https://official-joke-api.appspot.com/random_joke"
    );

    message.reply(`
😂 ${response.data.setup}

${response.data.punchline}
    `);
}

if (message.content.startsWith("!player ")) {

    const playerName = message.content.replace("!player ", "").trim();

    try {

        const response = await axios.get(
            `https://api.balldontlie.io/v1/players?search=${encodeURIComponent(playerName)}`,
            {
                headers: {
                    Authorization: API_KEY
                }
            }
        );

        const players = response.data.data;

        if (!players || players.length === 0) {
            return message.reply(`❌ No player found for "${playerName}"`);
        }

        const player = players[0];

        message.reply(`
🏀 ${player.first_name} ${player.last_name}

🏟️ Team: ${player.team.full_name}
📍 City: ${player.team.city}
🏀 Position: ${player.position || "N/A"}
🌎 Conference: ${player.team.conference}
📊 Division: ${player.team.division}
🆔 Player ID: ${player.id}
        `);

    } catch (error) {

        console.error(error.response?.data || error);

        message.reply("❌ Error retrieving player information.");

    }
}

if (message.content === "!randomplayer") {

    try {

        const randomPage = Math.floor(Math.random() * 50) + 1;

        const response = await axios.get(
            `https://api.balldontlie.io/v1/players?page=${randomPage}`,
            {
                headers: {
                    Authorization: API_KEY
                }
            }
        );

        const players = response.data.data;

        const player =
            players[Math.floor(Math.random() * players.length)];

        message.reply(`
🏀 Random NBA Player

Name: ${player.first_name} ${player.last_name}
Position: ${player.position || "N/A"}
Team: ${player.team.full_name}
Conference: ${player.team.conference}
Division: ${player.team.division}
        `);

    } catch (error) {

        console.error(error);

        message.reply(
            "❌ Could not retrieve a random player."
        );
    }
}

if (message.content === "!randomteam") {

    const teams = [
        "Atlanta Hawks",
        "Boston Celtics",
        "Brooklyn Nets",
        "Charlotte Hornets",
        "Chicago Bulls",
        "Cleveland Cavaliers",
        "Dallas Mavericks",
        "Denver Nuggets",
        "Detroit Pistons",
        "Golden State Warriors",
        "Houston Rockets",
        "Indiana Pacers",
        "Los Angeles Clippers",
        "Los Angeles Lakers",
        "Memphis Grizzlies",
        "Miami Heat",
        "Milwaukee Bucks",
        "Minnesota Timberwolves",
        "New Orleans Pelicans",
        "New York Knicks",
        "Oklahoma City Thunder",
        "Orlando Magic",
        "Philadelphia 76ers",
        "Phoenix Suns",
        "Portland Trail Blazers",
        "Sacramento Kings",
        "San Antonio Spurs",
        "Toronto Raptors",
        "Utah Jazz",
        "Washington Wizards"
    ];

    const randomTeam =
        teams[Math.floor(Math.random() * teams.length)];

    message.reply(`
🏀 Random NBA Team

${randomTeam}
    `);
}

if (message.content.startsWith("!stats ")) {

    const playerName = message.content.replace("!stats ", "").trim();

    try {

        // Find the player first
        const playerResponse = await axios.get(
            `https://api.balldontlie.io/v1/players?search=${encodeURIComponent(playerName)}`,
            {
                headers: {
                    Authorization: API_KEY
                }
            }
        );

        const players = playerResponse.data.data;

        if (!players || players.length === 0) {
            return message.reply(`❌ No player found for "${playerName}"`);
        }

        const player = players[0];

        // Get season averages
        const statsResponse = await axios.get(
            `https://api.balldontlie.io/v1/season_averages?player_ids[]=${player.id}`,
            {
                headers: {
                    Authorization: API_KEY
                }
            }
        );

        const stats = statsResponse.data.data[0];

        if (!stats) {
            return message.reply(`
🏀 ${player.first_name} ${player.last_name}

No season averages available.
            `);
        }

        message.reply(`
🏀 ${player.first_name} ${player.last_name}

📊 Points Per Game: ${stats.pts}
🏀 Rebounds Per Game: ${stats.reb}
🎯 Assists Per Game: ${stats.ast}

✅ FG%: ${(stats.fg_pct * 100).toFixed(1)}%
🎯 3P%: ${(stats.fg3_pct * 100).toFixed(1)}%

📈 FGA: ${stats.fga}
📈 FGM: ${stats.fgm}

⏱️ MPG: ${stats.min}
🎮 Games Played: ${stats.games_played}
        `);

    } catch (error) {

        console.error(error.response?.data || error);

        message.reply("❌ Error retrieving stats.");

    }
}

if (message.content.startsWith("!coinflip")) {

    const args = message.content.split(" ");
    const bet = parseInt(args[1]);

    if (!bet || bet <= 0) {
        return message.reply(
            "Usage: !coinflip <amount>"
        );
    }

    const userId = message.author.id;
    let balance = getBalance(userId, message.channel);

    if (bet > balance) {
        return message.reply(
            `❌ You only have ${balance} Teo Coins.`
        );
    }

    const allIn = await showAllInWarning(message, bet, balance);
    const win = Math.random() < 0.5;

    if (win) {
        balance += bet;
        setBalance(userId, balance, message.channel);
        const unlocked = recordGamble(userId, true);

        return message.reply(
            addAchievementNotice(
                `🪙 Heads!\n✅ You won ${bet} Teo Coins!\n💰 Balance: ${balance}`,
                unlocked
            )
        );
    } else {
        balance -= bet;
        setBalance(userId, balance, message.channel);
        const unlocked = recordGamble(userId, false, { lossAmount: bet });
        const allInLoss = getAllInLossNotice(message, allIn, balance);

        return message.reply(
            addAchievementNotice(
                `🪙 Tails!\n❌ You lost ${bet} Teo Coins!\n💰 Balance: ${balance}${allInLoss.text}`,
                [...unlocked, ...allInLoss.unlocked]
            )
        );
    }
}
 
if (message.content === "!roll") {

    const roll = Math.floor(Math.random() * 6) + 1;

    message.reply(`
🎲 Hoop Stat Dice Roll

You rolled a **${roll}**
    `);
}

if (message.content.startsWith("!8ball")) {

    const responses = [
        "🟢 It is certain.",
        "🟢 Without a doubt.",
        "🟢 Yes definitely.",
        "🟢 You may rely on it.",
        "🟢 As I see it, yes.",
        "🟡 Reply hazy, try again.",
        "🟡 Ask again later.",
        "🟡 Better not tell you now.",
        "🟡 Cannot predict now.",
        "🟡 Concentrate and ask again.",
        "🔴 Don't count on it.",
        "🔴 My reply fuh no.",
        "🔴 Very doubtful.",
        "🔴 Outlook not so good.",
        "🔴 Signs point to no."
    ];

    const answer = responses[
        Math.floor(Math.random() * responses.length)
    ];

    message.reply(`
🔮 Hoop Stat Magic 8 Ball

${answer}
    `);
}

if (message.content.startsWith("!roulette")) {

    const args = message.content.split(" ");

    if (args.length < 3) {
        return message.reply(
            "🎰 Usage:\n" +
            "`!roulette red <amount>`\n" +
            "`!roulette black <amount>`\n" +
            "`!roulette odd <amount>`\n" +
            "`!roulette even <amount>`\n" +
            "`!roulette high <amount>`\n" +
            "`!roulette low <amount>`\n" +
            "`!roulette number <0-36> <amount>`"
        );
    }

    const choice = args[1].toLowerCase();

    let bet;
    let selectedNumber = null;

    if (choice === "number") {

        if (args.length < 4) {
            return message.reply(
                "Usage: !roulette number <0-36> <amount>"
            );
        }

        selectedNumber = parseInt(args[2]);
        bet = parseInt(args[3]);

        if (
            isNaN(selectedNumber) ||
            selectedNumber < 0 ||
            selectedNumber > 36
        ) {
            return message.reply(
                "Choose a number between 0 and 36."
            );
        }

    } else {

        bet = parseInt(args[2]);

        if (
            !["red", "black", "odd", "even", "high", "low"]
                .includes(choice)
        ) {
            return message.reply(
                "Valid bets: red, black, odd, even, high, low, number."
            );
        }
    }

    if (!bet || bet <= 0) {
        return message.reply(
            "Enter a valid wager amount."
        );
    }

    const userId = message.author.id;
    let balance = getBalance(userId, message.channel);

    if (bet > balance) {
        return message.reply(
            `❌ You only have ${balance} Teo Coins.`
        );
    }

    const allIn = await showAllInWarning(message, bet, balance);
    const winningNumber =
        Math.floor(Math.random() * 37);

    const winningColor =
        winningNumber === 0
            ? "green"
            : winningNumber % 2 === 0
                ? "black"
                : "red";

    let win = false;
    let payout = bet;

    if (choice === "number") {
        win = selectedNumber === winningNumber;
        payout = bet * 35;
    }
    else if (choice === winningColor) {
        win = true;
    }
    else if (choice === "odd") {
        win =
            winningNumber !== 0 &&
            winningNumber % 2 === 1;
    }
    else if (choice === "even") {
        win =
            winningNumber !== 0 &&
            winningNumber % 2 === 0;
    }
    else if (choice === "low") {
        win =
            winningNumber >= 1 &&
            winningNumber <= 18;
    }
    else if (choice === "high") {
        win =
            winningNumber >= 19 &&
            winningNumber <= 36;
    }

    let result;
    if (win) {
        balance += payout;
        result = `✅ You won **${payout}** Teo Coins!`;
    } else {
        balance -= bet;
        result = `❌ You lost **${bet}** Teo Coins.`;
    }

    setBalance(userId, balance, message.channel);
    const unlocked = recordGamble(userId, win, { lossAmount: win ? 0 : bet });
    const allInLoss = getAllInLossNotice(message, allIn && !win, balance);
    const finalMessage = addAchievementNotice(
        `🎰 Roulette landed on **${winningNumber} (${winningColor.toUpperCase()})**!\n${result}\n💰 New Balance: ${balance}${allInLoss.text}`,
        [...unlocked, ...allInLoss.unlocked]
    );

    const spinMessage = await message.reply("🎰 The roulette wheel is spinning...\n🔴 ⚫ 🟢 ⚫ 🔴");
    const spinFrames = [
        "🎰 The roulette wheel is spinning...\n⚫ 🟢 🔴 🟢 ⚫",
        "🎰 The roulette wheel is spinning...\n🟢 ⚫ 🔴 ⚫ 🟢",
        "🎰 The roulette wheel is spinning...\n🔴 🟢 ⚫ 🟢 🔴"
    ];

    for (const frame of spinFrames) {
        await new Promise(resolve => setTimeout(resolve, 700));
        await spinMessage.edit(frame);
    }

    return spinMessage.edit(finalMessage);
}

if (message.content.startsWith("!craps")) {
    const args = message.content.trim().split(/\s+/);
    const bet = parseInt(args[1], 10);
    const userId = message.author.id;

    if (!bet || bet <= 0) {
        return message.reply("Usage: !craps <bet>");
    }

    const balance = getBalance(userId, message.channel);

    if (bet > balance) {
        return message.reply("❌ You don't have enough Teo Coins.");
    }

    const allIn = await showAllInWarning(message, bet, balance);
    const rollDice = () =>
        Math.floor(Math.random() * 6) + 1;

    const die1 = rollDice();
    const die2 = rollDice();
    const total = die1 + die2;

    // Instant Win
    if (total === 7 || total === 11) {
        setBalance(userId, balance + bet, message.channel);
        const unlocked = recordGamble(userId, true);

        return message.reply(
            addAchievementNotice(
                `🎲 ${die1} + ${die2} = ${total}\n\n🎉 Natural! You won ${bet} Teo Coins!`,
                unlocked
            )
        );
    }

    // Instant Loss
    if (total === 2 || total === 3 || total === 12) {
        setBalance(userId, balance - bet, message.channel);
        const unlocked = recordGamble(userId, false, { lossAmount: bet });
        const allInLoss = getAllInLossNotice(message, allIn, balance - bet);

        return message.reply(
            addAchievementNotice(
                `🎲 ${die1} + ${die2} = ${total}\n\n💀 Craps! You lost ${bet} Teo Coins.${allInLoss.text}`,
                [...unlocked, ...allInLoss.unlocked]
            )
        );
    }

    // Point Phase
    const point = total;

    let currentRoll;
    let d1;
    let d2;

    do {
        d1 = rollDice();
        d2 = rollDice();
        currentRoll = d1 + d2;

        if (currentRoll === point) {
            setBalance(userId, balance + bet, message.channel);
            const unlocked = recordGamble(userId, true);

            return message.reply(
                addAchievementNotice(
                    `🎲 ${die1} + ${die2} = ${point}\n` +
                    `📍 Point set to ${point}\n\n` +
                    `🎲 ${d1} + ${d2} = ${currentRoll}\n\n` +
                    `🎉 Point hit! You won ${bet} Teo Coins!`,
                    unlocked
                )
            );
        }

    } while (currentRoll !== 7);

    setBalance(userId, balance - bet, message.channel);
    const unlocked = recordGamble(userId, false, { lossAmount: bet });
    const allInLoss = getAllInLossNotice(message, allIn, balance - bet);

    return message.reply(
        addAchievementNotice(
            `🎲 ${die1} + ${die2} = ${point}\n` +
            `📍 Point set to ${point}\n\n` +
            `🎲 ${d1} + ${d2} = 7\n\n` +
            `💀 Seven out! You lost ${bet} Teo Coins.${allInLoss.text}`,
            [...unlocked, ...allInLoss.unlocked]
        )
    );
}


if (message.content === "!whoami") {

    const players = [
        {
            name: "LeBron James",
            team: "Lakers",
            position: "Forward",
            conference: "West"
        },
        {
            name: "Stephen Curry",
            team: "Warriors",
            position: "Guard",
            conference: "West"
        },
        {
            name: "Nikola Jokic",
            team: "Nuggets",
            position: "Center",
            conference: "West"
        },
        {
            name: "Jayson Tatum",
            team: "Celtics",
            position: "Forward",
            conference: "East"
        },
        {
            name: "Giannis Antetokounmpo",
            team: "Bucks",
            position: "Forward",
            conference: "East"
        }
    ];

    const player =
        players[Math.floor(Math.random() * players.length)];

    whoAmIGames[message.author.id] = player;

    message.reply(`
🏀 WHO AM I?

Team: ${player.team}
Position: ${player.position}
Conference: ${player.conference}

Guess with:
!guess [player name]
    `);
}

if (message.content.startsWith("!guess ")) {

    const guess = message.content
        .replace("!guess ", "")
        .trim()
        .toLowerCase();

    const game =
        whoAmIGames[message.author.id];

    if (!game) {
        return message.reply(
            "❌ Start a game first with !whoami"
        );
    }

    if (
        guess === game.name.toLowerCase()
    ) {

        delete whoAmIGames[message.author.id];

        return message.reply(`
✅ CORRECT!

The answer was:
🏀 ${game.name}
        `);
    }

    message.reply(`
❌ Incorrect!

Try again.
        `);
}

if (message.content === "!balance") {
    const balance = getBalance(message.author.id, message.channel);

    return message.reply(
        `🪙 You have ${balance} Teo Coins!`
    );
}

if (message.content === "!inventory") {
    const userId = message.author.id;
    const balance = getBalance(userId, message.channel);
    const user = loadBalances()[userId];
    const titles = user.titles.length > 0 ? user.titles.join(", ") : "None";
    const boosts = [];
    if (user.workBoostJobsRemaining > 0) {
        boosts.push(`☕ Energy Drink (${user.workBoostJobsRemaining} jobs remaining)`);
    }
    if (user.fakeMustaches > 0) {
        boosts.push(`🕶️ Fake Mustache ×${user.fakeMustaches}`);
    }
    if (user.crimePasses > 0) {
        boosts.push(`🚓 Crime Pass ×${user.crimePasses}`);
    }
    if (user.informantCrimesRemaining > 0) {
        boosts.push(`📡 Inside Informant (${user.informantCrimesRemaining} crimes remaining)`);
    }
    if (user.luckyBaits > 0) {
        boosts.push(`🎣 Lucky Bait ×${user.luckyBaits} (guarantees Rare or better)`);
    }
    if (user.padlocks > 0) {
        boosts.push(`🔒 Padlock ×${user.padlocks}`);
    }
    const profileCards = user.ownedProfileBackgrounds.map(background => {
        if (background === "default") {
            return "Default";
        }

        const catalogItem = Object.values(shop).find(
            item => item.profileBackground === background
        );
        return catalogItem?.name || background;
    });
    const fish = Object.entries(user.fishInventory)
        .filter(([, count]) => count > 0)
        .map(([fishId, count]) => {
            const caughtFish = FISH_BY_ID[fishId];
            const duplicateName = FISH_CATALOG.some(
                fish => fish.id !== caughtFish.id && fish.name === caughtFish.name
            );
            const rarity = duplicateName ? ` (${caughtFish.rarity})` : "";
            return `${caughtFish.emoji} ${caughtFish.name}${rarity} ×${count}`;
        });
    const fishCount = Object.values(user.fishInventory)
        .reduce((total, count) => total + count, 0);
    const collectibleCounts = user.collectibles.reduce((counts, item) => {
        const name = getCollectibleName(item);
        if (name) {
            counts[name] = (counts[name] || 0) + 1;
        }
        return counts;
    }, {});
    const collectibles = Object.entries(collectibleCounts)
        .map(([name, count]) => `${name} ×${count}`)
        .join(", ") || "None yet";
    const ownedRods = user.ownedFishingRods
        .map(rodId => FISHING_RODS[rodId].name)
        .join(", ");

    return message.reply(
        `🎒 **${message.author.username}'s Inventory**\n\n` +
        `🪙 Teo Coins: **${balance.toLocaleString()} TC**\n` +
        `🎣 Fishing Rod: ${FISHING_RODS[user.fishingRod].name}\n` +
        `🎣 Owned Rods: ${ownedRods}\n` +
        `🚤 Fishing Boat: ${user.fishingBoat ? "Owned (+10% fish sale proceeds, 30-second cooldown)" : "Not owned"}\n` +
        `🐟 Fish (${fishCount}): ${fish.join(", ") || "None"}\n` +
        `📘 Fishdex: ${user.fishCollection.length}/${FISH_CATALOG.length} found\n` +
        `🏷️ Titles (${user.titles.length}): ${titles}\n` +
        `🏷️ Equipped Title: ${user.currentTitle &&
            (!isPremiumTitle(user.currentTitle) || isPremiumActive(user))
            ? user.currentTitle
            : "None"}\n` +
        `💎 Premium: ${isPremiumActive(user) ? PREMIUM_BADGES[user.premiumBadge] : "Inactive"}\n` +
        `⚡ Active Boosts:\n${boosts.map(boost => `• ${boost}`).join("\n") || "None active"}\n` +
        `🎨 Profile Cards (${profileCards.length}): ${profileCards.join(", ")}\n` +
        `💎 Premium Profile: ${isPremiumActive(user)
            ? (user.premiumProfileCard
                ? PREMIUM_PROFILE_CARDS[user.premiumProfileCard]?.name
                : user.premiumProfileColor || "Default")
            : "Inactive"}\n` +
        `💎 Collectibles: ${collectibles}`
    );
}

if (/^!fish(?:\s|$)/i.test(message.content)) {
    if (message.content.trim().toLowerCase() !== "!fish") {
        return message.reply("Usage: !fish");
    }

    const userId = message.author.id;
    getBalance(userId, message.channel);
    const user = loadBalances()[userId];
    const cooldown = user.fishingBoat ? 30 * 1000 : 60 * 1000;
    const lastCatch = fishingCooldowns.get(userId);
    if (lastCatch && Date.now() - lastCatch < cooldown) {
        const remaining = cooldown - (Date.now() - lastCatch);
        const secondsLeft = Math.ceil(remaining / 1000);
        const timeLeft = secondsLeft < 60
            ? `${secondsLeft} second(s)`
            : `${Math.ceil(secondsLeft / 60)} minute(s)`;
        return message.reply(`⏳ You can fish again in ${timeLeft}.`);
    }

    const balances = loadBalances();
    const currentUser = balances[userId];
    const rod = FISHING_RODS[currentUser.fishingRod];
    if (!rod) {
        console.error(`Unknown fishing rod equipped for user ${userId}: ${currentUser.fishingRod}`);
        return message.reply("❌ Your fishing rod data is invalid. Please contact a bot developer.");
    }

    const luckyBaitActive = currentUser.luckyBaits > 0;
    if (luckyBaitActive) {
        currentUser.luckyBaits--;
    }
    const junkCatch = !luckyBaitActive && Math.random() < 0.15
        ? JUNK_ITEMS[Math.floor(Math.random() * JUNK_ITEMS.length)]
        : null;
    const catches = [];
    const newlyDiscovered = [];
    let collectibleDrop = null;
    if (!junkCatch) {
        catches.push(catchFish(rod, luckyBaitActive ? "Rare" : null));
        if (Math.random() < rod.eventCatchChance / 100) {
            catches.push(catchFish(rod));
        }

        for (const fish of catches) {
            currentUser.fishCaught++;
            currentUser.fishInventory[fish.id] = (currentUser.fishInventory[fish.id] || 0) + 1;
            if (!currentUser.fishCollection.includes(fish.id)) {
                currentUser.fishCollection.push(fish.id);
                newlyDiscovered.push(fish);
            }
        }

        if (Math.random() < rod.collectibleDropChance / 100) {
            collectibleDrop =
                FISH_COLLECTIBLES[Math.floor(Math.random() * FISH_COLLECTIBLES.length)];
            currentUser.collectibles.push(collectibleDrop);
        }
    }

    const unlocked = [];
    const fishingAchievementChecks = [
        [currentUser.fishCaught >= 1, "🎣 First Catch"],
        [currentUser.fishCaught >= 100, "🐠 Fisherman"],
        [currentUser.fishCaught >= 500, "🦈 Deep Sea Diver"],
        [
            catches.some(fish => fish.rarity === "Legendary" || fish.rarity === "Mythic"),
            "👑 Master Angler"
        ]
    ];
    for (const [condition, achievement] of fishingAchievementChecks) {
        if (condition && unlockAchievement(userId, achievement)) {
            unlocked.push(achievement);
        }
    }

    const fishingXp = catches.reduce(
        (total, fish) => total + FISHING_XP_BY_RARITY[fish.rarity],
        0
    );
    awardExperience(userId, {
        global: GLOBAL_XP_REWARDS.fish,
        fishing: fishingXp
    });
    saveBalances(balances);
    fishingCooldowns.set(userId, Date.now());

    const rarityBadges = {
        Common: "🟢",
        Uncommon: "🔵",
        Rare: "🟣",
        Epic: "🟡",
        Legendary: "🔴",
        Mythic: "🌟"
    };
    const fisherName = message.member?.displayName || message.author.username;
    let response;
    if (junkCatch) {
        response =
            `🎣 **${fisherName}** went fishing...\n\n` +
            `${junkCatch.emoji} You caught ${junkCatch.article} ${junkCatch.name}.\n` +
            junkCatch.joke;
    } else {
        const firstFish = catches[0];
        response =
            `🎣 **${fisherName}** caught a **${rarityBadges[firstFish.rarity]} ${firstFish.rarity.toUpperCase()} ` +
            `${firstFish.emoji} ${firstFish.name}**!`;

        if (luckyBaitActive) {
            response += "\n🎣 Lucky Bait guaranteed a Rare-or-better catch.";
        }
        if (newlyDiscovered.length > 0) {
            response += `\n⭐ Added to Collection (${currentUser.fishCollection.length}/${FISH_CATALOG.length}).`;
        }
        if (catches.length > 1) {
            const eventFish = catches[1];
            response +=
                `\n🎉 Event catch! Bonus catch: **${rarityBadges[eventFish.rarity]} ${eventFish.rarity.toUpperCase()} ` +
                `${eventFish.emoji} ${eventFish.name}**!`;
            if (!newlyDiscovered.includes(eventFish)) {
                response += "\n⭐ Added to your fish inventory.";
            }
        }
        if (collectibleDrop) {
            response += `\n🎁 Collection item drop: ${collectibleDrop}!`;
        }

        const saleRange = firstFish.sellMin === firstFish.sellMax
            ? `${firstFish.sellMin.toLocaleString()} TC`
            : `${firstFish.sellMin.toLocaleString()}–${firstFish.sellMax.toLocaleString()} TC`;
        response += `\n💰 Sell value: ${saleRange}`;
        if (currentUser.fishingBoat) {
            response += "\n🚤 Fishing Boat adds 10% when you sell fish with !sellfish.";
        }
    }

    return message.reply(addAchievementNotice(response, unlocked));
}

if (message.content.trim().toLowerCase() === "!fishdex") {
    const userId = message.author.id;
    getBalance(userId, message.channel);
    const user = loadBalances()[userId];
    const foundFish = new Set(user.fishCollection);
    const rarityGroups = [
        ["Common", BASE_COMMON_FISH_ODDS, "10–50 TC"],
        ["Uncommon", FISH_RARITY_ODDS.Uncommon, "50–150 TC"],
        ["Rare", FISH_RARITY_ODDS.Rare, "150–500 TC"],
        ["Epic", FISH_RARITY_ODDS.Epic, "500–2,000 TC"],
        ["Legendary", FISH_RARITY_ODDS.Legendary, "2,500 TC"],
        ["Mythic", SPECIAL_FISH_CHANCE, "5,000–10,000 TC"]
    ];
    const rarityBadges = {
        Common: "🟢",
        Uncommon: "🔵",
        Rare: "🟣",
        Epic: "🟡",
        Legendary: "🔴",
        Mythic: "🌟"
    };
    const fishLines = rarityGroups.map(([rarity, chance, saleValue]) => {
        const species = FISH_CATALOG
            .filter(fish => fish.rarity === rarity)
            .map(fish => foundFish.has(fish.id)
                ? `✅ ${fish.emoji} ${fish.name}`
                : "❓ Secret Fish");

        return `${rarityBadges[rarity]} **${rarity}** (${Number(chance).toFixed(2)}%) — Sell: ${saleValue}\n${species.join("\n")}`;
    });

    return message.reply(
        `🎣 **${message.author.username}'s Fishdex**\n` +
        `Fish Collection: **${foundFish.size}/${FISH_CATALOG.length} Found**\n` +
        `Base odds are for the Wooden Rod; upgraded rods improve non-common catches.\n` +
        (user.fishingBoat
            ? "🚤 Your Fishing Boat adds 10% to fish sale proceeds with !sellfish.\n\n"
            : "\n") +
        fishLines.join("\n\n")
    );
}

if (/^!sellfish(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/).slice(1);
    if (args.length === 0) {
        return message.reply("Usage: !sellfish <fish name|all> [amount]");
    }

    const userId = message.author.id;
    const balance = getBalance(userId, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    const sellAll = normalizeFishingName(args[0]) === "all";
    let fishToSell = [];

    if (sellAll) {
        if (args.length > 1) {
            return message.reply("Usage: !sellfish all");
        }
        fishToSell = Object.entries(user.fishInventory)
            .filter(([, count]) => count > 0)
            .map(([fishId, count]) => ({ fish: FISH_BY_ID[fishId], count }));
    } else {
        let amount = 1;
        if (args.length > 1 && /^\d+$/.test(args[args.length - 1])) {
            amount = Number(args.pop());
        }
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return message.reply("The amount must be a positive whole number.");
        }

        const query = normalizeFishingName(args.join(" "));
        const matchingFish = FISH_CATALOG.filter(
            candidate =>
                normalizeFishingName(candidate.id) === query ||
                normalizeFishingName(candidate.name) === query
        );
        if (matchingFish.length === 0) {
            return message.reply("❌ That fish isn't in the Fishdex. Use !fishdex to see discovered fish.");
        }
        const ownedMatches = matchingFish.filter(
            fish => (user.fishInventory[fish.id] || 0) >= amount
        );
        if (ownedMatches.length > 1) {
            const choices = matchingFish
                .map(fish => `\`!sellfish ${normalizeFishingName(fish.id)}\` (${fish.rarity})`)
                .join(" or ");
            return message.reply(`You have multiple ${matchingFish[0].name} variants. Sell by rarity: ${choices}.`);
        }
        const fish = ownedMatches[0] ||
            matchingFish.find(candidate => (user.fishInventory[candidate.id] || 0) > 0) ||
            matchingFish[0];
        if ((user.fishInventory[fish.id] || 0) < amount) {
            return message.reply(`❌ You don't have ${amount} ${fish.name} to sell.`);
        }
        fishToSell = [{ fish, count: amount }];
    }

    if (fishToSell.length === 0) {
        return message.reply("You don't have any fish to sell.");
    }

    let totalValue = 0;
    let totalFishSold = 0;
    const soldCounts = {};
    for (const { fish, count } of fishToSell) {
        if (!fish) {
            continue;
        }
        for (let index = 0; index < count; index++) {
            totalValue += getFishSaleValue(fish);
        }
        totalFishSold += count;
        soldCounts[fish.id] = count;
        user.fishInventory[fish.id] -= count;
        if (user.fishInventory[fish.id] === 0) {
            delete user.fishInventory[fish.id];
        }
    }

    if (totalFishSold === 0) {
        return message.reply("You don't have any fish to sell.");
    }

    const baseValue = totalValue;
    if (user.fishingBoat) {
        totalValue = Math.round(totalValue * 1.1);
    }
    const boatBonus = totalValue - baseValue;

    saveBalances(balances);
    setBalance(userId, balance + totalValue, message.channel);
    const breakdown = Object.entries(soldCounts)
        .map(([fishId, count]) => {
            const fish = FISH_BY_ID[fishId];
            const duplicateName = FISH_CATALOG.some(
                candidate => candidate.id !== fish.id && candidate.name === fish.name
            );
            const rarity = duplicateName ? ` (${fish.rarity})` : "";
            return `${fish.emoji} ${fish.name}${rarity} ×${count}`;
        })
        .join(", ");

    return message.reply(
        `✅ Sold ${totalFishSold} fish (${breakdown}) for **${totalValue.toLocaleString()} TC**.\n` +
        (user.fishingBoat
            ? `🚤 Fishing Boat bonus: +${boatBonus.toLocaleString()} TC.\n`
            : "") +
        `🪙 New balance: **${(balance + totalValue).toLocaleString()} TC**`
    );
}

if (/^!sellcollectible(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/).slice(1);
    if (args.length === 0) {
        return message.reply("Usage: !sellcollectible <collectible name|all> [amount]");
    }

    const userId = message.author.id;
    const balance = getBalance(userId, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    const sellAll = normalizeFishingName(args[0]) === "all";
    let amount = 1;
    let query = "";

    if (sellAll) {
        if (args.length > 1) {
            return message.reply("Usage: !sellcollectible all");
        }
    } else {
        if (args.length > 1 && /^\d+$/.test(args[args.length - 1])) {
            amount = Number(args.pop());
        }
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return message.reply("The amount must be a positive whole number.");
        }
        query = normalizeFishingName(args.join(" "));
        if (!Object.prototype.hasOwnProperty.call(COLLECTIBLE_SALE_VALUES, query)) {
            return message.reply("❌ That collectible isn't available for sale. Check !inventory for your collectibles.");
        }
    }

    const matchingItems = user.collectibles
        .map((item, index) => ({
            item,
            index,
            key: normalizeFishingName(getCollectibleName(item))
        }))
        .filter(({ key }) =>
            Object.prototype.hasOwnProperty.call(COLLECTIBLE_SALE_VALUES, key) &&
            (sellAll || key === query)
        );
    if (!sellAll && matchingItems.length < amount) {
        const name = COLLECTIBLE_NAMES.find(
            collectible => normalizeFishingName(collectible) === query
        );
        return message.reply(`❌ You don't have ${amount} ${name} to sell.`);
    }
    if (matchingItems.length === 0) {
        return message.reply("You don't have any saleable collectibles to sell.");
    }

    const itemsToSell = sellAll ? matchingItems : matchingItems.slice(0, amount);
    const indicesToRemove = new Set(itemsToSell.map(({ index }) => index));
    const soldCounts = {};
    let totalValue = 0;
    for (const { key } of itemsToSell) {
        totalValue += COLLECTIBLE_SALE_VALUES[key];
        soldCounts[key] = (soldCounts[key] || 0) + 1;
    }

    user.collectibles = user.collectibles.filter((_, index) => !indicesToRemove.has(index));
    saveBalances(balances);
    setBalance(userId, balance + totalValue, message.channel);

    const breakdown = Object.entries(soldCounts)
        .map(([key, count]) => {
            const name = COLLECTIBLE_NAMES.find(
                collectible => normalizeFishingName(collectible) === key
            );
            return `${name} ×${count}`;
        })
        .join(", ");
    return message.reply(
        `✅ Sold ${itemsToSell.length} collectibles (${breakdown}) for **${totalValue.toLocaleString()} TC**.\n` +
        `🪙 New balance: **${(balance + totalValue).toLocaleString()} TC**`
    );
}

if (/^!fishingrod(?:\s|$)/i.test(message.content)) {
    const userId = message.author.id;
    getBalance(userId, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    const requestedRod = message.content
        .slice("!fishingrod".length)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    if (!requestedRod) {
        const rod = FISHING_RODS[user.fishingRod];
        const ownedRods = user.ownedFishingRods
            .map(rodId => FISHING_RODS[rodId].name)
            .join(", ");
        return message.reply(
            `🎣 Equipped Rod: **${rod.name}**\n` +
            `🐟 Non-common fish weight bonus: **+${Math.round((rod.rareFishMultiplier - 1) * 100)}%**\n` +
            `🎁 Collectible drop chance: **${rod.collectibleDropChance}%**\n` +
            `🎉 Event catch chance: **${rod.eventCatchChance}%**\n` +
            `Owned rods: ${ownedRods}\n` +
            "Use `!fishingrod <wooden|carbon|diamond|alien>` to switch."
        );
    }

    const rodId = Object.keys(FISHING_RODS).find(
        candidate =>
            requestedRod === normalizeFishingName(candidate) ||
            requestedRod === `${normalizeFishingName(candidate)}rod`
    );
    if (!rodId) {
        return message.reply("Choose a rod: wooden, carbon, diamond, or alien.");
    }
    if (!user.ownedFishingRods.includes(rodId)) {
        return message.reply(
            `❌ You don't own the **${FISHING_RODS[rodId].name}**. Buy it with \`!buy ${rodId}rod\`.`
        );
    }

    user.fishingRod = rodId;
    saveBalances(balances);
    return message.reply(`✅ Equipped the **${FISHING_RODS[rodId].name}**.`);
}

if (/^!golf(?:\s|$)/i.test(message.content)) {
    if (message.content.trim().toLowerCase() !== "!golf") {
        return message.reply("Usage: !golf");
    }

    const userId = message.author.id;
    const lastRound = golfCooldowns.get(userId);
    if (lastRound && Date.now() - lastRound < GOLF_COOLDOWN_MS) {
        const minutesLeft = Math.ceil(
            (GOLF_COOLDOWN_MS - (Date.now() - lastRound)) / 60000
        );
        return message.reply(`⏳ You can play golf again in ${minutesLeft} minute(s).`);
    }

    const balance = getBalance(userId, message.channel);
    const eventRoll = Math.random() * 100;
    let outcome;

    if (eventRoll < 8) {
        outcome = {
            type: "treeTrouble",
            label: "😬 Triple Bogey",
            message: "🌲 Your ball smacked a tree and came right back at you.",
            minYards: 87,
            maxYards: 87,
            reward: -100
        };
    } else if (eventRoll < 11) {
        outcome = {
            type: "duck",
            message: "🦆 You accidentally hit a duck.\nThe duck stole your golf ball and flew away.",
            minYards: 203,
            maxYards: 203,
            reward: 0
        };
    } else if (eventRoll < 15) {
        const favorableWind = Math.random() < 0.5;
        outcome = favorableWind
            ? {
                type: "windGood",
                message: "🌪️ A strong gust carried your ball!",
                minYards: 200,
                maxYards: 300,
                bonusYards: 100,
                reward: 200
            }
            : {
                type: "windBad",
                message: "🌪️ The wind pushed your shot way off course.",
                minYards: 124,
                maxYards: 124,
                reward: -50
            };
    } else {
        const roll = ((eventRoll - 15) / 85) * 100;
        if (roll < 20) {
            const inWater = Math.random() < 0.5;
            outcome = inWater
                ? {
                    type: "water",
                    label: "🌊 Water Hazard",
                    minYards: 50,
                    maxYards: 199,
                    reward: -50
                }
                : {
                    type: "woods",
                    label: "🌲 Lost in the woods",
                    minYards: 50,
                    maxYards: 199,
                    reward: 0
                };
        } else if (roll < 65) {
            outcome = { type: "par", label: "⛳ Par", minYards: 200, maxYards: 300, reward: 100 };
        } else if (roll < 90) {
            outcome = { type: "birdie", label: "🐦 Birdie", minYards: 275, maxYards: 350, reward: 250 };
        } else if (roll < 98) {
            outcome = { type: "eagle", label: "🦅 Eagle", minYards: 325, maxYards: 400, reward: 500 };
        } else if (roll < 99.9) {
            outcome = { type: "holeInOne", label: "🎉 HOLE IN ONE!", minYards: 401, maxYards: 499, reward: 5000 };
        } else {
            outcome = { type: "legendary", label: "👽 Alien Intervention!", minYards: 500, maxYards: 500, reward: 10000 };
        }
    }

    const drive = Math.floor(Math.random() * (outcome.maxYards - outcome.minYards + 1)) +
        outcome.minYards + (outcome.bonusYards || 0);
    const appliedReward = outcome.reward < 0
        ? -Math.min(balance, Math.abs(outcome.reward))
        : outcome.reward;
    const newBalance = balance + appliedReward;
    if (appliedReward !== 0) {
        setBalance(userId, newBalance, message.channel);
    }

    const statsData = loadStats();
    const userStats = getStats(userId);
    userStats.golfPlayed++;
    const newLongestDrive = drive > userStats.longestDrive;
    if (newLongestDrive) {
        userStats.longestDrive = drive;
    }
    if (outcome.type === "birdie") {
        userStats.birdies++;
    } else if (outcome.type === "eagle") {
        userStats.eagles++;
    } else if (outcome.type === "holeInOne") {
        userStats.holeInOnes++;
    }
    statsData[userId] = userStats;
    saveStats(statsData);

    const unlocked = [];
    const golfAchievements = [
        [userStats.golfPlayed >= 1, "⛳ First Swing"],
        [userStats.birdies >= 10, "🐦 Birdie Hunter"],
        [userStats.eagles >= 10, "🦅 Eagle Eye"],
        [userStats.holeInOnes >= 1, "🎯 Ace"],
        [userStats.golfPlayed >= 100, "🏌️ Weekend Golfer"],
        [outcome.type === "legendary", "👑 Golf Legend"]
    ];
    for (const [condition, achievement] of golfAchievements) {
        if (condition && unlockAchievement(userId, achievement)) {
            unlocked.push(achievement);
        }
    }

    golfCooldowns.set(userId, Date.now());
    const golferName = message.member?.displayName || message.author.username;
    const rewardText = appliedReward > 0
        ? `+${appliedReward.toLocaleString()}`
        : appliedReward < 0
            ? `-${Math.abs(appliedReward).toLocaleString()}`
            : "0";
    let response =
        `⛳ **${golferName}** steps up to the tee...\n\n` +
        (outcome.type === "legendary"
            ? "👽 Alien Intervention!\nThe ball disappeared and landed directly in the hole.\n\n"
            : outcome.message
                ? `${outcome.message}\n\n`
                : "") +
        `🏌️ Drive: **${drive} yards**` +
        (outcome.bonusYards ? ` (+${outcome.bonusYards} yards from the wind)` : "") +
        (outcome.label ? `\n${outcome.label}\n\n` : "\n\n") +
        `Reward: **${rewardText} TC**`;

    if (appliedReward !== outcome.reward) {
        response += "\n(The penalty was limited by your current balance.)";
    }
    if (newLongestDrive) {
        response += "\n🏆 New Longest Drive record!";
    }
    if (outcome.type === "holeInOne") {
        response += "\n🎯 Hole-In-One chance: 1.615%";
    }
    if (outcome.type === "legendary") {
        response +=
            "\n👑 LEGENDARY SHOT (0.085%)" +
            `\n📣 ${golferName} just hit a LEGENDARY SHOT!`;
    }
    return message.reply(addAchievementNotice(response, unlocked));
}

if (message.content === "!daily") {
    const dailyData = loadDailyData();
    const userId = message.author.id;

    const now = Date.now();
    const lastClaim = dailyData[userId] || 0;

    const cooldown = 24 * 60 * 60 * 1000;

    if (now - lastClaim < cooldown) {
        const hoursLeft = Math.ceil(
            (cooldown - (now - lastClaim)) / (1000 * 60 * 60)
        );

        return message.reply(
            `⏳ You already claimed your daily reward. Try again in ${hoursLeft} hour(s).`
        );
    }

    let balance = getBalance(userId, message.channel);
    const user = loadBalances()[userId];
    const reward = isPremiumActive(user) ? 1000 : 500;
    balance += reward;

    setBalance(userId, balance, message.channel);

    dailyData[userId] = now;
    saveDailyData(dailyData);

    const stats = loadStats();
    stats[userId] = getStats(userId);
    stats[userId].dailyClaims++;
    saveStats(stats);
    awardExperience(userId, { global: GLOBAL_XP_REWARDS.daily });

    return message.reply(
        `🎁 Daily reward claimed!\n🪙 +${reward.toLocaleString()} Teo Coins` +
        `${reward === 1000 ? " (Premium bonus!)" : ""}\n` +
        `💰 Balance: ${balance.toLocaleString()} Teo Coins`
    );
}

if (/^!lastspin(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().toLowerCase().split(/\s+/);
    const choice = args[1];
    let selectedNumber = null;

    if (choice === "number") {
        selectedNumber = Number(args[2]);
        if (
            args.length !== 3 ||
            !Number.isInteger(selectedNumber) ||
            selectedNumber < 0 ||
            selectedNumber > 36
        ) {
            return message.reply("Usage: !lastspin number <0-36>");
        }
    } else if (
        args.length !== 2 ||
        !["red", "black", "odd", "even", "high", "low"].includes(choice)
    ) {
        return message.reply(
            "Choose a bet: !lastspin <red/black/odd/even/high/low> or !lastspin number <0-36>."
        );
    }

    const userId = message.author.id;
    const balance = getBalance(userId, message.channel);

    if (balance >= 1000) {
        return message.reply("🔒 !lastspin unlocks when your balance is under 1,000 TC.");
    }

    const dailyData = loadDailyData();
    const cooldownKey = `lastspin:${userId}`;
    const now = Date.now();
    const lastSpin = dailyData[cooldownKey] || 0;
    const cooldown = 24 * 60 * 60 * 1000;

    if (now - lastSpin < cooldown) {
        const hoursLeft = Math.ceil(
            (cooldown - (now - lastSpin)) / (1000 * 60 * 60)
        );
        return message.reply(
            `⏳ You already used your free spin. Try again in ${hoursLeft} hour(s).`
        );
    }

    const winningNumber = Math.floor(Math.random() * 37);
    const winningColor = winningNumber === 0
        ? "green"
        : winningNumber % 2 === 0
            ? "black"
            : "red";
    const won = choice === "number"
        ? selectedNumber === winningNumber
        : choice === "red" || choice === "black"
            ? choice === winningColor
            : choice === "odd"
                ? winningNumber !== 0 && winningNumber % 2 === 1
                : choice === "even"
                    ? winningNumber !== 0 && winningNumber % 2 === 0
                    : choice === "low"
                        ? winningNumber >= 1 && winningNumber <= 18
                        : winningNumber >= 19 && winningNumber <= 36;
    const reward = choice === "number" ? 2500 : 1000;
    const newBalance = won ? balance + reward : 0;

    setBalance(userId, newBalance, message.channel);
    dailyData[cooldownKey] = now;
    saveDailyData(dailyData);

    const unlocked = recordGamble(userId, won, { lossAmount: won ? 0 : balance });
    const result = won
        ? `Against all odds you won ${reward.toLocaleString()} TC!\n💰 Balance: ${newBalance} TC`
        : `You somehow lost the free spin too.\n💰 Balance: ${newBalance} TC`;
    const selectedBet = choice === "number"
        ? `number ${selectedNumber}`
        : choice;

    return message.reply(addAchievementNotice(
        `🎰 You picked **${selectedBet}**. The wheel landed on **${winningNumber} (${winningColor.toUpperCase()})**!\n${result}`,
        unlocked
    ));
}

if (message.content === "!leaderboard") {

    const balances = loadBalances();

    const topUsers = Object.entries(balances)
        .sort((a, b) => b[1].coins - a[1].coins)
        .slice(0, 10);

    let leaderboard = "🏆 **Teo Coin Leaderboard** 🏆\n\n";

    for (let i = 0; i < topUsers.length; i++) {

        const userId = topUsers[i][0];
        const balance = topUsers[i][1].coins;

        let username;

        try {
            const user = await client.users.fetch(userId);
            username = user.username;
        } catch {
            username = "Unknown User";
        }

        leaderboard += `${i + 1}. **${username}** - ${balance} Teo Coins\n`;
    }

    return message.reply(leaderboard);
} 

if (message.content.startsWith("!give")) {

    const args = message.content.split(" ");

    const target = message.mentions.users.first();

    if (!target) {
        return message.reply(
            "Usage: !give @user <amount>"
        );
    }

    const amount = parseInt(args[2]);

    if (!amount || amount <= 0) {
        return message.reply(
            "Enter a valid amount."
        );
    }

    const senderId = message.author.id;
    const receiverId = target.id;

    if (senderId === receiverId) {
        return message.reply(
            "You can't give coins to yourself."
        );
    }

    let senderBalance = getBalance(senderId, message.channel);

    if (senderBalance < amount) {
        return message.reply(
            `❌ You only have ${senderBalance} Teo Coins.`
        );
    }

    let receiverBalance = getBalance(receiverId, message.channel);

    senderBalance -= amount;
    receiverBalance += amount;

    setBalance(senderId, senderBalance, message.channel);
    setBalance(receiverId, receiverBalance, message.channel);

    return message.reply(
        `💸 You gave **${amount} Teo Coins** to **${target.username}**!\n` +
        `💰 Your New Balance: ${senderBalance}`
    );
}

if (/^!rob(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/);
    const target = message.mentions.users.first();
    if (!target || message.mentions.users.size !== 1 || args.length !== 2) {
        return message.reply("Usage: !rob @user");
    }
    if (!message.guild) {
        return message.reply("You can only rob users in a server.");
    }
    if (target.id === message.author.id) {
        return message.reply("You can't rob yourself.");
    }
    if (target.bot) {
        return message.reply("You can't rob a bot.");
    }

    const robberId = message.author.id;
    const now = Date.now();
    const robberyData = loadRobberyData();
    const robberyState = getRobberyState(robberyData, robberId, now);

    const targetLastRobAt = robberyState.targetRobAt[target.id] || 0;
    if (now - targetLastRobAt < ROB_TARGET_COOLDOWN_MS) {
        const remaining = ROB_TARGET_COOLDOWN_MS - (now - targetLastRobAt);
        return message.reply(
            `⏳ You can't rob this user again for ${formatRobberyCooldown(remaining)}.`
        );
    }
    if (now - robberyState.lastRobAt < ROB_COOLDOWN_MS) {
        const remaining = ROB_COOLDOWN_MS - (now - robberyState.lastRobAt);
        return message.reply(
            `⏳ You can rob again in ${formatRobberyCooldown(remaining)}.`
        );
    }

    const robberBalance = getBalance(robberId, message.channel);
    const targetBalance = getBalance(target.id, message.channel);
    const balances = loadBalances();
    const robber = balances[robberId];
    const victim = balances[target.id];
    const targetName = message.guild.members.cache.get(target.id)?.displayName || target.username;
    const targetMention = `<@${target.id}>`;
    const unlocked = [];
    if (targetBalance < 1000 && unlockAchievement(robberId, "🎯 Wrong Target")) {
        unlocked.push("🎯 Wrong Target");
    }
    let successfulRobbery = false;
    let caughtDuringRobbery = false;
    let robberyCoinsStolen = 0;
    const randomInt = (minimum, maximum) =>
        Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
    const transferCoins = (fromId, toId, fromBalance, toBalance, amount) => {
        if (amount <= 0) {
            return;
        }
        setBalance(fromId, fromBalance - amount, message.channel);
        setBalance(toId, toBalance + amount, message.channel);
    };

    robberyState.lastRobAt = now;
    robberyState.targetRobAt[target.id] = now;
    robberyData[robberId] = robberyState;
    saveRobberyData(robberyData);
    awardExperience(robberId, {
        global: GLOBAL_XP_REWARDS.robbery,
        crime: GLOBAL_XP_REWARDS.robbery
    });

    const roll = Math.random() * 100;
    let response;
    if (roll < 42) {
        const available = Math.max(0, targetBalance - 1000);
        if (available === 0) {
            response =
                `🔒 ${targetName} has no coins available above the protected 1,000 TC minimum.\n` +
                "No coins were taken.";
        } else {
            const amount = Math.min(randomInt(1, 2500), available);
            if (victim.padlocks > 0) {
                victim.padlocks--;
                saveBalances(balances);
                response = `🔒 ${targetMention}'s Padlock blocked the theft. No coins were taken.`;
            } else {
                transferCoins(target.id, robberId, targetBalance, robberBalance, amount);
                successfulRobbery = true;
                robberyCoinsStolen = amount;
                const messages = [
                    `🦝 You stole ${amount.toLocaleString()} TC from ${targetName}'s couch cushions.`,
                    `💰 You snatched ${targetMention}'s wallet while they weren't looking.`,
                    `🪙 You emptied ${targetMention}'s secret Teo Coin jar.`,
                    `🎰 You intercepted ${targetMention}'s casino winnings.`,
                    `📦 You stole a suspicious package from ${targetMention}'s porch.`,
                    `🍕 You found ${targetMention}'s emergency pizza fund.`,
                    "💰 An old stash of Teo Coins was hidden under the mattress."
                ];
                response =
                    `${messages[randomInt(0, messages.length - 1)]}\n\n` +
                    `+${amount.toLocaleString()} TC`;
                if (amount < 2500 && amount === available) {
                    response += "\n(The target keeps at least 1,000 TC.)";
                }
            }
        }
    } else if (roll < 84) {
        const messages = [
            { text: "📦 You robbed a package. It was empty." },
            { text: `💃 ${targetMention} distracted you by shaking some ahh.`, distracted: true },
            { text: "🎣 You accidentally fell into a fishing pond." },
            { text: '🚚 You robbed the wrong shipment. "Nothing but packing peanuts."' },
            { text: `🐕 ${targetName}'s dog spotted you instantly.`, caught: true },
            { text: "🚪 You broke into the wrong house." },
            { text: "📸 You waved directly into a Ring camera.", caught: true },
            { text: '🍔 Halfway through the robbery you stopped for food. "The victim escaped."' },
            { text: "📦 The warehouse was completely empty." },
            { text: `📢 ${targetMention} posted security footage in the server.`, caught: true },
            { text: "💸 You successfully stole the money. Unfortunately it was counterfeit." }
        ];
        const failure = messages[randomInt(0, messages.length - 1)];
        caughtDuringRobbery = Boolean(failure.caught);
        if (failure.distracted && unlockAchievement(robberId, "💃 Distracted")) {
            unlocked.push("💃 Distracted");
        }
        const fine = Math.min(150, robberBalance);
        if (fine > 0) {
            setBalance(robberId, robberBalance - fine, message.channel);
        }
        response =
            `${failure.text}\n\n` +
            `Fine: -${fine.toLocaleString()} TC`;
    } else if (roll < 94) {
        const targetCollectibles = victim.collectibles
            .map((item, index) => ({
                type: "collectible",
                item,
                index,
                key: normalizeFishingName(getCollectibleName(item)),
                weight: 1
            }))
            .filter(item =>
                Object.prototype.hasOwnProperty.call(COLLECTIBLE_SALE_VALUES, item.key)
            );
        const targetFish = Object.entries(victim.fishInventory)
            .filter(([fishId, count]) => FISH_BY_ID[fishId] && count > 0)
            .map(([fishId, count]) => ({
                type: "fish",
                fish: FISH_BY_ID[fishId],
                weight: count
            }));
        const stealableItems = [...targetCollectibles, ...targetFish];
        const totalItems = stealableItems.reduce((total, item) => total + item.weight, 0);
        const theftBlocked = totalItems > 0 && victim.padlocks > 0;

        if (theftBlocked) {
            victim.padlocks--;
            response = `🔒 ${targetMention}'s Padlock blocked the item theft. No item was taken.`;
        } else if (totalItems > 0) {
            let itemRoll = randomInt(1, totalItems);
            const stolenItem = stealableItems.find(item => {
                itemRoll -= item.weight;
                return itemRoll <= 0;
            });
            if (stolenItem.type === "collectible") {
                const [collectible] = victim.collectibles.splice(stolenItem.index, 1);
                robber.collectibles.push(collectible);
                const name = getCollectibleName(collectible);
                const saleValue = COLLECTIBLE_SALE_VALUES[stolenItem.key];
                response =
                    `💎 You stole ${name} from ${targetName}.\n` +
                    `💰 Sell value: +${saleValue.toLocaleString()} TC with !sellcollectible.`;
            } else {
                const fish = stolenItem.fish;
                victim.fishInventory[fish.id]--;
                if (victim.fishInventory[fish.id] === 0) {
                    delete victim.fishInventory[fish.id];
                }
                robber.fishInventory[fish.id] = (robber.fishInventory[fish.id] || 0) + 1;
                const saleRange = fish.sellMin === fish.sellMax
                    ? `${fish.sellMin.toLocaleString()} TC`
                    : `${fish.sellMin.toLocaleString()}–${fish.sellMax.toLocaleString()} TC`;
                response =
                    `🎣 You stole ${targetName}'s prized fish: ${fish.emoji} ${fish.name}.\n` +
                    `💰 Sell value: ${saleRange} with !sellfish.`;
                if (unlockAchievement(robberId, "🎣 Trophy Hunter")) {
                    unlocked.push("🎣 Trophy Hunter");
                }
            }
        } else {
            const collectible =
                ROBBERY_COLLECTIBLES[randomInt(0, ROBBERY_COLLECTIBLES.length - 1)];
            robber.collectibles.push(collectible.name);
            response =
                `${collectible.message(targetName)}\n` +
                `💰 Sell value: +${collectible.saleValue.toLocaleString()} TC with !sellcollectible.`;
        }
        successfulRobbery = !theftBlocked;
        saveBalances(balances);
    } else if (roll < 99) {
        const jackpot = Math.random() < 0.4;
        const requestedAmount = jackpot ? 2500 : randomInt(1000, 2500);
        const amount = Math.min(requestedAmount, Math.max(0, targetBalance - 1000));
        if (amount === 0) {
            response =
                `🔒 ${targetName} has no coins available above the protected 1,000 TC minimum.\n` +
                "No coins were taken.";
        } else if (victim.padlocks > 0) {
            victim.padlocks--;
            saveBalances(balances);
            response = `🔒 ${targetMention}'s Padlock blocked the Big Score. No coins were taken.`;
        } else {
            transferCoins(target.id, robberId, targetBalance, robberBalance, amount);
            successfulRobbery = true;
            robberyCoinsStolen = amount;
            if (jackpot) {
                const jackpotMessages = [
                    `💎 You discovered ${targetName}'s secret vault.`,
                    `🎰 Against all odds, you robbed the casino before robbing ${targetMention}.`
                ];
                response =
                    `${jackpotMessages[randomInt(0, jackpotMessages.length - 1)]}\n` +
                    `+${amount.toLocaleString()} TC`;
            } else {
                response =
                    `💎 Big Score! You stole ${amount.toLocaleString()} TC from ${targetMention}.\n` +
                    `+${amount.toLocaleString()} TC`;
            }
            if (amount < requestedAmount) {
                response += "\n(The target keeps at least 1,000 TC.)";
            }
        }
    } else {
        const requestedLoss = randomInt(500, 2000);
        const loss = Math.min(requestedLoss, robberBalance);
        transferCoins(robberId, target.id, robberBalance, targetBalance, loss);
        if (unlockAchievement(robberId, "🤡 Reverse Uno")) {
            unlocked.push("🤡 Reverse Uno");
        }
        response =
            `🤡 You tried to rob ${targetMention}.\n\n` +
            `${targetMention} robbed YOU instead.\n\n` +
            `Lost: ${loss.toLocaleString()} TC`;
    }

    unlocked.push(...recordRobberyProgress(robberId, {
        successful: successfulRobbery,
        caught: caughtDuringRobbery,
        coinsStolen: robberyCoinsStolen
    }));
    return message.reply(addAchievementNotice(response, unlocked));
}

if (message.content === "!beg") {
    const userId = message.author.id;
    const cooldown = 6 * 60 * 60 * 1000;
    const lastBeg = begCooldowns.get(userId);

    if (lastBeg && Date.now() - lastBeg < cooldown) {
        const remaining = cooldown - (Date.now() - lastBeg);
        const hours = Math.floor(remaining / (60 * 60 * 1000));
        const minutes = Math.ceil((remaining % (60 * 60 * 1000)) / 60000);
        const timeLeft = hours > 0
            ? `${hours} hour(s) and ${minutes} minute(s)`
            : `${minutes} minute(s)`;

        return message.reply(
            `⏳ You already begged recently. Try again in ${timeLeft}.`
        );
    }

    begCooldowns.set(userId, Date.now());

    const roll = Math.floor(Math.random() * 10000);
    let outcome;
    let reward = 0;

    if (roll < 4000) {
        outcome = "Someone ignored you.";
    } else if (roll < 7500) {
        outcome = "A kind stranger gave you a small donation.";
        reward = Math.floor(Math.random() * 76) + 25;
    } else if (roll < 9000) {
        outcome = "A generous stranger came to your aid.";
        reward = Math.floor(Math.random() * 150) + 101;
    } else if (roll < 9700) {
        outcome = "A wealthy collector took pity on you.";
        reward = Math.floor(Math.random() * 250) + 251;
    } else if (roll < 9950) {
        outcome = "A legendary benefactor appeared!";
        reward = Math.floor(Math.random() * 500) + 501;
    } else {
        outcome = "Teo himself appeared and blessed you!";
        reward = 5000;
    }

    const balance = getBalance(userId, message.channel) + reward;
    if (reward > 0) {
        setBalance(userId, balance, message.channel);
    }

    return message.reply(
        `🙏 ${outcome}\n` +
        `🪙 You received **${reward} Teo Coins**.\n` +
        `💰 Balance: ${balance.toLocaleString()} Teo Coins`
    );
}

if (message.content === "!work") {
    const userId = message.author.id;

    const cooldown = 60 * 60 * 1000; // 1 hour

    const jobs = [
    "delivered packages",
    "streamed on Twitch",
    "won a local hot dog eating contest",
    "sold mystery boxes",
    "made it shake",
    "sold feet pics (respectfully)",
    "hit on a parlay",
    "pretended to look busy at work",
    "carried the team in ranked",
    "found money in an old jacket",
    "won a golf tournament",
    "invented a new flavor of Mountain Dew",
    "started a successful podcast",
    "found a shiny Pokémon",
    "walked dogs",
    "mowed lawns",
    "worked the drive-thru",
    "packed orders",
    "worked as a clown at a circus",
    "sold comic books",
    "drove for Teo Eats",
    "operated a forklift",
    "sold posters"
];

const rareJobs = [
    "worked overtime",
    "shook some ahh for Teo Coins",
    "data mined Teo Coins",
    "guarded Area 51",
    "became CEO for a day",
    "went viral on TikTok"
];
const premiumJobs = [
    "filmed a commercial",
    "signed a sponsorship",
    "streamed to 10,000 viewers",
    "got invited to Streamer U",
    "won a game show",
    "opened a luxury car dealership",
    "found a piece of Bitcoin"
];

    if (
        workCooldowns.has(userId) &&
        Date.now() - workCooldowns.get(userId) < cooldown
    ) {
        const remaining =
            cooldown - (Date.now() - workCooldowns.get(userId));

        const minutes = Math.ceil(remaining / 60000);

        return message.reply(
            `⏳ You can work again in ${minutes} minute(s).`
        );
    }

    const currentBalance = getBalance(userId, message.channel);
    const user = loadBalances()[userId];
    const activePremium = isPremiumActive(user);

    // Decide if rare job
    const isRare = Math.random() < 0.10;

    const job = isRare
        ? rareJobs[Math.floor(Math.random() * rareJobs.length)]
        : [...jobs, ...(activePremium ? premiumJobs : [])][
            Math.floor(Math.random() * (jobs.length + (activePremium ? premiumJobs.length : 0)))
        ];

    const basePayout = isRare
        ? Math.floor(Math.random() * 401) + 400 // 400-800
        : Math.floor(Math.random() * 300) + 100; // 100-399

    const boostActive = user.workBoostJobsRemaining > 0;
    const payout = boostActive ? Math.floor(basePayout * 1.25) : basePayout;
    const newBalance = currentBalance + payout;
    let boostedJobsRemaining = user.workBoostJobsRemaining;
    setBalance(userId, newBalance, message.channel);
    awardExperience(userId, { global: GLOBAL_XP_REWARDS.work });
    if (boostActive) {
        const balances = loadBalances();
        balances[userId].workBoostJobsRemaining--;
        boostedJobsRemaining = balances[userId].workBoostJobsRemaining;
        saveBalances(balances);
    }

    workCooldowns.set(userId, Date.now());

    const stats = loadStats();
    stats[userId] = getStats(userId);
    stats[userId].workCount++;
    saveStats(stats);

    const unlocked = [];

    if (stats[userId].workCount >= 100) {
        unlockUserTitle(userId, "Employee of the Month", message.channel);
    }

    // First paycheck
    if (unlockAchievement(userId, "💼 First Paycheck")) {
        unlocked.push("💼 First Paycheck");
    }

    // Job-specific achievements
    if (
        job === "guarded Area 51" &&
        unlockAchievement(userId, "👽 Area 51 Security")
    ) {
        unlocked.push("👽 Area 51 Security");
    }

    if (
        job === "shook some ahh for Teo Coins" &&
        unlockAchievement(userId, "🍑 Professional Dancer")
    ) {
        unlocked.push("🍑 Professional Dancer");
    }

    if (
        job === "data mined Teo Coins" &&
        unlockAchievement(userId, "⛏️ Data Miner")
    ) {
        unlocked.push("⛏️ Data Miner");
    }

    if (
        job === "won a local hot dog eating contest" &&
        unlockAchievement(userId, "🌭 Hot Dog Champion")
    ) {
        unlocked.push("🌭 Hot Dog Champion");
    }

    if (
        job === "streamed on Twitch" &&
        unlockAchievement(userId, "📺 Twitch Affiliate")
    ) {
        unlocked.push("📺 Twitch Affiliate");
    }

    if (
        job === "carried the team in ranked" &&
        unlockAchievement(userId, "🎮 Boosted Teammate")
    ) {
        unlocked.push("🎮 Boosted Teammate");
    }

    if (
        job === "worked overtime" &&
        unlockAchievement(userId, "📈 Overtime Hero")
    ) {
        unlocked.push("📈 Overtime Hero");
    }


    if (
    stats[userId].workCount >= 25 &&
    unlockAchievement(userId, "🏆 Employee of the Month")
) {
    unlocked.push("🏆 Employee of the Month");
}

if (
    stats[userId].workCount >= 100 &&
    unlockAchievement(userId, "🏭 Workaholic")
) {
    unlocked.push("🏭 Workaholic");
}

if (
    stats[userId].workCount >= 500 &&
    unlockAchievement(userId, "👑 Career Worker")
) {
    unlocked.push("👑 Career Worker");
}

    let reply =
`${isRare ? "⭐" : "💼"} You ${job} and earned ${payout} Teo Coins!

💰 New Balance: ${newBalance}` +
        (boostActive
            ? `\n☕ Energy Drink boost applied! ${boostedJobsRemaining} boosted job(s) remaining.`
            : "");

    if (unlocked.length > 0) {
        reply += `

🏆 Achievement Unlocked!
${unlocked.join("\n")}`;
    }

    return message.reply(reply);
}

if (message.content === "!crime") {

    const userId = message.author.id;
    const gta6EventActive = isGta6EventActive(loadGta6Event());
    const cooldown = gta6EventActive
        ? 90 * 60 * 1000
        : 2 * 60 * 60 * 1000;

    if (
        crimeCooldowns.has(userId) &&
        Date.now() - crimeCooldowns.get(userId) < cooldown
    ) {

        const remaining =
            cooldown - (Date.now() - crimeCooldowns.get(userId));

        const minutes = Math.ceil(
            remaining / 60000
        );

        return message.reply(
            `🚔 You're laying low. Try again in ${minutes} minute(s).`
        );
    }

    crimeCooldowns.set(userId, Date.now());
    awardExperience(userId, {
        global: GLOBAL_XP_REWARDS.crime,
        crime: GLOBAL_XP_REWARDS.crime
    });
    let balance = getBalance(userId, message.channel);
    const balances = loadBalances();
    const crimeUser = balances[userId];
    const crimePassActive = crimeUser.crimePasses > 0;
    const informantActive = crimeUser.informantCrimesRemaining > 0;
    const fakeMustacheActive = crimeUser.fakeMustaches > 0;
    if (crimePassActive) {
        crimeUser.crimePasses--;
    }
    if (informantActive) {
        crimeUser.informantCrimesRemaining--;
    }
    if (crimePassActive || informantActive) {
        saveBalances(balances);
    }

    const crimeStats = loadStats();
    crimeStats[userId] = getStats(userId);
    crimeStats[userId].crimeCount++;
    saveStats(crimeStats);
    if (crimeStats[userId].crimeCount >= 500) {
        unlockUserTitle(userId, "Kingpin", message.channel);
    }

    const roll = Math.random();
    const boostNotices = [];
    if (crimePassActive) {
        boostNotices.push("🚓 Crime Pass guaranteed this crime's success.");
    }
    if (informantActive) {
        boostNotices.push(
            `📡 Inside Informant used (${crimeUser.informantCrimesRemaining} crime(s) remaining): ${gta6EventActive ? "55%" : "40%"} success chance and 15% higher rewards.`
        );
    }
    const boostNotice = boostNotices.length > 0
        ? `\n\n${boostNotices.join("\n")}`
        : "";

    // JACKPOT (0.5%)
    if (!crimePassActive && roll < 0.005) {

        const baseJackpot = informantActive ? 11500 : 10000;
        const jackpot = Math.round(
            baseJackpot * (gta6EventActive ? 1.5 : 1)
        );

        balance += jackpot;
        setBalance(userId, balance, message.channel);
        const eventLoot = gta6EventActive
            ? awardGta6EventLoot(userId)
            : null;
        unlockAchievement(userId, "🪙 Teo Jackpot");
        unlockUserTitle(userId, "Jackpot Hunter", message.channel);

        return message.reply(
            `💎 LEGENDARY HEIST! 💎\n\n` +
            `You pulled off the biggest robbery in Teo Bot history!\n\n` +
            `🏆 JACKPOT: ${jackpot.toLocaleString()} Teo Coins!\n` +
            `💰 New Balance: ${balance.toLocaleString()}` +
            formatGta6EventLootNotice(eventLoot) +
            boostNotice
        );
    }

    const regularCrimes = [
        "stole a suitcase full of cash",
        "robbed a convenience store",
        "sold counterfeit concert tickets",
        "found hidden treasure",
        "hijacked a coin shipment",
        "pulled off a museum heist"
    ];
    const crimeOptions = gta6EventActive
        ? [...regularCrimes, ...GTA6_SPECIAL_CRIMES]
        : regularCrimes;
    const selectedCrime = crimeOptions[
        Math.floor(Math.random() * crimeOptions.length)
    ];
    const successChance = (informantActive ? 0.40 : 0.25) +
        (gta6EventActive ? 0.15 : 0);

    if (crimePassActive || roll < successChance) {

        const baseReward = typeof selectedCrime === "string"
            ? Math.floor(Math.random() * 4001) + 1000
            : Math.floor(
                Math.random() * (selectedCrime.maxReward - selectedCrime.minReward + 1)
            ) + selectedCrime.minReward;
        const reward = Math.round(
            baseReward *
            (informantActive ? 1.15 : 1) *
            (gta6EventActive ? 1.5 : 1)
        );

        balance += reward;
        setBalance(userId, balance, message.channel);
        const eventLoot = gta6EventActive
            ? awardGta6EventLoot(userId)
            : null;

        const stats = loadStats();
        stats[userId] = getStats(userId);
        stats[userId].crimeSuccess++;
        saveStats(stats);

        const unlocked = [];

        if (
            stats[userId].crimeSuccess >= 1 &&
            unlockAchievement(userId, "🚔 First Offense")
        ) {
            unlocked.push("🚔 First Offense");
        }

        if (
            stats[userId].crimeSuccess >= 25 &&
            unlockAchievement(userId, "🦹 Career Criminal")
        ) {
            unlocked.push("🦹 Career Criminal");
        }

        if (
            stats[userId].crimeSuccess >= 100 &&
            unlockAchievement(userId, "👑 Crime Boss")
        ) {
            unlocked.push("👑 Crime Boss");
        }

        if (
            reward >= 1000 &&
            unlockAchievement(userId, "💰 Big Score")
        ) {
            unlocked.push("💰 Big Score");
        }

        const successMessage = typeof selectedCrime === "string"
            ? gta6EventActive
                ? GTA6_EVENT_SUCCESS_MESSAGES[
                    Math.floor(Math.random() * GTA6_EVENT_SUCCESS_MESSAGES.length)
                ]
                : `You ${selectedCrime}.`
            : selectedCrime.success;

        let reply =
            `💰 Successful Crime!\n\n` +
            `${successMessage}\n` +
            `Reward: ${reward.toLocaleString()} Teo Coins\n\n` +
            `💰 New Balance: ${balance.toLocaleString()}` +
            formatGta6EventLootNotice(eventLoot) +
            boostNotice;

        if (unlocked.length > 0) {
            reply += `\n\n🏆 Achievement Unlocked!\n${unlocked.join("\n")}`;
        }

        return message.reply(
            reply
        );
    }
    
    const stats = loadStats();
stats[userId] = getStats(userId);

stats[userId].crimeFail++;

saveStats(stats);

    // FAILURE (75%)
    const eventFailure = gta6EventActive
        ? typeof selectedCrime === "string"
            ? GTA6_EVENT_FAILURES[
                Math.floor(Math.random() * GTA6_EVENT_FAILURES.length)
            ]
            : {
                message: selectedCrime.failure,
                fine: selectedCrime.failureFine
            }
        : null;
    const fine = fakeMustacheActive
        ? 0
        : eventFailure
            ? eventFailure.fine
            : Math.floor(Math.random() * 651) + 100;

    if (fakeMustacheActive) {
        const balances = loadBalances();
        balances[userId].fakeMustaches--;
        saveBalances(balances);
    }

    balance -= fine;

    if (balance < 0) balance = 0;

    setBalance(userId, balance, message.channel);

    const failures = [
        "caught stealing a car",
        "busted shoplifting",
        "caught robbing a bank",
        "caught picking pockets",
        "caught trying to crack a safe",
        "caught by security cameras"
    ];

    if (fakeMustacheActive) {
        const mustacheMessage = eventFailure
            ? `🥸 ${eventFailure.message} Your Fake Mustache prevented the fine.`
            : "🥸 Your Fake Mustache fooled the police! You escaped arrest and paid no fine.";
        return message.reply(
            `${mustacheMessage}\n\n` +
            `The crime failed, but your balance remains ${balance.toLocaleString()} TC.` +
            boostNotice
        );
    }

    const failure = eventFailure
        ? eventFailure.message
        : `You were ${failures[Math.floor(Math.random() * failures.length)]}.`;

    return message.reply(
        `🚔 Busted!\n\n` +
        `${failure}\n` +
        `Fine: ${fine.toLocaleString()} Teo Coins\n\n` +
        `💰 New Balance: ${balance.toLocaleString()}` +
        boostNotice
    );
}

if (message.content === "!stats") {

    const userId = message.author.id;

    const balance = getBalance(userId, message.channel);
    const userStats = getStats(userId);

    return message.reply(
        `📊 **${message.author.username}'s Stats**\n\n` +
        `💰 Balance: ${balance}\n` +
        `📈 Largest Balance Ever: ${userStats.largestBalanceEver.toLocaleString()} TC\n` +
        `💸 Largest Loss Ever: ${userStats.largestLossEver.toLocaleString()} TC\n` +
        `⛳ Longest Drive: ${userStats.longestDrive.toLocaleString()} Yards\n` +
        `🐦 Birdies: ${userStats.birdies}\n` +
        `🦅 Eagles: ${userStats.eagles}\n` +
        `🎯 Hole-In-Ones: ${userStats.holeInOnes}\n` +
        `🏌️ Golf Rounds: ${userStats.golfPlayed}\n` +
        `📉 Total TC Lost: ${userStats.totalGamblingLosses.toLocaleString()} TC\n` +
        `💀 Times Gone Broke: ${userStats.brokeTimes}\n` +
        `🐌 Consecutive Loss Days: ${userStats.consecutiveGamblingLossDays}\n` +
        `🎁 Daily Claims: ${userStats.dailyClaims}\n` +
        `💼 Jobs Worked: ${userStats.workCount}\n` +
        `🚨 Crime Attempts: ${userStats.crimeCount}\n` +
        `✅ Crime Successes: ${userStats.crimeSuccess}\n` +
        `🚔 Crime Failures: ${userStats.crimeFail}\n` +
        `🎲 Gambling Wins: ${userStats.gambleWins}\n` +
        `💀 Gambling Losses: ${userStats.gambleLosses}\n` +
        `🎰 Slot Spins: ${userStats.slotSpins}`
    );
}

if (message.content === "!shop") {
    return message.reply(`
🛒 **Slug Co. Store**

📖 Bookmark - 10,000 TC
🖼️ Slug Co. Poster - 50,000 TC
For repeatable items, add an amount: \`!buy <item> <amount>\`.

🎣 **Fishing Rods**
🪵 Wooden Rod - Free (everyone starts with one)
🔩 Carbon Rod - 2,000 TC (+5% non-common fish weight)
💎 Diamond Rod - 5,000 TC (+10% non-common fish weight)
👽 Alien Rod - 10,000 TC (+15% non-common fish weight)
Use \`!buy <rod>rod\` to upgrade and \`!fishingrod <rod>\` to switch rods.

🎨 **Profile Card Backgrounds** (1,500 TC each)
🟡 Yellow - \`!buy yellow\`
🔴 Red - \`!buy red\`
🟢 Green - \`!buy green\`
🔵 Blue - \`!buy blue\`
⚫ Black - \`!buy black\`

✨ **Chrome Profile Card** - 2,500 TC
🪙 Chrome - \`!buy chrome\`

✨ **Premium Profile Card Backgrounds** (10,000 TC each)
🏢 Slug Co. - \`!buy slugco\`
🐅 Tiger - \`!buy tiger\`
🔥 Fire - \`!buy fire\`
🌌 Galaxy - \`!buy galaxy\`

🏷️ **Available Titles**
🗣️ Oi - 2,500 TC
🐌 Young Slug - 5,000 TC
🦨 Ricky Stink's - 10,000 TC
🎲 High Roller - 25,000 TC
🥊 Slugger - 1,500,000 TC
💎 Teo Elite - 100,000 TC
👑 Teo Legend - 250,000 TC
🧪 Beta Master - Free
The Broke - 500 TC
Bankrupt - Free
Debt Collector's Favorite Customer - 2,500 TC
Professional Loser - 1,500 TC
Walking Risk - 5,000 TC
Financial Menace - 3,000 TC

Premium-only titles and profile cosmetics are listed with \`!premiumshop\`.
Use \`!buy <item or title> [amount]\`
Use \`!title <title>\` to equip an unlocked title.
Use \`!profilebackground <color>\` to equip an owned background.
Use \`!boostshop\` to view boosts and \`!buyboost <item> [amount]\` to buy them.
`);
}

if (message.content.trim().toLowerCase() === "!boostshop") {
    return message.reply(`
🛒 **Teo Bot Boost Shop**

☕ **Work**
Energy Drink - 1,500 TC (25% more from your next 10 jobs)

🚔 **Crime**
🕶️ Fake Mustache - 500 TC (avoid the fine on your next failed crime)
🚓 Crime Pass - 1,500 TC (guaranteed success on your next !crime)
📡 Inside Informant - 5,000 TC (40% success chance and 15% higher rewards for your next 5 crimes)

🎣 **Fishing**
🎣 Lucky Bait - 500 TC (one-use; guarantees a Rare-or-better catch)
🚤 Fishing Boat - 75,000 TC (permanent +10% to fish sale proceeds; 30-second !fish cooldown)

🔒 **Security**
🔒 Padlock - 1,000 TC (blocks one incoming robbery that would otherwise steal from you)
🔑 Lockpick - 5,000 TC (instantly clears your global and per-target !rob cooldowns)

Use \`!buyboost <item> [amount]\` to purchase boosts (up to 25 at a time).
`);
}

if (/^!buyboost(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/).slice(1);
    let amount = 1;
    if (args.length > 1 && /^\d+$/.test(args[args.length - 1])) {
        amount = Number(args.pop());
    }
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 25) {
        return message.reply("The amount must be a whole number from 1 to 25.");
    }
    const item = args.join("").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!item) {
        return message.reply("Usage: !buyboost <item> [amount]");
    }

    const boost = boostShop[item];
    if (!boost) {
        return message.reply("❌ That boost does not exist. Use !boostshop to view available boosts.");
    }
    const supportedEffects = [
        "energyDrink",
        "fakeMustache",
        "crimePass",
        "insideInformant",
        "luckyBait",
        "fishingBoat",
        "padlock",
        "lockpick"
    ];
    if (!supportedEffects.includes(boost.effect)) {
        throw new Error(`Unknown boost effect configured for ${item}.`);
    }

    const userId = message.author.id;
    const balance = getBalance(userId, message.channel);
    const userBeforePurchase = loadBalances()[userId];
    if (boost.effect === "fishingBoat" && amount !== 1) {
        return message.reply("The Fishing Boat is a one-time purchase. Use `!buyboost fishingboat`.");
    }
    if (boost.effect === "lockpick" && amount !== 1) {
        return message.reply("Lockpicks can only be used one at a time.");
    }
    if (boost.effect === "fishingBoat" && userBeforePurchase.fishingBoat) {
        return message.reply("You already own the **Fishing Boat**.");
    }
    const totalPrice = boost.price * amount;
    if (!Number.isSafeInteger(totalPrice) || balance < totalPrice) {
        return message.reply(
            `❌ You need ${totalPrice.toLocaleString()} TC to buy ${amount} **${boost.name}**.`
        );
    }

    let robberyData;
    let robberyState;
    if (boost.effect === "lockpick") {
        const now = Date.now();
        robberyData = loadRobberyData();
        robberyState = getRobberyState(robberyData, userId, now);
        const globalCooldownActive = now - robberyState.lastRobAt < ROB_COOLDOWN_MS;
        const targetCooldownActive = Object.values(robberyState.targetRobAt)
            .some(timestamp => now - timestamp < ROB_TARGET_COOLDOWN_MS);
        if (!globalCooldownActive && !targetCooldownActive) {
            return message.reply("You have no active robbery cooldowns for the Lockpick to reset.");
        }
    }

    const remainingBalance = balance - totalPrice;
    setBalance(userId, remainingBalance, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    let effectMessage;
    switch (boost.effect) {
        case "energyDrink":
            user.workBoostJobsRemaining += 10 * amount;
            effectMessage = `Your next ${user.workBoostJobsRemaining} jobs pay 25% more.`;
            break;
        case "fakeMustache":
            user.fakeMustaches += amount;
            effectMessage = "It prevents the fine on your next failed crime.";
            break;
        case "crimePass":
            user.crimePasses += amount;
            effectMessage = "Your next !crime is guaranteed to succeed.";
            break;
        case "insideInformant":
            user.informantCrimesRemaining += 5 * amount;
            effectMessage = `Your next ${user.informantCrimesRemaining} crimes have a 40% success chance and 15% higher rewards.`;
            break;
        case "luckyBait":
            user.luckyBaits += amount;
            effectMessage = `Your next ${user.luckyBaits} valid !fish casts guarantee a Rare-or-better catch.`;
            break;
        case "fishingBoat":
            user.fishingBoat = true;
            effectMessage = "You permanently earn 10% more TC when selling fish with !sellfish and can fish every 30 seconds.";
            break;
        case "padlock":
            user.padlocks += amount;
            effectMessage = `They block incoming robberies that would otherwise steal from you. You now have ${user.padlocks}.`;
            break;
        case "lockpick":
            robberyState.lastRobAt = 0;
            robberyState.targetRobAt = {};
            robberyData[userId] = robberyState;
            saveRobberyData(robberyData);
            effectMessage = "All your global and per-target !rob cooldowns have been reset.";
            break;
    }
    saveBalances(balances);

    return message.reply(
        `✅ You bought ${amount > 1 ? `${amount} × ` : ""}**${boost.name}**!\n` +
        `${effectMessage}\n` +
        `💰 Remaining Balance: **${remainingBalance.toLocaleString()} TC**`
    );
}

if (message.content.startsWith("!buy ")) {
    const args = message.content.trim().split(/\s+/).slice(1);
    let amount = 1;
    if (args.length > 1 && /^\d+$/.test(args[args.length - 1])) {
        amount = Number(args.pop());
    }
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 25) {
        return message.reply("The amount must be a whole number from 1 to 25.");
    }
    const userId = message.author.id;
    const balance = getBalance(userId, message.channel);
    const itemKey = args
        .join("")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    const titleItem = titleShop[itemKey];

    if (titleItem) {
        const userTitles = loadBalances()[userId];
        if (titleItem.premium && !isPremiumActive(userTitles)) {
            return message.reply("❌ This title is only available to active Teo Premium members.");
        }
        if (amount !== 1) {
            return message.reply("Titles are one-time purchases; buy one title at a time.");
        }

        if (userTitles.titles.includes(titleItem.name)) {
            return message.reply(`You already own the **${titleItem.name}** title.`);
        }

        if (balance < titleItem.price) {
            return message.reply(
                `❌ You need ${titleItem.price.toLocaleString()} TC to buy **${titleItem.name}**.`
            );
        }

        setBalance(userId, balance - titleItem.price, message.channel);
        const balances = loadBalances();
        balances[userId].titles.push(titleItem.name);
        balances[userId].currentTitle = titleItem.name;
        saveBalances(balances);

        return message.reply(
            `✅ You bought and equipped **${titleItem.name}**!\n` +
            `💰 Remaining Balance: ${(balance - titleItem.price).toLocaleString()} TC`
        );
    }

    const item = itemKey;

    if (!item) {
        return message.reply("Usage: !buy <item> [amount]");
    }

    const shopItem = shop[item];

    if (!shopItem) {
        if (boostShop[item]) {
            return message.reply(
                `**${boostShop[item].name}** is in the separate boost shop. ` +
                `Use \`!buyboost ${item}${amount > 1 ? ` ${amount}` : ""}\`.`
            );
        }
        return message.reply("❌ That item does not exist. Use !shop to view available items.");
    }

    if (shopItem.fishingRod) {
        if (amount !== 1) {
            return message.reply("Fishing rods are one-time purchases; buy one rod at a time.");
        }
        const rod = FISHING_RODS[shopItem.fishingRod];
        if (!rod) {
            console.error(`Unknown fishing rod in shop item ${item}: ${shopItem.fishingRod}`);
            return message.reply("❌ That fishing rod is temporarily unavailable.");
        }

        const user = loadBalances()[userId];
        if (user.ownedFishingRods.includes(shopItem.fishingRod)) {
            return message.reply(
                `You already own the **${rod.name}**. Use \`!fishingrod ${shopItem.fishingRod}\` to equip it.`
            );
        }
    }

    if (shopItem.profileBackground) {
        if (amount !== 1) {
            return message.reply("Profile backgrounds are one-time purchases; buy one at a time.");
        }
        const user = loadBalances()[userId];
        if (user.ownedProfileBackgrounds.includes(shopItem.profileBackground)) {
            return message.reply(
                `You already own the **${shopItem.name}**. Use \`!profilebackground ${shopItem.profileBackground}\` to equip it.`
            );
        }

        const backgroundPath = getProfileAssetPath(
            "backgrounds",
            shopItem.profileBackground
        );
        if (!fs.existsSync(backgroundPath)) {
            console.error(`Missing profile background image: ${backgroundPath}`);
            return message.reply("❌ This profile card is temporarily unavailable.");
        }
    }

    const totalPrice = shopItem.price * amount;
    if (!Number.isSafeInteger(totalPrice) || balance < totalPrice) {
        return message.reply(
            `❌ You need ${totalPrice.toLocaleString()} TC to buy ${amount} **${shopItem.name}**.`
        );
    }

    const remainingBalance = balance - totalPrice;
    setBalance(userId, remainingBalance, message.channel);

    if (shopItem.profileBackground) {
        const balances = loadBalances();
        const user = balances[userId];
        user.ownedProfileBackgrounds.push(shopItem.profileBackground);
        user.profileBackground = shopItem.profileBackground;
        saveBalances(balances);

        return message.reply(
            `✅ You bought and equipped the **${shopItem.name}**!\n` +
            `💰 Remaining Balance: **${remainingBalance.toLocaleString()} TC**`
        );
    }

    if (shopItem.fishingRod) {
        const balances = loadBalances();
        const user = balances[userId];
        user.ownedFishingRods.push(shopItem.fishingRod);
        user.fishingRod = shopItem.fishingRod;
        saveBalances(balances);

        return message.reply(
            `✅ You bought and equipped the **${shopItem.name}**!\n` +
            `🎣 Your new rod is ready to fish.\n` +
            `💰 Remaining Balance: **${remainingBalance.toLocaleString()} TC**`
        );
    }

    const orders = loadOrders();

orders.push({
    userId: userId,
    username: message.author.username,
    item: shopItem.name,
    price: shopItem.price,
    quantity: amount,
    date: new Date().toLocaleDateString()
});

saveOrders(orders);

    return message.reply(
        `✅ Purchase Successful!\n\n` +
        `📦 Item: **${shopItem.name}**${amount > 1 ? ` ×${amount}` : ""}\n` +
        `💰 Cost: **${totalPrice.toLocaleString()} TC**\n` +
        `🏦 Remaining Balance: **${remainingBalance.toLocaleString()} TC**`
    );
}

if (message.content.startsWith("!title ")) {
    const userId = message.author.id;
    getBalance(userId, message.channel);
    const requestedTitle = message.content
        .slice("!title ".length)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    if (!requestedTitle) {
        return message.reply("Usage: !title <title>");
    }

    const balances = loadBalances();
    const user = balances[userId];
    const title = user.titles.find(
        ownedTitle => ownedTitle.toLowerCase().replace(/[^a-z0-9]/g, "") === requestedTitle
    );

    if (!title) {
        return message.reply("❌ You don't own that title. Use !profile to see your titles.");
    }
    if (isPremiumTitle(title) && !isPremiumActive(user)) {
        return message.reply("❌ Active Teo Premium is required to equip this title.");
    }

    user.currentTitle = title;
    saveBalances(balances);

    return message.reply(`✅ Equipped the **${title}** title.`);
}

if (/^!profilebackground(?:\s|$)/i.test(message.content)) {
    const userId = message.author.id;
    getBalance(userId, message.channel);
    const requestedBackground = message.content
        .slice("!profilebackground".length)
        .trim()
        .toLowerCase();

    if (!requestedBackground) {
        return message.reply("Usage: !profilebackground <color>");
    }

    const balances = loadBalances();
    const user = balances[userId];
    if (!user.ownedProfileBackgrounds.includes(requestedBackground)) {
        return message.reply(
            "❌ You don't own that profile background. Use !shop to view and buy backgrounds."
        );
    }

    const backgroundPath = getProfileAssetPath("backgrounds", requestedBackground);
    if (!fs.existsSync(backgroundPath)) {
        console.error(`Missing profile background image: ${backgroundPath}`);
        return message.reply("❌ That profile background is temporarily unavailable.");
    }

    user.profileBackground = requestedBackground;
    saveBalances(balances);
    return message.reply(`✅ Equipped the **${requestedBackground}** profile background.`);
}

if (/^!devbackground(?:\s|$)/i.test(message.content)) {
    if (!DEVELOPER_USER_ID || message.author.id !== DEVELOPER_USER_ID) {
        return message.reply("❌ This command is restricted to the configured developer.");
    }

    const requestedBackground = message.content
        .slice("!devbackground".length)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    const shopItem = shop[requestedBackground];

    if (!shopItem?.profileBackground) {
        return message.reply("Usage: !devbackground <profile card shop key>");
    }

    const backgroundName = shopItem.profileBackground;
    const backgroundPath = getProfileAssetPath("backgrounds", backgroundName);
    if (!fs.existsSync(backgroundPath)) {
        console.error(`Missing profile background image: ${backgroundPath}`);
        return message.reply("❌ That profile background is temporarily unavailable.");
    }

    const userId = message.author.id;
    getBalance(userId, message.channel);
    const balances = loadBalances();
    const user = balances[userId];
    if (!user.ownedProfileBackgrounds.includes(backgroundName)) {
        user.ownedProfileBackgrounds.push(backgroundName);
    }
    user.profileBackground = backgroundName;
    saveBalances(balances);

    return message.reply(`✅ Developer grant: **${shopItem.name}** unlocked and equipped.`);
}

if (message.content === "!orders") {
    const orders = loadOrders();

    if (orders.length === 0) {
        return message.reply("📦 No pending orders.");
    }

    const orderList = orders
        .map((o, i) =>
            `${i + 1}. ${o.username} - ${o.item}${o.quantity > 1 ? ` ×${o.quantity}` : ""} (${o.price.toLocaleString()} TC each)`
        )
        .join("\n");

    return message.reply(`📦 Pending Orders\n\n${orderList}`);
}

const symbols = ["🍒", "🍋", "🍇", "🔔", "💎", "🪙"];

if (/^!holdem(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/);
    const bet = Number(args[1]);
    if (
        args.length !== 2 ||
        !Number.isSafeInteger(bet) ||
        !Number.isSafeInteger(bet * 2) ||
        bet <= 0
    ) {
        return message.reply("Usage: !holdem <positive whole-number bet>");
    }

    const userId = message.author.id;
    const balance = getBalance(userId, message.channel);
    if (bet > balance) {
        return message.reply(`❌ You only have ${balance.toLocaleString()} Teo Coins.`);
    }

    const allIn = await showAllInWarning(message, bet, balance);
    const deck = shufflePokerDeck(createPokerDeck());
    const playerCards = deck.slice(0, 2);
    const dealerCards = deck.slice(2, 4);
    const board = deck.slice(4, 9);
    const playerHand = evaluatePokerHand([...playerCards, ...board]);
    const dealerHand = evaluatePokerHand([...dealerCards, ...board]);
    const playerTurnHand = evaluatePokerHand([...playerCards, ...board.slice(0, 4)]);
    const dealerTurnHand = evaluatePokerHand([...dealerCards, ...board.slice(0, 4)]);
    const result = comparePokerScores(playerHand.score, dealerHand.score);
    const won = result > 0;
    const tied = result === 0;
    const statsData = loadStats();
    const stats = getStats(userId);

    if (won) {
        stats.holdemWins++;
        stats.holdemWinStreak++;
        statsData[userId] = stats;
        saveStats(statsData);
    } else {
        if (!tied) {
            stats.holdemLosses++;
        }
        stats.holdemWinStreak = 0;
        statsData[userId] = stats;
        saveStats(statsData);
    }

    const unlocked = unlockHoldemAchievements(userId, {
        won,
        bet,
        playerHand,
        riverWin: won &&
            comparePokerScores(playerTurnHand.score, dealerTurnHand.score) <= 0,
        stats
    });

    if (won) {
        setBalance(userId, balance + bet, message.channel);
        unlocked.push(...recordGamble(userId, true));
    } else if (tied) {
        setBalance(userId, balance, message.channel);
    } else {
        setBalance(userId, balance - bet, message.channel);
        unlocked.push(...recordGamble(userId, false, { lossAmount: bet }));
    }
    const allInLoss = getAllInLossNotice(
        message,
        allIn && !won && !tied,
        balance - (won || tied ? 0 : bet)
    );

    const outcome = won
        ? `🏆 **WINNER: You**\n💰 Payout: +${(bet * 2).toLocaleString()} TC (2x)`
        : tied
            ? "🤝 **It's a tie!** Your bet is returned."
            : `🏆 **WINNER: Dealer**\n💸 You lost ${bet.toLocaleString()} TC`;
    const response =
        `🃏 **Texas Hold 'Em**\n\n` +
        `**Your Hand:** ${playerCards.map(formatPokerCard).join(" ")}\n` +
        `**Dealer:** ${dealerCards.map(formatPokerCard).join(" ")}\n\n` +
        `**Board:** ${board.map(formatPokerCard).join(" ")}\n\n` +
        `You made **${playerHand.name}**!\n` +
        `Dealer made **${dealerHand.name}**.\n\n` +
        `${outcome}\n💰 Balance: ${getBalance(userId, message.channel).toLocaleString()} TC${allInLoss.text}`;

    return message.reply(addAchievementNotice(response, [...new Set([...unlocked, ...allInLoss.unlocked])]));
}

if (/^!blackjack(?:\s|$)/i.test(message.content)) {
    const args = message.content.trim().split(/\s+/);
    const bet = Number(args[1]);
    if (
        args.length !== 2 ||
        !Number.isSafeInteger(bet) ||
        bet <= 0 ||
        !Number.isSafeInteger(bet * 3)
    ) {
        return message.reply("Usage: !blackjack <positive whole-number bet>");
    }

    const userId = message.author.id;
    if (blackjackGames[userId]) {
        return message.reply("You already have a Blackjack hand. Use !hit, !stand, or !doubledown first.");
    }

    const balance = getBalance(userId, message.channel);
    if (bet > balance) {
        return message.reply(`❌ You only have ${balance.toLocaleString()} Teo Coins.`);
    }

    const allIn = await showAllInWarning(message, bet, balance);
    const deck = shufflePokerDeck(createPokerDeck());
    const game = {
        bet,
        allIn,
        deck,
        playerHand: [deck.pop(), deck.pop()],
        dealerHand: [deck.pop(), deck.pop()]
    };
    blackjackGames[userId] = game;
    saveBlackjackGames(blackjackGames);
    setBalance(userId, balance - bet, message.channel);

    const statsData = loadStats();
    const stats = getStats(userId);
    stats.blackjackPlayed++;
    statsData[userId] = stats;
    saveStats(statsData);
    awardExperience(userId, {
        global: GLOBAL_XP_REWARDS.blackjack,
        gambling: GLOBAL_XP_REWARDS.blackjack
    });

    const unlocked = [];
    if (unlockAchievement(userId, "🃏 First Hand")) {
        unlocked.push("🃏 First Hand");
    }

    const playerTotal = getBlackjackTotal(game.playerHand);
    const dealerNatural =
        game.dealerHand.length === 2 && getBlackjackTotal(game.dealerHand) === 21;
    const playerNatural = game.playerHand.length === 2 && playerTotal === 21;

    if (playerNatural || dealerNatural) {
        const push = playerNatural && dealerNatural;
        const result = push ? "push" : playerNatural ? "natural" : "loss";
        const credit = push
            ? bet
            : playerNatural
                ? bet + Math.floor(bet * 1.5)
                : 0;
        const settlement = finishBlackjack(userId, game, {
            result,
            credit,
            natural: playerNatural,
            channel: message.channel,
            message
        });
        const outcome = push
            ? "🤝 Both have Blackjack! Your bet is returned."
            : playerNatural
                ? `🎉 Natural Blackjack! You win +${Math.floor(bet * 1.5).toLocaleString()} TC (1.5x).`
                : "💀 Dealer has Blackjack. You lose your bet.";
        return message.reply(addAchievementNotice(
            `🃏 **Blackjack**\n\n**Bet:** ${bet.toLocaleString()} TC\n` +
            `**Your Hand:** ${game.playerHand.map(formatPokerCard).join(" ")} (${playerTotal})\n` +
            `**Dealer:** ${game.dealerHand.map(formatPokerCard).join(" ")} (${getBlackjackTotal(game.dealerHand)})\n\n` +
            `${outcome}\n💰 Balance: ${settlement.balance.toLocaleString()} TC${settlement.allInLossNotice}`,
            [...unlocked, ...settlement.unlocked]
        ));
    }

    return message.reply(addAchievementNotice(
        `🃏 **Blackjack**\n\n**Bet:** ${bet.toLocaleString()} TC (held)\n` +
        `**Your Hand:** ${game.playerHand.map(formatPokerCard).join(" ")} (${playerTotal})\n\n` +
        `**Dealer:** ${formatPokerCard(game.dealerHand[0])} ❓\n\n` +
        `Choose \`!hit\`, \`!stand\`, or \`!doubledown\` (match your bet, draw one card, then stand).`,
        unlocked
    ));
}

if (message.content.trim().toLowerCase() === "!hit") {
    const userId = message.author.id;
    const game = blackjackGames[userId];
    if (!game) {
        return message.reply("You don't have an active Blackjack hand. Start one with !blackjack <bet>.");
    }

    game.playerHand.push(game.deck.pop());
    const total = getBlackjackTotal(game.playerHand);
    const rareEvent = getBlackjackRareEvent(game.playerHand);
    const formattedHand = game.playerHand.map(formatPokerCard).join(" ");

    if (total > 21) {
        const settlement = finishBlackjack(userId, game, {
            result: "loss",
            channel: message.channel,
            message
        });
        return message.reply(addAchievementNotice(
            `🃏 **Blackjack**\n\n**Your Hand:** ${formattedHand} (${total})\n\n💥 Bust! You lose ${game.bet.toLocaleString()} TC.\n` +
            `💰 Balance: ${settlement.balance.toLocaleString()} TC${settlement.allInLossNotice}`,
            settlement.unlocked
        ));
    }

    if (rareEvent) {
        const isLuckySeven = rareEvent === "luckySeven";
        const bonus = isLuckySeven ? 5000 : 10000;
        const settlement = finishBlackjack(userId, game, {
            result: rareEvent,
            credit: game.bet + bonus,
            channel: message.channel,
            message
        });
        return message.reply(addAchievementNotice(
            `🃏 **Blackjack**\n\n**Your Hand:** ${formattedHand} (${total})\n\n` +
            `${isLuckySeven ? "⭐ Lucky Seven!" : "✨ Triple Aces!"}\n` +
            `🎁 Bonus: +${bonus.toLocaleString()} TC\n💰 Balance: ${settlement.balance.toLocaleString()} TC`,
            settlement.unlocked
        ));
    }

    if (game.playerHand.length === 5) {
        const settlement = finishBlackjack(userId, game, {
            result: "charlie",
            credit: game.bet * 3,
            channel: message.channel,
            message
        });
        return message.reply(addAchievementNotice(
            `🃏 **Blackjack**\n\n**Your Hand:** ${formattedHand} (${total})\n\n🏆 Five Card Charlie! Instant win, +2x bet.\n` +
            `💰 Balance: ${settlement.balance.toLocaleString()} TC`,
            settlement.unlocked
        ));
    }

    blackjackGames[userId] = game;
    saveBlackjackGames(blackjackGames);
    return message.reply(
        `🃏 **New Card:** ${formatPokerCard(game.playerHand[game.playerHand.length - 1])}\n\n` +
        `**Your Hand:** ${formattedHand} (${total})\n\nHit or Stand? Use \`!hit\` or \`!stand\`.`
    );
}

if (message.content.trim().toLowerCase() === "!doubledown") {
    const userId = message.author.id;
    const game = blackjackGames[userId];
    if (!game) {
        return message.reply("You don't have an active Blackjack hand. Start one with !blackjack <bet>.");
    }
    if (game.playerHand.length !== 2 || game.doubledDown) {
        return message.reply("You can only double down on your first move, before drawing another card.");
    }

    const balance = getBalance(userId, message.channel);
    if (balance < game.bet) {
        return message.reply(
            `❌ Doubling down requires another ${game.bet.toLocaleString()} TC, but you only have ${balance.toLocaleString()} TC.`
        );
    }

    const allIn = await showAllInWarning(message, game.bet, balance);
    game.allIn = game.allIn || allIn;
    game.bet *= 2;
    game.doubledDown = true;
    game.playerHand.push(game.deck.pop());
    setBalance(userId, balance - game.bet / 2, message.channel);

    const total = getBlackjackTotal(game.playerHand);
    const formattedHand = game.playerHand.map(formatPokerCard).join(" ");
    const actionNotice =
        `You doubled down. **New Card:** ${formatPokerCard(game.playerHand[2])}\n` +
        `**Your Hand:** ${formattedHand} (${total})\n` +
        `**Total Bet:** ${game.bet.toLocaleString()} TC`;

    if (total > 21) {
        const settlement = finishBlackjack(userId, game, {
            result: "loss",
            channel: message.channel,
            message
        });
        return message.reply(addAchievementNotice(
            `🃏 **Blackjack**\n\n${actionNotice}\n\n💥 Bust! You lose ${game.bet.toLocaleString()} TC.\n` +
            `💰 Balance: ${settlement.balance.toLocaleString()} TC${settlement.allInLossNotice}`,
            settlement.unlocked
        ));
    }

    const rareEvent = getBlackjackRareEvent(game.playerHand);
    if (rareEvent) {
        const isLuckySeven = rareEvent === "luckySeven";
        const bonus = isLuckySeven ? 5000 : 10000;
        const settlement = finishBlackjack(userId, game, {
            result: rareEvent,
            credit: game.bet + bonus,
            channel: message.channel,
            message
        });
        return message.reply(addAchievementNotice(
            `🃏 **Blackjack**\n\n${actionNotice}\n\n` +
            `${isLuckySeven ? "⭐ Lucky Seven!" : "✨ Triple Aces!"}\n` +
            `🎁 Bonus: +${bonus.toLocaleString()} TC\n💰 Balance: ${settlement.balance.toLocaleString()} TC`,
            settlement.unlocked
        ));
    }

    return message.reply(resolveBlackjackStand(userId, game, message, actionNotice));
}

if (message.content.trim().toLowerCase() === "!stand") {
    const userId = message.author.id;
    const game = blackjackGames[userId];
    if (!game) {
        return message.reply("You don't have an active Blackjack hand. Start one with !blackjack <bet>.");
    }

    return message.reply(resolveBlackjackStand(userId, game, message));
}

if (message.content.startsWith("!slots")) {
    const args = message.content.trim().split(/\s+/);
    const bet = parseInt(args[1], 10);
    const userId = message.author.id;

    if (!bet || bet <= 0) {
        return message.reply("Usage: !slots <bet>");
    }

    const balance = getBalance(userId, message.channel);

    if (bet > balance) {
        return message.reply("❌ You don't have enough Teo Coins.");
    }

    const allIn = await showAllInWarning(message, bet, balance);
    awardExperience(userId, {
        global: GLOBAL_XP_REWARDS.slots,
        gambling: GLOBAL_XP_REWARDS.slots
    });
    const spin = [
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)]
    ];

    let multiplier = 0;

    if (spin.every(s => s === "🪙")) multiplier = 20;
    else if (spin.every(s => s === "💎")) multiplier = 8;
    else if (spin.every(s => s === "🔔")) multiplier = 6;
    else if (spin.every(s => s === "🍇")) multiplier = 5;
    else if (spin.every(s => s === "🍋")) multiplier = 4;
    else if (spin.every(s => s === "🍒")) multiplier = 3;
    else if (
        spin[0] === spin[1] ||
        spin[0] === spin[2] ||
        spin[1] === spin[2]
    ) {
        multiplier = 1.5;
    }

    const winnings = Math.floor(bet * multiplier);
    const jackpot = spin.every(s => s === "🪙");

    if (multiplier > 0) {
        setBalance(userId, balance + winnings, message.channel);
        const unlocked = recordGamble(userId, true, {
            slotSpin: true,
            jackpot,
            channel: message.channel
        });

        if (jackpot) {
            return message.reply(
                addAchievementNotice(
                    `🎰 | ${spin.join(" | ")} |\n\n💰 TEO JACKPOT! 💰\nYou won ${winnings} Teo Coins!`,
                    unlocked
                )
            );
        }

        return message.reply(
            addAchievementNotice(
                `🎰 | ${spin.join(" | ")} |\n\n🎉 You won ${winnings} Teo Coins!`,
                unlocked
            )
        );
    }

    setBalance(userId, balance - bet, message.channel);
    const unlocked = recordGamble(userId, false, {
        slotSpin: true,
        lossAmount: bet
    });
    const allInLoss = getAllInLossNotice(message, allIn, balance - bet);

    return message.reply(
        addAchievementNotice(
            `🎰 | ${spin.join(" | ")} |\n\n💀 Better luck next time! You lost ${bet} Teo Coins.${allInLoss.text}`,
            [...unlocked, ...allInLoss.unlocked]
        )
    );
}

if (message.content === "!payouts") {
    return message.reply(
`💰 **Teo Bot Payouts**

🎰 **Slots**
🪙🪙🪙 = 20x Bet (TEO JACKPOT)
💎💎💎 = 8x Bet
🔔🔔🔔 = 6x Bet
🍇🍇🍇 = 5x Bet
🍋🍋🍋 = 4x Bet
🍒🍒🍒 = 3x Bet
Any 2 Matching = 1.5x Bet

🃏 **Texas Hold 'Em**
Win = 2x Bet payout
Tie = Bet returned
Loss = Lose Bet

🃏 **Blackjack**
Win = +Bet
Push = Bet returned
Natural Blackjack = +1.5x Bet
Five Card Charlie = +2x Bet
Lucky Seven = +5,000 TC bonus
Triple Aces = +10,000 TC bonus

🪙 **Coinflip**
Win (heads) = 2x Bet
Lose (tails) = Lose Bet

🎲 **Roulette**
Red/Black = 2x Bet
Odd/Even = 2x Bet
Number Bet = 35x Bet

🎲 **Craps**
7 or 11 = Win
2, 3, or 12 = Lose
Point Hit = Win
7 Out = Lose

⛳ **Golf**
Par (38.25%) = +100 TC
Birdie (21.25%) = +250 TC
Eagle (6.8%) = +500 TC
Hole-In-One (1.615%) = +5,000 TC
Legendary Shot (0.085%) = +10,000 TC

🚔 **Crime**
Success = Reward
Failure = Fine

🦝 **Robbery**
Coin success (42%) = Up to 2,500 TC; target keeps at least 1,000 TC
Failure (42%) = Fine of 150 TC
Item theft (10%) = Steal a target item or receive a sellable collectible
Big Score (5%) = 1,000–2,500 TC; includes the 2% jackpot
Reverse Robbery (1%) = Lose 500–2,000 TC
Cooldown: 1 day; same target: 3 days

🎁 **Daily**
Claim once every 24 hours
`
    );
}

if (["!achievements", "!acheivements"].includes(message.content.trim().toLowerCase())) {
    const userId = message.author.id;

    getBalance(userId, message.channel);
    const unlocked = achievementData[userId] || [];

    const allAchievements = [
        { name: "💼 First Paycheck", description: "Complete your first !work." },
        { name: "🏆 Employee of the Month", description: "Work 25 times." },
        { name: "🏭 Workaholic", description: "Work 100 times." },
        { name: "👑 Career Worker", description: "Work 500 times." },
        { name: "💰 Teo Collector", description: "Reach a balance of 10,000 TC." },
        { name: "🏦 Teo Investor", description: "Reach a balance of 100,000 TC." },
        { name: "👑 Teo Millionaire", description: "Reach a balance of 1,000,000 TC." },
        { name: "👽 Area 51 Security", description: "Get the Area 51 security job." },
        { name: "🍑 Professional Dancer", description: "Get the Teo Coins dancing job." },
        { name: "⛏️ Data Miner", description: "Get the data mining job." },
        { name: "🌭 Hot Dog Champion", description: "Win a local hot dog eating contest." },
        { name: "📺 Twitch Affiliate", description: "Get the Twitch streaming job." },
        { name: "🎮 Boosted Teammate", description: "Get the ranked-game carrying job." },
        { name: "📈 Overtime Hero", description: "Get the overtime job." },

        { name: "🚔 First Offense", description: "Succeed at a crime for the first time." },
        { name: "🦹 Career Criminal", description: "Succeed at 25 crimes." },
        { name: "👑 Crime Boss", description: "Succeed at 100 crimes." },
        { name: "💰 Big Score", description: "Earn at least 1,000 TC from a crime." },

        { name: "🤡 Reverse Uno", description: "Have a robbery attempt turn around and rob you instead." },
        { name: "🎯 Wrong Target", description: "Attempt to rob someone with less than 1,000 TC." },
        { name: "💃 Distracted", description: "Fail a robbery because the target distracted you." },
        { name: "🎣 Trophy Hunter", description: "Steal a fish from another user's inventory." },
        { name: "🚨 Busted", description: "Get caught during robberies 5 times." },
        { name: "🤡 Professional Failure", description: "Get caught during robberies 25 times." },
        { name: "📸 Caught in 4K", description: "Get caught during robberies 50 times." },
        { name: "🦝 Bandit", description: "Complete 25 successful robberies." },
        { name: "🎭 Highway Robber", description: "Complete 50 successful robberies." },
        { name: "👑 Crime Lord", description: "Complete 100 successful robberies." },
        { name: "💰 Petty Thief", description: "Steal a total of 1,000 TC in robberies." },
        { name: "💸 Sticky Fingers", description: "Steal a total of 10,000 TC in robberies." },
        { name: "🤑 Master Thief", description: "Steal a total of 50,000 TC in robberies." },
        { name: "👑 Kingpin", description: "Steal a total of 100,000 TC in robberies." },

        { name: "🎣 First Catch", description: "Catch your first fish." },
        { name: "🐠 Fisherman", description: "Catch 100 fish." },
        { name: "🦈 Deep Sea Diver", description: "Catch 500 fish." },
        { name: "👑 Master Angler", description: "Catch a Legendary or Mythic fish." },

        { name: "⛳ First Swing", description: "Play golf once." },
        { name: "🐦 Birdie Hunter", description: "Get 10 birdies." },
        { name: "🦅 Eagle Eye", description: "Get 10 eagles." },
        { name: "🎯 Ace", description: "Get a hole-in-one." },
        { name: "🏌️ Weekend Golfer", description: "Play 100 golf rounds." },
        { name: "👑 Golf Legend", description: "Hit a Legendary Shot." },

        { name: "🎲 First Gamble", description: "Complete your first gamble." },
        { name: "💎 Casino King", description: "Win 100 gambles." },
        { name: "💀 Degenerate", description: "Lose 200 gambles." },
        { name: "🪙 Teo Jackpot", description: "Hit the slot jackpot or the crime jackpot." },
        { name: "🎰 Slot Addict", description: "Play the slots 100 times." },

        { name: "🃏 Card Shark", description: "Win 10 Texas Hold 'Em hands." },
        { name: "🎰 River Rat", description: "Win a Hold 'Em hand after being behind at the turn." },
        { name: "💰 High Roller", description: "Wager at least 10,000 TC in Texas Hold 'Em." },
        { name: "🔥 Hot Streak", description: "Win 5 Texas Hold 'Em hands in a row." },
        { name: "👑 Poker King", description: "Make a Full House in Texas Hold 'Em." },
        { name: "💎 Royal Blood", description: "Make a Royal Flush in Texas Hold 'Em." },

        { name: "🃏 First Hand", description: "Start a Blackjack hand." },
        { name: "🎲 Card Counter", description: "Win 25 Blackjack hands." },
        { name: "💰 Casino Favorite", description: "Get 10 natural Blackjacks." },
        { name: "⭐ Lucky Seven", description: "Draw three sevens in Blackjack." },
        { name: "👑 House Destroyer", description: "Win 100 Blackjack hands." },

        { name: "🎰 Gambling Addict", description: "Lose 10,000 TC total in gambles." },
        { name: "💸 Financially Responsiblen't", description: "Go broke from a gambling loss 5 times." },
        { name: "📉 Market Crash", description: "Lose 50,000 TC total in gambles." },
        { name: "🤡 All In Andy", description: "Lose an all-in wager." },
        { name: "☠️ Speedrun Bankruptcy", description: "Go from at least 10,000 TC to 0 in under an hour." },
        { name: "🐌 Slug Economics", description: "Lose money on 10 consecutive UTC calendar days." }
    ];

    const header = `🏆 ${message.author.username}'s Achievements\n\n`;
    const pages = [];
    let page = header;

    for (const achievement of allAchievements) {
        const status = unlocked.includes(achievement.name) ? "✅" : "❌";
        const line = `${status} **${achievement.name}** — ${achievement.description}\n`;

        if (page.length + line.length > 1800) {
            pages.push(page);
            page = "🏆 Achievements (continued)\n\n";
        }

        page += line;
    }

    pages.push(`${page}\n✅ = Unlocked | ❌ = Locked`);
    await message.reply(pages[0]);
    for (const nextPage of pages.slice(1)) {
        await message.channel.send(nextPage);
    }
}

if (message.content === "!profile") {
    const userId = message.author.id;

    try {
        const balance = getBalance(userId, message.channel);
        const achievements = achievementData[userId] || [];
        const stats = getStats(userId);
        const user = loadBalances()[userId];
        const globalProgress = getLevelProgress(stats.globalXp);
        const fishingProgress = getLevelProgress(stats.fishingXp);
        const gamblingProgress = getLevelProgress(stats.gamblingXp);
        const crimeProgress = getLevelProgress(stats.crimeXp);
        const card = await generateProfileCard({
            user,
            username: message.author.username,
            avatarUrl: message.author.displayAvatarURL({
                extension: "png",
                size: 512
            }),
            balance,
            achievementCount: achievements.length,
            stats
        });

        return message.reply({
            content:
                `👤 **${message.author.username}**\n` +
                `⭐ **Global Level ${globalProgress.level}**\n` +
                `XP: ${globalProgress.xpIntoLevel} / ${globalProgress.xpRequired}\n` +
                `🎣 Fishing: Level ${fishingProgress.level} — ${fishingProgress.xpIntoLevel} / ${fishingProgress.xpRequired} XP\n` +
                `🎲 Gambling: Level ${gamblingProgress.level} — ${gamblingProgress.xpIntoLevel} / ${gamblingProgress.xpRequired} XP\n` +
                `🦹 Crime: Level ${crimeProgress.level} — ${crimeProgress.xpIntoLevel} / ${crimeProgress.xpRequired} XP\n` +
                `💰 Balance: ${balance.toLocaleString()} TC · 🏆 Achievements: ${achievements.length}`,
            files: [
                new AttachmentBuilder(card, { name: "profile.png" })
            ]
        });
    } catch (error) {
        console.error("Failed to generate profile card:", error);
        return message.reply("❌ Could not generate your profile card right now.");
    }
}

}); // closes client.on("messageCreate")

client.login(process.env.TOKEN);
