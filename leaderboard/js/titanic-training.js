import { toInt, thousandSeperator, getStrAmount, getPilotRankByLevel, getLeaderboardPoints } from '/warrobots-calculator-beta/js/data-helper.js?v=1.18.12-beta';
import { resetInputs, updateNumberInput, handleTotalSummaryElement } from '/warrobots-calculator-beta/js/input-helper.js?v=1.18.12-beta';
import { applyUpgradeDiscountPercentage, calculateTotalTitanDeployPoints } from '/warrobots-calculator-beta/js/modifier-helper.js?v=1.18.12-beta';

function updateInputValue(eventType, inputId) {
    updateNumberInput(eventType, inputId, syncData);
}

function syncData() {
    const inputUpgradeDiscountPercentage = document.getElementById('inputUpgradeDiscountPercentage');
    const inputExperienceBoostPercentage = document.getElementById('inputExperienceBoostPercentage');
    const inputCurrentPoints = document.getElementById('inputCurrentPoints');
    const inputTotalTitanDeployments = document.getElementById('inputTotalTitanDeployments');
    let inputQuantity, spanExperienceAmount, spanPlatinumAmount, spanMemoriumAmount, spanUpgradeTokens, spanPoints;
    let upgradeDiscountPercentage = 0, experienceBoostPercentage = 0;
    let quantity = 0, experienceAmount = 0, platinumAmount = 0, memoriumAmount = 0, upgradeTokens = 0, points = 0;
    let totalQuantity = 0, totalMemoriumAmount = 0, totalPlatinumAmount = 0, totalUpgradeTokens = 0;
    let totalPlatinumAmountSaved = 0, totalMemoriumAmountSaved = 0, totalUpgradeTokensSaved = 0;
    let totalPoints = 0, currentPoints = 0, totalTitanDeploymentPoints = 0;
    let i, j, k;

    upgradeDiscountPercentage = Math.abs(toInt(inputUpgradeDiscountPercentage.value));
    experienceBoostPercentage = Math.abs(toInt(inputExperienceBoostPercentage.value));

    for (i = 0; i < DS_TITANIC_TRAINING.length; i++) {
        for (j = 0; j < DS_TITANIC_TRAINING[i].length; j++) {
            if (DS_TITANIC_TRAINING[i][j].upgradeCost === false) {
                continue;
            }

            // For tracking the XP Boost costs.
            if (i === 0) {
                for (k = DS_TITANIC_TRAINING[i][j].fromLevel; k <= DS_TITANIC_TRAINING[i][j].toLevel; k++) {
                    inputQuantity = document.getElementById(`inputQuantity${TYPES[i]}_${j}_${k}`);
                    quantity = toInt(inputQuantity.value);
                    totalQuantity += quantity;

                    spanExperienceAmount = document.getElementById(`spanExperienceAmount${TYPES[i]}_${j}_${k}`);
                    experienceAmount = DS_TITANIC_TRAINING[i][j].xp * quantity;
                    spanExperienceAmount.textContent = getStrAmount(experienceAmount);
                    spanExperienceAmount.parentElement.title = thousandSeperator(experienceAmount, ' ') + ' XP';

                    if (DS_TITANIC_TRAINING[i][j].upgradeCost.currency === 'Platinum') {
                        spanPlatinumAmount = document.getElementById(`spanPlatinumAmount${TYPES[i]}_${j}_${k}`);
                        if (DS_TITANIC_TRAINING[i][j].upgradeCost.discountable === true) {
                            platinumAmount = applyUpgradeDiscountPercentage(experienceBoostPercentage, DS_TITANIC_TRAINING[i][j].upgradeCost.value, 1) * quantity;

                            if (experienceBoostPercentage > 0) {
                                totalPlatinumAmountSaved += (DS_TITANIC_TRAINING[i][j].upgradeCost.value * quantity) - platinumAmount;
                            }
                        }
                        else {
                            platinumAmount = DS_TITANIC_TRAINING[i][j].upgradeCost.value * quantity;
                        }
                        spanPlatinumAmount.textContent = getStrAmount(platinumAmount);
                        spanPlatinumAmount.parentElement.title = thousandSeperator(platinumAmount, ' ') + ' Platinum';
                        totalPlatinumAmount += platinumAmount;
                    }

                    spanPoints = document.getElementById(`spanPoints${TYPES[i]}_${j}_${k}`);
                    points = getLeaderboardPoints({
                        name: 'TitanicTraining',
                        type: TYPES[i].charAt(0).toLowerCase() + TYPES[i].slice(1)
                    }, {
                        level: k
                    }) * quantity;
                    spanPoints.textContent = getStrAmount(points);
                    spanPoints.parentElement.title = thousandSeperator(points, ' ') + ' Points';
                    totalPoints += points;
                }
            }
            else {
                inputQuantity = document.getElementById(`inputQuantity${TYPES[i]}_${j}`);
                quantity = toInt(inputQuantity.value);
                totalQuantity += quantity;

                if (DS_TITANIC_TRAINING[i][j].upgradeCost.currency === 'Memorium') {
                    spanMemoriumAmount = document.getElementById(`spanMemoriumAmount${TYPES[i]}_${j}`);
                    if (DS_TITANIC_TRAINING[i][j].upgradeCost.discountable === true) {
                        memoriumAmount = applyUpgradeDiscountPercentage(upgradeDiscountPercentage, DS_TITANIC_TRAINING[i][j].upgradeCost.value, 1) * quantity;

                        if (upgradeDiscountPercentage > 0) {
                            totalMemoriumAmountSaved += (DS_TITANIC_TRAINING[i][j].upgradeCost.value * quantity) - memoriumAmount;
                        }
                    }
                    else {
                        memoriumAmount = DS_TITANIC_TRAINING[i][j].upgradeCost.value * quantity;
                    }
                    spanMemoriumAmount.textContent = getStrAmount(memoriumAmount);
                    spanMemoriumAmount.parentElement.title = thousandSeperator(memoriumAmount, ' ') + ' Memorium';
                    totalMemoriumAmount += memoriumAmount;
                }
                if (DS_TITANIC_TRAINING[i][j].upgradeCost.currency === 'UpgradeToken') {
                    spanUpgradeTokens = document.getElementById(`spanUpgradeTokens${TYPES[i]}_${j}`);
                    if (DS_TITANIC_TRAINING[i][j].upgradeCost.discountable === true) {
                        upgradeTokens = applyUpgradeDiscountPercentage(upgradeDiscountPercentage, DS_TITANIC_TRAINING[i][j].upgradeCost.value, 1) * quantity;

                        if (upgradeDiscountPercentage > 0) {
                            totalUpgradeTokensSaved += (DS_TITANIC_TRAINING[i][j].upgradeCost.value * quantity) - upgradeTokens;
                        }
                    }
                    else {
                        upgradeTokens = DS_TITANIC_TRAINING[i][j].upgradeCost.value * quantity;
                    }
                    spanUpgradeTokens.textContent = getStrAmount(upgradeTokens);
                    spanUpgradeTokens.parentElement.title = thousandSeperator(upgradeTokens, ' ') + ' Upgrade Tokens';
                    totalUpgradeTokens += upgradeTokens;
                }

                spanPoints = document.getElementById(`spanPoints${TYPES[i]}_${j}`);
                points = getLeaderboardPoints({
                    name: 'TitanicTraining',
                    type: TYPES[i].charAt(0).toLowerCase() + TYPES[i].slice(1)
                }, i === 1 ? {
                    level: DS_TITANIC_TRAINING[i][j].level
                } : {
                    tier: DS_TITANIC_TRAINING[i][j].tier
                }) * quantity;
                spanPoints.textContent = getStrAmount(points);
                spanPoints.parentElement.title = thousandSeperator(points, ' ') + ' Points';
                totalPoints += points;
            }
        }
    }
    currentPoints = toInt(inputCurrentPoints.value);
    totalTitanDeploymentPoints = calculateTotalTitanDeployPoints(toInt(inputTotalTitanDeployments.value));
    totalPoints += currentPoints + totalTitanDeploymentPoints;

    handleTotalSummaryElement('totalQuantity', totalQuantity, 1);
    handleTotalSummaryElement('totalPlatinumAmount', totalPlatinumAmount, 1, ' Platinum', {
        totalValueSaved: totalPlatinumAmountSaved,
        discountPercentage: experienceBoostPercentage
    });
    handleTotalSummaryElement('totalMemoriumAmount', totalMemoriumAmount, 1, ' Memorium', {
        totalValueSaved: totalMemoriumAmountSaved,
        discountPercentage: upgradeDiscountPercentage
    });
    handleTotalSummaryElement('totalUpgradeTokens', totalUpgradeTokens, 1, ' Upgrade Tokens', {
        totalValueSaved: totalUpgradeTokensSaved,
        discountPercentage: upgradeDiscountPercentage
    });
    handleTotalSummaryElement('totalPoints', totalPoints, 1, ' Points');
}

