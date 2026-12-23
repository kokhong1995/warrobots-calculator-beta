import { toInt, thousandSeperator, getStrAmount, getLeaderboardPoints } from '/warrobots-calculator-beta/js/data-helper.js?v=1.19.4-beta';
import { resetInputs, updateNumberInput, handleTotalSummaryElement, shareLink, importInputsFromUrl } from '/warrobots-calculator-beta/js/input-helper.js?v=1.19.4-beta';
import { applyUpgradeDiscountPercentage, calculateTotalTitanDeployPoints } from '/warrobots-calculator-beta/js/modifier-helper.js?v=1.19.4-beta';

function syncData() {
    const inputUpgradeDiscountPercentage = document.getElementById('inputUpgradeDiscountPercentage');
    const inputCurrentPoints = document.getElementById('inputCurrentPoints');
    const inputTotalTitanDeployments = document.getElementById('inputTotalTitanDeployments');
    let inputQuantity, spanPlatinumAmount, spanPoints;
    let upgradeDiscountPercentage = 0;
    let quantity = 0, platinumAmount = 0, points = 0;
    let totalQuantity = 0, totalPlatinumAmount = 0, totalPlatinumAmountSaved = 0;
    let totalPoints = 0, currentPoints = 0, totalTitanDeploymentPoints = 0;
    let i, j;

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
            if (DS_MAIN[i][j].upgradeCost.currency === 'Platinum') {
                spanPlatinumAmount = document.getElementById(`spanPlatinumAmount${TYPES[i]}_${j}`);
                platinumAmount = applyUpgradeDiscountPercentage(upgradeDiscountPercentage, DS_MAIN[i][j].upgradeCost.value) * quantity;
                spanPlatinumAmount.textContent = getStrAmount(platinumAmount);
                spanPlatinumAmount.parentElement.title = thousandSeperator(platinumAmount, ' ') + ' Platinum';
                totalPlatinumAmount += platinumAmount;
                if (upgradeDiscountPercentage > 0) {
                    totalPlatinumAmountSaved += (DS_MAIN[i][j].upgradeCost.value * quantity) - platinumAmount;
                }
            }

            spanPoints = document.getElementById(`spanPoints${TYPES[i]}_${j}`);
            points = getLeaderboardPoints({
                name: 'TitanicEfforts',
                type: TYPES[i].charAt(0).toLowerCase() + TYPES[i].slice(1)
            }, {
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
    handleTotalSummaryElement('totalPlatinumAmount', totalPlatinumAmount, 1, ' Platinum', {
        totalValueSaved: totalPlatinumAmountSaved,
        discountPercentage: upgradeDiscountPercentage
    });
    handleTotalSummaryElement('totalPoints', totalPoints, 1, ' Points');
}

function updateInputValue(eventType, inputId) {
    updateNumberInput(eventType, inputId, syncData);
}

function initContainers() {
    const containers = [];
    const containerInnerHTMLs = [];
    let i, j;

    for (i = 0; i < TYPES.length; i++) {
        containers.push(document.getElementById(`container${TYPES[i]}Upgrades`));
        containerInnerHTMLs.push('');
    }

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            if (DS_MAIN[i][j].upgradeCost === false) {
                continue;
            }

            containerInnerHTMLs[i] += '<div class="col-md-6">' +
                '<div class="item">' + '<div class="row align-items-center">' +
                `<div class="col"><div class="item-title">Level ${DS_MAIN[i][j].level}</div>` +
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
                `<span class="badge bg-light text-dark border" title="0 Platinum">Platinum: <span id="spanPlatinumAmount${TYPES[i]}_${j}" class="platinum-amount">0</span></span>` +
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

function presetUpgrades(index) {
    let inputQuantity;
    let quantity = 0;
    let i;

    for (i = 0; i < DS_MAIN[index].length; i++) {
        if (DS_MAIN[index][i].upgradeCost === false) {
            continue;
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
    else if (e.target.matches('#buttonResetT4SubsystemUpgrades')) {
        resetUpgrades(0);
    }
    else if (e.target.matches('#buttonResetT4WeaponUpgrades')) {
        resetUpgrades(1);
    }
    else if (e.target.matches('#buttonResetT3SubsystemUpgrades')) {
        resetUpgrades(2);
    }
    else if (e.target.matches('#buttonResetT3WeaponUpgrades')) {
        resetUpgrades(3);
    }
    else if (e.target.matches('#buttonResetT2SubsystemUpgrades')) {
        resetUpgrades(4);
    }
    else if (e.target.matches('#buttonResetT2WeaponUpgrades')) {
        resetUpgrades(5);
    }
    else if (e.target.matches('#buttonPresetT4SubsystemUpgrades_0') ||
        e.target.matches('#buttonPresetT4SubsystemUpgrades_1') ||
        e.target.matches('#buttonPresetT4SubsystemUpgrades_2')) {
        presetUpgrades(0);
    }
    else if (e.target.matches('#buttonPresetT4WeaponUpgrades')) {
        presetUpgrades(1);
    }
    else if (e.target.matches('#buttonPresetT3SubsystemUpgrades_0') ||
        e.target.matches('#buttonPresetT3SubsystemUpgrades_1') ||
        e.target.matches('#buttonPresetT3SubsystemUpgrades_2')) {
        presetUpgrades(2);
    }
    else if (e.target.matches('#buttonPresetT3WeaponUpgrades')) {
        presetUpgrades(3);
    }
    else if (e.target.matches('#buttonPresetT2SubsystemUpgrades_0') ||
        e.target.matches('#buttonPresetT2SubsystemUpgrades_1') ||
        e.target.matches('#buttonPresetT2SubsystemUpgrades_2')) {
        presetUpgrades(4);
    }
    else if (e.target.matches('#buttonPresetT2WeaponUpgrades')) {
        presetUpgrades(5);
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

const TYPES = ['T4Subsystem', 'T4Weapon', 'T3Subsystem', 'T3Weapon', 'T2Subsystem', 'T2Weapon'];
const DS_MAIN = [
    DS_T4_TITAN_SUBSYSTEM_UPGRADES, DS_T4_TITAN_WEAPON_UPGRADES,
    DS_T3_TITAN_SUBSYSTEM_UPGRADES, DS_T3_TITAN_WEAPON_UPGRADES,
    DS_T2_TITAN_SUBSYSTEM_UPGRADES, DS_T2_TITAN_WEAPON_UPGRADES
];

init();