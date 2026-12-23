import { toInt, thousandSeperator, getStrLevel, getStrAmount, getStrDuration, getLeaderboardPoints } from '/warrobots-calculator-beta/js/data-helper.js?v=1.19.4-beta';
import { resetInputs, updateNumberInput, handleTotalSummaryElement, shareLink, importInputsFromUrl } from '/warrobots-calculator-beta/js/input-helper.js?v=1.19.4-beta';
import { applyUpgradeDiscountPercentage, calculateTotalTitanDeployPoints } from '/warrobots-calculator-beta/js/modifier-helper.js?v=1.19.4-beta';

function syncData() {
    const inputUpgradeDiscountPercentage = document.getElementById('inputUpgradeDiscountPercentage');
    const inputCurrentPoints = document.getElementById('inputCurrentPoints');
    const inputTotalTitanDeployments = document.getElementById('inputTotalTitanDeployments');
    let inputQuantity, spanSilverAmount, spanGoldAmount, spanUpgradeDuration, spanUpgradeTokens, spanPoints;
    let upgradeDiscountPercentage = 0;
    let quantity = 0, silverAmount = 0, goldAmount = 0, upgradeDuration = 0, upgradeTokens = 0, points = 0;
    let totalQuantity = 0, totalSilverAmount = 0, totalGoldAmount = 0, totalUpgradeDuration = 0, totalUpgradeTokens = 0;
    let totalSilverAmountSaved = 0, totalGoldAmountSaved = 0;
    let totalPoints = 0, currentPoints = 0, totalTitanDeploymentPoints = 0;
    let i, j, k;

    upgradeDiscountPercentage = Math.abs(toInt(inputUpgradeDiscountPercentage.value));

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            if (DS_MAIN[i][j].upgradeCost === false) {
                continue;
            }

            inputQuantity = document.getElementById(`inputQuantity${TYPES[i]}_${j}`);
            quantity = toInt(inputQuantity.value);
            totalQuantity += quantity;

            // Upgrade Cost.
            if (DS_MAIN[i][j].upgradeCost.currency === 'Silver') {
                spanSilverAmount = document.getElementById(`spanSilverAmount${TYPES[i]}_${j}`);
                silverAmount = applyUpgradeDiscountPercentage(upgradeDiscountPercentage, DS_MAIN[i][j].upgradeCost.value) * quantity;
                spanSilverAmount.textContent = getStrAmount(silverAmount);
                spanSilverAmount.parentElement.title = thousandSeperator(silverAmount, ' ') + ' Silver';
                totalSilverAmount += silverAmount;
                if (upgradeDiscountPercentage > 0) {
                    totalSilverAmountSaved += (DS_MAIN[i][j].upgradeCost.value * quantity) - silverAmount;
                }
            }
            else if (DS_MAIN[i][j].upgradeCost.currency === 'Gold') {
                spanGoldAmount = document.getElementById(`spanGoldAmount${TYPES[i]}_${j}`);
                // Gold amount for enhancing to MK2 is discountable.
                goldAmount = applyUpgradeDiscountPercentage(upgradeDiscountPercentage, DS_MAIN[i][j].upgradeCost.value) * quantity;
                spanGoldAmount.textContent = 'Gold (Promotion): ' + getStrAmount(goldAmount);
                spanGoldAmount.title = thousandSeperator(goldAmount, ' ') + ' Gold';
                totalGoldAmount += goldAmount;
                if (upgradeDiscountPercentage > 0) {
                    totalGoldAmountSaved += (DS_MAIN[i][j].upgradeCost.value * quantity) - goldAmount;
                }
            }
            else if (DS_MAIN[i][j].upgradeCost.currency === 'UpgradeToken') {
                spanUpgradeTokens = document.getElementById(`spanUpgradeTokens${TYPES[i]}_${j}`);
                upgradeTokens = DS_MAIN[i][j].upgradeCost.value * quantity;
                spanUpgradeTokens.textContent = getStrAmount(upgradeTokens);
                spanUpgradeTokens.parentElement.title = thousandSeperator(upgradeTokens, ' ') + ' Upgrade Tokens';
                totalUpgradeTokens += upgradeTokens;
            }
            // Upgrade Duration.
            if (DS_MAIN[i][j].upgradeDurationSeconds > 0) {
                spanUpgradeDuration = document.getElementById(`spanUpgradeDuration${TYPES[i]}_${j}`);
                upgradeDuration = DS_MAIN[i][j].upgradeDurationSeconds * quantity;
                spanUpgradeDuration.textContent = getStrDuration(upgradeDuration);
                totalUpgradeDuration += upgradeDuration;
            }
            // Instant Upgrade.
            if (Array.isArray(DS_MAIN[i][j].instantUpgradeCost)) {
                for (k = 0; k < DS_MAIN[i][j].instantUpgradeCost.length; k++) {
                    if (DS_MAIN[i][j].instantUpgradeCost[k].currency === 'Gold') {
                        spanGoldAmount = document.getElementById(`spanGoldAmount${TYPES[i]}_${j}`);
                        goldAmount = DS_MAIN[i][j].instantUpgradeCost[k].value * quantity;
                        spanGoldAmount.textContent = 'Gold (Instant Upgrade): ' + getStrAmount(goldAmount);
                        spanGoldAmount.title = thousandSeperator(goldAmount, ' ') + ' Gold';
                        totalGoldAmount += goldAmount;
                    }
                }
            }

            spanPoints = document.getElementById(`spanPoints${TYPES[i]}_${j}`);
            points = getLeaderboardPoints({
                name: 'FightToTheDeath',
                type: TYPES[i].charAt(0).toLowerCase() + TYPES[i].slice(1)
            }, {
                mark: DS_MAIN[i][j].mark,
                level: DS_MAIN[i][j].level
            }) * quantity;
            spanPoints.textContent = getStrAmount(points);
            spanPoints.parentElement.title = thousandSeperator(points, ' ') + ' Points';
            totalPoints += points;
        }
    }
    currentPoints = toInt(inputCurrentPoints.value);
    totalTitanDeploymentPoints = calculateTotalTitanDeployPoints(toInt(inputTotalTitanDeployments.value));
    totalPoints += currentPoints + totalTitanDeploymentPoints;

    handleTotalSummaryElement('totalQuantity', totalQuantity, 1);
    handleTotalSummaryElement('totalSilverAmount', totalSilverAmount, 1, ' Silver', {
        totalValueSaved: totalSilverAmountSaved,
        discountPercentage: upgradeDiscountPercentage
    });
    handleTotalSummaryElement('totalGoldAmount', totalGoldAmount, 1, ' Gold', {
        totalValueSaved: totalGoldAmountSaved,
        discountPercentage: upgradeDiscountPercentage
    });
    handleTotalSummaryElement('totalUpgradeTokens', totalUpgradeTokens, 1, ' Upgrade Tokens');
    handleTotalSummaryElement('totalUpgradeDuration', totalUpgradeDuration, 2);
    handleTotalSummaryElement('totalPoints', totalPoints, 1, ' Points');
}