function resetModifiers() {
    resetInputs([
        '#inputUpgradeDiscountPercentage', '#inputExperienceBoostPercentage',
        '#inputCurrentPoints', '#inputTotalTitanDeployments'
    ], 0, syncData);
}

function getContainerIdByTypeIndex(index) {
    return `container${TYPES[index]}Costs`;
}

function resetUpgrades(index) {
    resetInputs([`#${getContainerIdByTypeIndex(index)} .quantities`], 0, syncData);
}

function presetUpgrades(index, type) {
    let inputQuantity;
    let quantity = 0;
    let i, j, k;

    for (i = 0; i < DS_TITANIC_TRAINING.length; i++) {
        for (j = 0; j < DS_TITANIC_TRAINING[i].length; j++) {
            if (DS_TITANIC_TRAINING[i][j].upgradeCost === false) {
                continue;
            }

            if (index === 0 && i === 0) {
                for (k = DS_TITANIC_TRAINING[i][j].fromLevel; k <= DS_TITANIC_TRAINING[i][j].toLevel; k++) {
                    if (type === 0 && (!(k >= 1 && k <= 10))) {
                        continue;
                    }
                    else if (type === 1 && (!(k >= 11 && k <= 20))) {
                        continue;
                    }
                    else if (type === 2 && (!(k >= 21 && k <= 30))) {
                        continue;
                    }
                    else if (type === 3 && (!(k >= 31 && k <= 40))) {
                        continue;
                    }
                    else if (type === 4 && (!(k >= 41 && k <= 50))) {
                        continue;
                    }
                    else if (type === 5 && (!(k >= 51 && k <= 60))) {
                        continue;
                    }
                    else if (type === 6 && (!(k >= 61 && k <= 70))) {
                        continue;
                    }
                    else if (type === 7 && (!(k >= 71 && k <= 80))) {
                        continue;
                    }
                    else if (type === 8 && (!(k >= 81 && k <= 90))) {
                        continue;
                    }
                    else if (type === 9 && (!(k >= 91 && k <= 100))) {
                        continue;
                    }

                    inputQuantity = document.getElementById(`inputQuantity${TYPES[i]}_${j}_${k}`);
                    quantity = toInt(inputQuantity.value);
                    inputQuantity.value = ++quantity;
                }

                k = 0;
            }
            else if (index === i) {
                inputQuantity = document.getElementById(`inputQuantity${TYPES[i]}_${j}`);
                quantity = toInt(inputQuantity.value);
                inputQuantity.value = ++quantity;
            }
        }
    }

    syncData();
}

