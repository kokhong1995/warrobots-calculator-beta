import { toInt, thousandSeperator, getStrAmount, getLeaderboardPoints } from '/warrobots-calculator-beta/js/data-helper.js?v=1.19.5-beta';
import { resetInputs, updateNumberInput, handleTotalSummaryElement, shareLink, importInputsFromUrl } from '/warrobots-calculator-beta/js/input-helper.js?v=1.19.5-beta';
import { applyUpgradeDiscountPercentage, calculateTotalTitanDeployPoints, calculateTotalWinningBattlePoints } from '/warrobots-calculator-beta/js/modifier-helper.js?v=1.19.5-beta';

function syncData() {
    const inputUpgradeDiscountPercentage = document.getElementById('inputUpgradeDiscountPercentage');
    const inputCurrentPoints = document.getElementById('inputCurrentPoints');
    const inputTotalTitanDeployments = document.getElementById('inputTotalTitanDeployments');
    const inputTotalVictories = document.getElementById('inputTotalVictories');
    let inputQuantity, spanMicrochips, spanUpgradeTokens, spanPoints;
    let upgradeDiscountPercentage = 0;
    let quantity = 0, microchips = 0, upgradeTokens = 0, points = 0;
    let totalQuantity = 0, totalMicrochips = 0, totalUpgradeTokens = 0;
    let totalMicrochipsSaved = 0;
    let totalPoints = 0, currentPoints = 0, totalTitanDeploymentPoints = 0, totalVictoryPoints = 0;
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
            if (DS_MAIN[i][j].upgradeCost.currency === 'Microchips') {
                spanMicrochips = document.getElementById(`spanMicrochips${TYPES[i]}_${j}`);
                microchips = applyUpgradeDiscountPercentage(upgradeDiscountPercentage, DS_MAIN[i][j].upgradeCost.value) * quantity;
                spanMicrochips.textContent = getStrAmount(microchips);
                spanMicrochips.parentElement.title = thousandSeperator(microchips, ' ') + ' Microchips';
                totalMicrochips += microchips;
                if (upgradeDiscountPercentage > 0) {
                    totalMicrochipsSaved += (DS_MAIN[i][j].upgradeCost.value * quantity) - microchips;
                }
            }
            else if (DS_MAIN[i][j].upgradeCost.currency === 'UpgradeToken') {
                spanUpgradeTokens = document.getElementById(`spanUpgradeTokens${TYPES[i]}_${j}`);
                upgradeTokens = DS_MAIN[i][j].upgradeCost.value * quantity;
                spanUpgradeTokens.textContent = getStrAmount(upgradeTokens);
                spanUpgradeTokens.parentElement.title = thousandSeperator(upgradeTokens, ' ') + ' Upgrade Tokens';
                totalUpgradeTokens += upgradeTokens;
            }

            spanPoints = document.getElementById(`spanPoints${TYPES[i]}_${j}`);
            points = getLeaderboardPoints({
                name: 'StunningDrones'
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
    totalVictoryPoints = calculateTotalWinningBattlePoints(toInt(inputTotalVictories.value));
    totalPoints += currentPoints + totalTitanDeploymentPoints + totalVictoryPoints;

    handleTotalSummaryElement('totalQuantity', totalQuantity, 1);
    handleTotalSummaryElement('totalMicrochips', totalMicrochips, 1, ' Microchips', {
        totalValueSaved: totalMicrochipsSaved,
        discountPercentage: upgradeDiscountPercentage
    });
    handleTotalSummaryElement('totalUpgradeTokens', totalUpgradeTokens, 1, ' Upgrade Tokens');
    handleTotalSummaryElement('totalPoints', totalPoints, 1, ' Points');
}

function updateInputValue(eventType, inputId) {
    updateNumberInput(eventType, inputId, syncData);
}

function initContainers() {
    const containers = [];
    const containerInnerHTMLs = [];
    let hasMicrochips, hasUpgradeToken;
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

            hasMicrochips = DS_MAIN[i][j].upgradeCost.currency === 'Microchips' ? true : false;
            hasUpgradeToken = DS_MAIN[i][j].upgradeCost.currency === 'UpgradeToken' ? true : false;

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
                (hasMicrochips ? `<span class="badge bg-light text-dark border" title="0 Microchips">Microchips: <span id="spanMicrochips${TYPES[i]}_${j}" class="microchips">0</span></span>` : '') +
                (hasUpgradeToken ? `<span class="badge bg-light text-dark border" title="0 Upgrade Tokens">Upgrade Tokens: <span id="spanUpgradeTokens${TYPES[i]}_${j}" class="upgrade-tokens">0</span></span>` : '') +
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
        '#inputTotalTitanDeployments', '#inputTotalVictories'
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

        if (type === 0) {
            if (DS_MAIN[index][i].level > 3) {
                continue;
            }
        }
        else if (type === 1) {
            if (DS_MAIN[index][i].level > 6) {
                continue;
            }
        }
        else if (type === 2) {
            if (DS_MAIN[index][i].level > 9) {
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
    else if (e.target.matches('#buttonResetDroneUpgrades')) {
        resetUpgrades(0);
    }
    else if (e.target.matches('#buttonPresetDroneUpgrades_0')) {
        presetUpgrades(0, 0);
    }
    else if (e.target.matches('#buttonPresetDroneUpgrades_1')) {
        presetUpgrades(0, 1);
    }
    else if (e.target.matches('#buttonPresetDroneUpgrades_2')) {
        presetUpgrades(0, 2);
    }
    else if (e.target.matches('#buttonPresetDroneUpgrades_3')) {
        presetUpgrades(0, 3);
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

const TYPES = ['Drone'];
const DS_MAIN = [DS_DRONE_UPGRADES];

init();