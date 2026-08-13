// This is not actually base minerals, but the list of things we're allowed to sell
const baseMinerals = { H: {}, O: {}, X: {}, U: {}, L: {}, K: {}, Z: {}, battery: {}, power: {}, ops: {}, }
const customConfig = {
    // Configure and rename this to 'config.js'
    randomMarketEvents: false, // Not yet implemented
    randomBoostSales: false,
    randomBoostPrices: { // Set prices to 0 to not sell that tier
        0: 0.25, // Tier 1 boosts
        1: 0.5, // Tier 2 boosts
        2: 1.5 // Tier 3 boosts
    },

    /**
     * Market Types
     * 'fixed' - Prices do not change from the settings below.
     * 'dynamic' - Prices/demand fluctuate based off supply. (Advanced settings at the bottom)
     * 'random' - Prices are random but close to what is set here.
     *
     * NOTES
     * To remove resources set the prices as 0
     */
    marketType: 'dynamic',

    /** Commodity buy prices markup */
    commodityMarkup: 1.25,

    /** Lab compound / boost buy prices markup */
    compoundMarkup: 1.25,

    /** Base minerals sell/buy price ratio */
    marketPriceRatio: 2.0,

    /** Set base (buy) prices, used to calculate commodities, lab compounds, and sell orders */
    // Loosely based on shard2 on 2026-6-8
    basePrices: {
        H: 500,
        O: 150,
        Z: 180,
        L: 80,
        U: 220,
        K: 400,
        X: 1000,
        energy: 10,
        battery: 200,
        metal: 200,
        biomass: 100,
        silicon: 100,
        mist: 300,
        power: 1500,
        ops: 20,
    },

    // Set the base order amounts (These fluctuate in dynamic market types and with the number of player terminals ingame)
    /** Consider this a "per user amount" as it is multiplied by the number of active player terminals */
    sellAmount: 25000,
    /** Consider this a "per user amount" as it is multiplied by the number of active player terminals */
    buyAmount: 50000,
    // Dynamic market settings (Dynamic market is on a NPC terminal room by room basis)
    /** The period in which trading is considered for price changes */
    tradingPeriod: 1000,
    /** ~This amount (some randomness here) triggers market oversaturation, this also automatically scales with terminal count */
    saturationPoint: 2000,

    sellPrices: {},
    buyPrices: {},
}

/** @type {Record<string, { [resourceType: string]: number }>} */
const commodities = {
    "utrium_bar": { "U": 5, "energy": 2 },
    "lemergium_bar": { "L": 5, "energy": 2 },
    "zynthium_bar": { "Z": 5, "energy": 2 },
    "keanium_bar": { "K": 5, "energy": 2 },
    "ghodium_melt": { "U": 5, "L": 5, "K": 5, "Z": 5, "energy": 2 },
    "oxidant": { "O": 5, "energy": 2 },
    "reductant": { "H": 5, "energy": 2 },
    "purifier": { "X": 5, "energy": 2 },
    "composite": { "utrium_bar": 1, "energy": 1, "zynthium_bar": 1 },
    "crystal": { "lemergium_bar": 1, "energy": 7.5, "keanium_bar": 1, "purifier": 1 },
    "liquid": { "oxidant": 1, "energy": 7.5, "reductant": 1, "ghodium_melt": 1 },
    "wire": { "utrium_bar": 1, "energy": 2, "silicon": 5 },
    "switch": { "utrium_bar": 7, "energy": 4, "wire": 8, "oxidant": 19 },
    "transistor": { "energy": 8, "switch": 4, "wire": 15, "reductant": 85 },
    "microchip": { "transistor": 2, "composite": 50, "wire": 117, "purifier": 25, "energy": 16 },
    "circuit": { "microchip": 1, "transistor": 5, "switch": 4, "oxidant": 115, "energy": 32 },
    "device": { "circuit": 1, "microchip": 3, "crystal": 110, "ghodium_melt": 150, "energy": 64 },
    "cell": { "lemergium_bar": 1, "energy": 2, "biomass": 5 },
    "phlegm": { "lemergium_bar": 8, "energy": 4, "cell": 10, "oxidant": 18 },
    "tissue": { "cell": 5, "phlegm": 5, "reductant": 55, "energy": 8 },
    "muscle": { "tissue": 3, "phlegm": 3, "zynthium_bar": 50, "reductant": 50, "energy": 16 },
    "organoid": { "muscle": 1, "tissue": 5, "purifier": 208, "oxidant": 256, "energy": 32 },
    "organism": { "organoid": 1, "liquid": 150, "tissue": 6, "cell": 310, "energy": 64 },
    "alloy": { "zynthium_bar": 1, "energy": 2, "metal": 5 },
    "tube": { "zynthium_bar": 8, "energy": 4, "alloy": 20 },
    "fixtures": { "composite": 20, "alloy": 41, "oxidant": 161, "energy": 8 },
    "frame": { "fixtures": 2, "tube": 4, "reductant": 330, "zynthium_bar": 31, "energy": 16 },
    "hydraulics": { "liquid": 150, "fixtures": 3, "tube": 15, "purifier": 208, "energy": 32 },
    "machine": { "hydraulics": 1, "frame": 2, "fixtures": 3, "tube": 12, "energy": 64 },
    "condensate": { "keanium_bar": 1, "energy": 2, "mist": 5 },
    "concentrate": { "condensate": 10, "keanium_bar": 5, "reductant": 18, "energy": 4 },
    "extract": { "concentrate": 5, "condensate": 15, "oxidant": 30, "energy": 8 },
    "spirit": { "extract": 2, "concentrate": 6, "reductant": 90, "purifier": 20, "energy": 16 },
    "emanation": { "spirit": 2, "extract": 2, "concentrate": 3, "keanium_bar": 112, "energy": 32 },
    "essence": { "emanation": 1, "spirit": 3, "crystal": 110, "ghodium_melt": 150, "energy": 64 }
}