function updateInputValue(eventType, inputId) {
    updateNumberInput(eventType, inputId, syncData);
}

function initContainers() {
    const containers = [];
    const containerInnerHTMLs = [];
    let hasSilver, hasGoldPromotion, hasUpgradeToken, hasGoldInstantUpgrade, hasUpgradeDuration;
    let i, j, k;

    for (i = 0; i < TYPES.length; i++) {
        containers.push(document.getElementById(`container${TYPES[i]}Upgrades`));
        containerInnerHTMLs.push('');
    }

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            if (DS_MAIN[i][j].upgradeCost === false) {
                continue;
            }

            hasSilver = DS_MAIN[i][j].upgradeCost.currency === 'Silver' ? true : false;
            hasGoldPromotion = DS_MAIN[i][j].upgradeCost.currency === 'Gold' ? true : false;
            hasUpgradeToken = DS_MAIN[i][j].upgradeCost.currency === 'UpgradeToken' ? true : false;
            hasUpgradeDuration = DS_MAIN[i][j].upgradeDurationSeconds > 0 ? true : false;
            hasGoldInstantUpgrade = false;
            for (k = 0; k < DS_MAIN[i][j].instantUpgradeCost.length; k++) {
                if (DS_MAIN[i][j].instantUpgradeCost[k].currency === 'Gold') {
                    hasGoldInstantUpgrade = true;
                    break;
                }
            }

            containerInnerHTMLs[i] += '<div class="col-md-6">' +
                '<div class="item">' + '<div class="row align-items-center">' +
                `<div class="col"><div class="item-title">${getStrLevel(DS_MAIN[i][j].mark, DS_MAIN[i][j].level)}</div>` +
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
                (hasSilver ? `<span class="badge bg-light text-dark border" title="0 Silver">Silver: <span id="spanSilverAmount${TYPES[i]}_${j}" class="silver-amount">0</span></span>` : '') +
                (hasGoldPromotion ? `<span id="spanGoldAmount${TYPES[i]}_${j}" class="badge bg-light text-dark border gold-amount" title="0 Gold">Gold (Promotion): 0</span>` : '') +
                (hasUpgradeToken ? `<span class="badge bg-light text-dark border" title="0 Upgrade Tokens">Upgrade Tokens: <span id="spanUpgradeTokens${TYPES[i]}_${j}" class="upgrade-tokens">0</span></span>` : '') +
                (hasUpgradeDuration ? `<span class="badge bg-light text-dark border">Upgrade Duration: <span id="spanUpgradeDuration${TYPES[i]}_${j}" class="upgrade-duration">0</span></span>` : '') +
                (hasGoldInstantUpgrade ? `<span id="spanGoldAmount${TYPES[i]}_${j}" class="badge bg-light text-dark border gold-amount" title="0 Gold">Gold (Instant Upgrade): 0</span>` : '') +
                `<span class="badge bg-light text-dark border" title="0 Points">Points: <span id="spanPoints${TYPES[i]}_${j}" class="points">0</span></span>` +
                '</div>' +
                '</div>' +
                '</div>' +
                '</div>' +
                '</div>';
        }
    }

    for (i = 0; i < containers.length; i++) {
        containers[i].innerHTML = containerInnerHTMLs[i];
    }
}