function init() {
    const containers = [];
    const containerInnerHTMLs = [];
    let i, j, k;

    for (i = 0; i < TYPES.length; i++) {
        containers.push(document.getElementById(getContainerIdByTypeIndex(i)));
        containerInnerHTMLs.push('');
    }

    for (i = 0; i < DS_TITANIC_TRAINING.length; i++) {
        for (j = 0; j < DS_TITANIC_TRAINING[i].length; j++) {
            if (DS_TITANIC_TRAINING[i][j].upgradeCost === false) {
                continue;
            }

            // Pilot Experience Boost Costs.
            if (i === 0) {
                for (k = DS_TITANIC_TRAINING[i][j].fromLevel; k <= DS_TITANIC_TRAINING[i][j].toLevel; k++) {
                    containerInnerHTMLs[i] += '<div class="col-md-6">' +
                        '<div class="item">' + '<div class="row align-items-center">' +
                        `<div class="col"><div class="item-title">Rank ${getPilotRankByLevel(k)}: Level ${k}</div>` +
                        '</div>' +
                        '<div class="col">' +
                        '<div class="input-group">' +
                        `<button type="button" class="btn btn-danger btn-decrement" data-wc-target="inputQuantity${TYPES[i]}_${j}_${k}">-</button>` +
                        `<input id="inputQuantity${TYPES[i]}_${j}_${k}" type="number" class="form-control quantities sync-data" min="0" value="0">` +
                        `<button type="button" class="btn btn-success btn-increment" data-wc-target="inputQuantity${TYPES[i]}_${j}_${k}">+</button>` +
                        '</div>' +
                        '</div>' +
                        '<div class="col-12">' +
                        '<div class="d-flex flex-wrap gap-1 mt-2">' +
                        `<span class="badge bg-light text-dark border" title="0 XP">XP: <span id="spanExperienceAmount${TYPES[i]}_${j}_${k}" class="experience-amount">0</span></span>` +
                        `<span class="badge bg-light text-dark border" title="0 Platinum">Platinum: <span id="spanPlatinumAmount${TYPES[i]}_${j}_${k}" class="platinum-amount">0</span></span>` +
                        `<span class="badge bg-light text-dark border" title="0 Points">Points: <span id="spanPoints${TYPES[i]}_${j}_${k}" class="points">0</span></span>` +
                        '</div>' +
                        '</div>' +
                        '</div>' +
                        '</div>' +
                        '</div>';
                }

                k = 0;
            }
            // Pilot Rank Promotion Costs.
            else if (i === 1) {
                containerInnerHTMLs[i] += '<div class="col-md-6">' +
                    '<div class="item">' + '<div class="row align-items-center">' +
                    `<div class="col"><div class="item-title">Rank ${getPilotRankByLevel(DS_TITANIC_TRAINING[i][j].level)}: Level ${DS_TITANIC_TRAINING[i][j].level}</div>` +
                    '</div>' +
                    '<div class="col">' +
                    '<div class="input-group">' +
                    `<button type="button" class="btn btn-danger btn-decrement" data-wc-target="inputQuantity${TYPES[i]}_${j}">-</button>` +
                    `<input id="inputQuantity${TYPES[i]}_${j}" type="number" class="form-control quantities sync-data" min="0" value="0">` +
                    `<button type="button" class="btn btn-success btn-increment" data-wc-target="inputQuantity${TYPES[i]}_${j}">+</button>` +
                    '</div>' +
                    '</div>' +
                    '<div class="col-12">' +
                    '<div class="d-flex flex-wrap gap-1 mt-2">' +
                    `<span class="badge bg-light text-dark border" title="0 Memorium">Memorium: <span id="spanMemoriumAmount${TYPES[i]}_${j}" class="memorium-amount">0</span></span>` +
                    `<span class="badge bg-light text-dark border" title="0 Upgrade Tokens">Upgrade Tokens: <span id="spanUpgradeTokens${TYPES[i]}_${j}" class="upgrade-tokens">0</span></span>` +
                    `<span class="badge bg-light text-dark border" title="0 Points">Points: <span id="spanPoints${TYPES[i]}_${j}" class="points">0</span></span>` +
                    '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>';
            }
            // Pilot Skill Tier Upgrade Costs.
            else {
                containerInnerHTMLs[i] += '<div class="col-md-6">' +
                    '<div class="item">' + '<div class="row align-items-center">' +
                    `<div class="col"><div class="item-title">Tier ${DS_TITANIC_TRAINING[i][j].tier}</div>` +
                    '</div>' +
                    '<div class="col">' +
                    '<div class="input-group">' +
                    `<button type="button" class="btn btn-danger btn-decrement" data-wc-target="inputQuantity${TYPES[i]}_${j}">-</button>` +
                    `<input id="inputQuantity${TYPES[i]}_${j}" type="number" class="form-control quantities sync-data" min="0" value="0">` +
                    `<button type="button" class="btn btn-success btn-increment" data-wc-target="inputQuantity${TYPES[i]}_${j}">+</button>` +
                    '</div>' +
                    '</div>' +
                    '<div class="col-12">' +
                    '<div class="d-flex flex-wrap gap-1 mt-2">' +
                    `<span class="badge bg-light text-dark border" title="0 Memorium">Memorium: <span id="spanMemoriumAmount${TYPES[i]}_${j}" class="memorium-amount">0</span></span>` +
                    `<span class="badge bg-light text-dark border" title="0 Points">Points: <span id="spanPoints${TYPES[i]}_${j}" class="points">0</span></span>` +
                    '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>';
            }
        }
    }

    for (i = 0; i < containers.length; i++) {
        containers[i].innerHTML = containerInnerHTMLs[i];
    }

    // Set click event listener.
    document.getElementById('mainContainer').addEventListener('click', (e) => {
        if (e.target.matches('#buttonResetModifiers')) {
            resetModifiers();
        }
        else if (e.target.matches('.dropdown-item')) {
            resetInputs(['#' + e.target.dataset.parent], toInt(e.target.dataset.value), syncData);
        }
        else if (e.target.matches('#buttonResetPilotExperienceBoostCosts')) {
            resetUpgrades(0);
        }
        else if (e.target.matches('#buttonResetPilotRankPromotionCosts')) {
            resetUpgrades(1);
        }
        else if (e.target.matches('#buttonResetPilotSkillTierUpgradeCosts')) {
            resetUpgrades(2);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_0')) {
            presetUpgrades(0, 0);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_1')) {
            presetUpgrades(0, 1);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_2')) {
            presetUpgrades(0, 2);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_3')) {
            presetUpgrades(0, 3);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_4')) {
            presetUpgrades(0, 4);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_5')) {
            presetUpgrades(0, 5);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_6')) {
            presetUpgrades(0, 6);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_7')) {
            presetUpgrades(0, 7);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_8')) {
            presetUpgrades(0, 8);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_9')) {
            presetUpgrades(0, 9);
        }
        else if (e.target.matches('#buttonPresetPilotExperienceBoostCosts_10')) {
            presetUpgrades(0, 10);
        }
        else if (e.target.matches('#buttonPresetPilotRankPromotionCosts')) {
            presetUpgrades(1, 0);
        }
        else if (e.target.matches('#buttonPresetPilotSkillTierUpgradeCosts')) {
            presetUpgrades(2, 0);
        }
        else if (e.target.matches('.btn-decrement')) {
            updateInputValue('-', e.target.dataset.wcTarget);
        }
        else if (e.target.matches('.btn-increment')) {
            updateInputValue('+', e.target.dataset.wcTarget);
        }
    });
    // Set input event listener.
    document.getElementById('mainContainer').addEventListener('input', (e) => {
        if (e.target.matches('.sync-data')) {
            // Minimum value is 0.
            if (e.target.value < 0) {
                e.target.value = 0;
            }
            syncData();
        }
    });

    const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
    const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl));

    syncData();
}

const TYPES = [
    'PilotExperienceBoost', 'PilotRankPromotion',
    'PilotSkillTierUpgrade'
];
const DS_TITANIC_TRAINING = [
    DS_TITAN_EXPERIENCE_BOOST_COSTS, DS_TITAN_PILOT_RANK_PROMOTION_COSTS,
    DS_TITAN_PILOT_SKILL_TIER_UPGRADE_COSTS
];

init();