/**
 * Lab compounds (boosts). Each reaction is 1:1 — one unit of each reagent → one unit of product.
 * @see https://docs.screeps.com/resources.html
 * @type {Record<string, { [resourceType: string]: number }>}
 */
const compounds = {
    // Base compounds
    OH: { H: 1, O: 1 },
    ZK: { Z: 1, K: 1 },
    UL: { U: 1, L: 1 },
    G: { ZK: 1, UL: 1 },
    // Tier 1
    UH: { U: 1, H: 1 },
    UO: { U: 1, O: 1 },
    KH: { K: 1, H: 1 },
    KO: { K: 1, O: 1 },
    LH: { L: 1, H: 1 },
    LO: { L: 1, O: 1 },
    ZH: { Z: 1, H: 1 },
    ZO: { Z: 1, O: 1 },
    GH: { G: 1, H: 1 },
    GO: { G: 1, O: 1 },
    // Tier 2
    UH2O: { UH: 1, OH: 1 },
    UHO2: { UO: 1, OH: 1 },
    KH2O: { KH: 1, OH: 1 },
    KHO2: { KO: 1, OH: 1 },
    LH2O: { LH: 1, OH: 1 },
    LHO2: { LO: 1, OH: 1 },
    ZH2O: { ZH: 1, OH: 1 },
    ZHO2: { ZO: 1, OH: 1 },
    GH2O: { GH: 1, OH: 1 },
    GHO2: { GO: 1, OH: 1 },
    // Tier 3
    XUH2O: { UH2O: 1, X: 1 },
    XUHO2: { UHO2: 1, X: 1 },
    XKH2O: { KH2O: 1, X: 1 },
    XKHO2: { KHO2: 1, X: 1 },
    XLH2O: { LH2O: 1, X: 1 },
    XLHO2: { LHO2: 1, X: 1 },
    XZH2O: { ZH2O: 1, X: 1 },
    XZHO2: { ZHO2: 1, X: 1 },
    XGH2O: { GH2O: 1, X: 1 },
    XGHO2: { GHO2: 1, X: 1 },
}

/**
 * @param {Record<string, number>} basePrices
 * @param {number} marketPriceRatio
 * @param {Record<string, number>} buyPrices
 * @returns {Record<string, number>}
 */
function setSellPrices(basePrices, marketPriceRatio, buyPrices) {
    /** @type {Record<string, number>} */
    let sellPrices = {};
    for (let res in baseMinerals) {
        if (!basePrices[res]) { continue; }
        sellPrices[res] = basePrices[res] * marketPriceRatio;
    }
    // Lab compounds: sell at buy price × market ratio (same spread as base minerals)
    for (let compound in compounds) {
        if (!buyPrices[compound]) { continue; }
        sellPrices[compound] = buyPrices[compound] * marketPriceRatio;
    }
    return sellPrices;
}

/**
 * @param {Record<string, number>} basePrices
 * @returns {Record<string, number>}
 */
function setBuyPrices(basePrices) {
    /** @type {Record<string, number>} */
    let buyPrices = {};
    for (let res in basePrices) {
        if (!basePrices[res]) { continue; }
        buyPrices[res] = basePrices[res];
    }
    // Loop thru commodities to set their prices based on ingredient cost
    for (let commodity in commodities) {
        if (buyPrices[commodity] == undefined) {
            buyPrices[commodity] = getRecipePrice(commodity, commodities, basePrices, buyPrices, customConfig.commodityMarkup);
        }
    }
    // Loop thru lab compounds / boosts the same way
    for (let compound in compounds) {
        if (buyPrices[compound] == undefined) {
            buyPrices[compound] = getRecipePrice(compound, compounds, basePrices, buyPrices, customConfig.compoundMarkup);
        }
    }
    return buyPrices;
}

/**
 * Recursively price a product from its recipe ingredients.
 * @param {string} product
 * @param {Record<string, { [resourceType: string]: number }>} recipes
 * @param {Record<string, number>} basePrices
 * @param {Record<string, number>} buyPrices
 * @param {number} markup
 * @returns {number}
 */
function getRecipePrice(product, recipes, basePrices, buyPrices, markup) {
    if (buyPrices[product]) return buyPrices[product];
    buyPrices[product] = 0;
    for (let ingredient in recipes[product]) {
        const amount = recipes[product][ingredient];
        if (buyPrices[ingredient]) {
            buyPrices[product] += buyPrices[ingredient] * amount;
        } else if (recipes[ingredient]) {
            buyPrices[product] += getRecipePrice(ingredient, recipes, basePrices, buyPrices, markup) * amount;
        } else if (basePrices[ingredient]) {
            buyPrices[product] += basePrices[ingredient] * amount;
        }
    }
    buyPrices[product] *= markup;
    return buyPrices[product];
}

customConfig.buyPrices = setBuyPrices(customConfig.basePrices);
customConfig.sellPrices = setSellPrices(customConfig.basePrices, customConfig.marketPriceRatio, customConfig.buyPrices);

module.exports = { settings: customConfig }