function resetModifiers() {
    resetInputs([
        '#inputUpgradeDiscountPercentage', '#inputCurrentPoints',
        '#inputTotalTitanDeployments'
    ], 0, syncData);
}

function resetUpgrades(index) {
    resetInputs([`#container${TYPES[index]}Upgrades .quantities`], 0, syncData);
}

function presetUpgrades(index, type) {
    let inputQuantity;
    let quantity = 0;
    let i;

    for (i = 0; i < DS_MAIN[index].length; i++) {
        if (DS_MAIN[index][i].upgradeCost === false) {
            continue;
        }

        // MK1 to MK2.
        if (type === 0) {
            // Skip MK2 : Level 0 above.
            if (DS_MAIN[index][i].mark === 2 && DS_MAIN[index][i].level > 0) {
                continue;
            }
            // Skip all MK3.
            else if (DS_MAIN[index][i].mark === 3) {
                continue;
            }
        }
        // MK2 to MK3.
        else {
            // Skip all MK1.
            if (DS_MAIN[index][i].mark === 1) {
                continue;
            }
            // Skip MK2: Level 0 only.
            else if (DS_MAIN[index][i].mark === 2 && DS_MAIN[index][i].level === 0) {
                continue;
            }
        }

        inputQuantity = document.getElementById(`inputQuantity${TYPES[index]}_${i}`);
        quantity = toInt(inputQuantity.value);
        inputQuantity.value = ++quantity;
    }

    syncData();
}

async function handleMainClick(e) {
    if (e.target.matches('#buttonResetModifiers')) {
        resetModifiers();
    }
    else if (e.target.matches('.dropdown-item')) {
        resetInputs(['#' + e.target.dataset.parent], toInt(e.target.dataset.value), syncData);
    }
    else if (e.target.matches('#buttonResetT4RobotUpgrades')) {
        resetUpgrades(0);
    }
    else if (e.target.matches('#buttonResetT4WeaponUpgrades')) {
        resetUpgrades(1);
    }
    else if (e.target.matches('#buttonResetT3RobotUpgrades')) {
        resetUpgrades(2);
    }
    else if (e.target.matches('#buttonResetT3WeaponUpgrades')) {
        resetUpgrades(3);
    }
    else if (e.target.matches('#buttonPresetT4RobotUpgrades_0')) {
        presetUpgrades(0, 0);
    }
    else if (e.target.matches('#buttonPresetT4RobotUpgrades_1')) {
        presetUpgrades(0, 1);
    }
    else if (e.target.matches('#buttonPresetT4WeaponUpgrades_0')) {
        presetUpgrades(1, 0);
    }
    else if (e.target.matches('#buttonPresetT4WeaponUpgrades_1')) {
        presetUpgrades(1, 1);
    }
    else if (e.target.matches('#buttonPresetT3RobotUpgrades_0')) {
        presetUpgrades(2, 0);
    }
    else if (e.target.matches('#buttonPresetT3RobotUpgrades_1')) {
        presetUpgrades(2, 1);
    }
    else if (e.target.matches('#buttonPresetT3WeaponUpgrades_0')) {
        presetUpgrades(3, 0);
    }
    else if (e.target.matches('#buttonPresetT3WeaponUpgrades_1')) {
        presetUpgrades(3, 1);
    }
    else if (e.target.matches('.btn-decrement')) {
        updateInputValue('-', e.target.dataset.wcTarget);
    }
    else if (e.target.matches('.btn-increment')) {
        updateInputValue('+', e.target.dataset.wcTarget);
    }
    else if (e.target.matches('#shareLink')) {
        await shareLink(e.target);
    }
}

function handleMainInput(e) {
    if (e.target.matches('.sync-data')) {
        // Minimum value is 0.
        if (e.target.value < 0) {
            e.target.value = 0;
        }
        syncData();
    }
}

function setListeners() {
    const mainContainer = document.getElementById('mainContainer');
    mainContainer.removeEventListener('click', handleMainClick);
    mainContainer.removeEventListener('input', handleMainInput);
    mainContainer.addEventListener('click', handleMainClick);
    mainContainer.addEventListener('input', handleMainInput);
}

function handlePopover() {
    const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
    const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl));
}

async function init() {
    initContainers();
    setListeners();
    handlePopover();
    await importInputsFromUrl(syncData);
}

const TYPES = ['T4Robot', 'T4Weapon', 'T3Robot', 'T3Weapon'];
const DS_MAIN = [
    DS_T4_ROBOT_UPGRADES, DS_T4_ROBOT_WEAPON_UPGRADES,
    DS_T3_ROBOT_UPGRADES, DS_T3_ROBOT_WEAPON_UPGRADES
];

init();