import { toInt, thousandSeperator, getStrLevel, getStrAmount } from '/warrobots-calculator-beta/js/data-helper.js?v=1.19.5-beta';
import { resetInputs, updateNumberInput, handleTotalSummaryElement, shareLink, importInputsFromUrl } from '/warrobots-calculator-beta/js/input-helper.js?v=1.19.5-beta';
import { applyUpgradeDiscountPercentage } from '/warrobots-calculator-beta/js/modifier-helper.js?v=1.19.5-beta';

function syncData() {
    const inputUpgradeDiscountPercentage = document.getElementById('inputUpgradeDiscountPercentage');
    let inputQuantity, spanSilverAmount, spanUpgradeTokens;
    let upgradeDiscountPercentage = 0;
    let quantity = 0, silverAmount = 0, upgradeTokens = 0;
    let totalQuantity = 0, totalSilverAmount = 0, totalUpgradeTokens = 0;
    let totalSilverAmountSaved = 0;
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
            else if (DS_MAIN[i][j].upgradeCost.currency === 'UpgradeToken') {
                spanUpgradeTokens = document.getElementById(`spanUpgradeTokens${TYPES[i]}_${j}`);
                upgradeTokens = DS_MAIN[i][j].upgradeCost.value * quantity;
                spanUpgradeTokens.textContent = getStrAmount(upgradeTokens);
                spanUpgradeTokens.parentElement.title = thousandSeperator(upgradeTokens, ' ') + ' Upgrade Tokens';
                totalUpgradeTokens += upgradeTokens;
            }
        }
    }

    handleTotalSummaryElement('totalQuantity', totalQuantity, 1);
    handleTotalSummaryElement('totalSilverAmount', totalSilverAmount, 1, ' Silver', {
        totalValueSaved: totalSilverAmountSaved,
        discountPercentage: upgradeDiscountPercentage
    });
    handleTotalSummaryElement('totalUpgradeTokens', totalUpgradeTokens, 1, ' Upgrade Tokens');
}

function updateInputValue(eventType, inputId) {
    updateNumberInput(eventType, inputId, syncData);
}

function resetModifiers() {
    resetInputs(['#inputUpgradeDiscountPercentage'], 0, syncData);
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
            if (DS_MAIN[index][i].mark === 2 &&
                DS_MAIN[index][i].level > 0) {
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
            else if (DS_MAIN[index][i].mark === 2 &&
                DS_MAIN[index][i].level === 0) {
                continue;
            }
        }

        inputQuantity = document.getElementById(`inputQuantity${TYPES[index]}_${i}`);
        quantity = toInt(inputQuantity.value);
        inputQuantity.value = ++quantity;
    }

    syncData();
}

function initContainers() {
    const containers = [];
    const containerInnerHTMLs = [];
    let hasSilver, hasUpgradeToken;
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

            hasSilver = DS_MAIN[i][j].upgradeCost.currency === 'Silver' ? true : false;
            hasUpgradeToken = DS_MAIN[i][j].upgradeCost.currency === 'UpgradeToken' ? true : false;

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
                (hasUpgradeToken ? `<span class="badge bg-light text-dark border" title="0 Upgrade Tokens">Upgrade Tokens: <span id="spanUpgradeTokens${TYPES[i]}_${j}" class="upgrade-tokens">0</span></span>` : '') +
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

async function handleMainClick(e) {
    if (e.target.matches('#buttonResetModifiers')) {
        resetModifiers();
    }
    else if (e.target.matches('.dropdown-item')) {
        resetInputs(['#' + e.target.dataset.parent], toInt(e.target.dataset.value), syncData);
    }
    else if (e.target.matches('#buttonResetUltimateWeaponUpgrades')) {
        resetUpgrades(0);
    }
    else if (e.target.matches('#buttonPresetUltimateWeaponUpgrades_0')) {
        presetUpgrades(0, 0);
    }
    else if (e.target.matches('#buttonPresetUltimateWeaponUpgrades_1')) {
        presetUpgrades(0, 1);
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

const TYPES = ['UltimateWeapon'];
const DS_MAIN = [DS_ULTIMATE_ROBOT_WEAPON_UPGRADES];

init();