import { toInt, thousandSeperator, getStrAmount } from '/warrobots-calculator-beta/js/data-helper.js?v=1.19.6-beta';
import { resetInputs, resetCheckboxes, handleTotalSummaryElement, shareLink, importInputsFromUrl } from '/warrobots-calculator-beta/js/input-helper.js?v=1.19.6-beta';
import { getSurchargesByMemberCount, applySurchargePercentage } from '/warrobots-calculator-beta/js/modifier-helper.js?v=1.19.6-beta';

function syncData() {
    const inputClanMemberCount = document.getElementById('inputClanMemberCount');
    let inputSwitch, inputLevel, spanThoriums;
    let maxClanMemberCount = 0, surchargePercentage = 0;
    let isPerkEnabled, level;
    let quantity = 0, thoriums = 0;
    let totalQuantity = 0, totalThoriums = 0;
    let i, j, k;

    maxClanMemberCount = Math.abs(toInt(inputClanMemberCount.value));
    surchargePercentage = getSurchargesByMemberCount(maxClanMemberCount, DS_CLAN_PERK_MEMBER_SURCHARGES);

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            if (DS_MAIN[i][j].levels.length === 0) {
                continue;
            }

            inputSwitch = document.getElementById(`inputSwitch${TYPES[i]}_${j}`);
            inputLevel = document.getElementById(`inputLevel${TYPES[i]}_${j}`);
            isPerkEnabled = inputSwitch.checked;
            level = toInt(inputLevel.value);

            for (k = 0; k < DS_MAIN[i][j].levels.length; k++) {
                if (DS_MAIN[i][j].levels[k].level === level && DS_MAIN[i][j].levels[k].baseCost.currency === 'Thorium') {
                    quantity = isPerkEnabled ? 1 : 0;
                    totalQuantity += quantity;

                    spanThoriums = document.getElementById(`spanThoriums${TYPES[i]}_${j}`);
                    thoriums = applySurchargePercentage(surchargePercentage, DS_MAIN[i][j].levels[k].baseCost.value) * quantity;
                    spanThoriums.textContent = getStrAmount(thoriums);
                    spanThoriums.parentElement.title = thousandSeperator(thoriums, ' ') + ' Silver';
                    totalThoriums += thoriums;
                    break;
                }
            }
        }
    }

    handleTotalSummaryElement('totalQuantity', totalQuantity, 1);
    handleTotalSummaryElement('totalThoriums', totalThoriums, 1, ' Thoriums');
}

function resetModifiers() {
    resetInputs(['#inputClanMemberCount'], 50, syncData);
}

function resetClanPerkMaintenance(index) {
    resetCheckboxes([`#container${TYPES[index]} input[type="checkbox"]`]);
    resetInputs([`#container${TYPES[index]} .levels`], 1, syncData);
}

function presetClanPerkMaintenance(index) {
    let elements = document.querySelectorAll(`#container${TYPES[index]}  .levels`);
    let i = 0;

    for (i = 0; i < elements.length; i++) {
        elements[i].selectedIndex = elements[i].options.length - 1;
    }

    resetCheckboxes([`#container${TYPES[index]} input[type="checkbox"]`], true, syncData);
}

function initContainers() {
    const containers = [];
    const containerInnerHTMLs = [];
    let hasThorium, dropdownHTML;
    let i, j, k;

    for (i = 0; i < TYPES.length; i++) {
        containers.push(document.getElementById(`container${TYPES[i]}`));
        containerInnerHTMLs.push('');
    }

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            if (DS_MAIN[i][j].levels.length === 0) {
                continue;
            }

            hasThorium = DS_MAIN[i][j].levels[0].baseCost.currency === 'Thorium' ? true : false;
            dropdownHTML = `<select class="form-select form-select-sm w-auto levels sync-data" id="inputLevel${TYPES[i]}_${j}" data-target="inputSwitch${TYPES[i]}_${j}" aria-label="${DS_MAIN[i][j].name}">`;
            for (k = 0; k < DS_MAIN[i][j].levels.length; k++) {
                if (DS_MAIN[i][j].levels[k].active === true) {
                    dropdownHTML += `<option value="${DS_MAIN[i][j].levels[k].level}"${k === 0 ? ' selected' : ''}>Level ${DS_MAIN[i][j].levels[k].level}</option>`;
                }
            }
            dropdownHTML += '</select>';

            containerInnerHTMLs[i] += '<div class="col-md-6">' +
                '<div class="item">' + '<div class="row align-items-center">' +
                `<div class="col-8"><div class="item-title">${DS_MAIN[i][j].name}</div>` +
                '</div>' +
                '<div class="col-4">' +
                '<div class="input-group d-flex justify-content-end">' +
                '<div class="form-check form-switch">' +
                `<input class="form-check-input sync-data" type="checkbox" role="switch" id="inputSwitch${TYPES[i]}_${j}">` +
                '</div>' +
                '</div>' +
                '</div>' +
                '<div class="col-12">' +
                '<div class="d-flex flex-wrap align-items-center justify-content-between gap-1 mt-2">' +
                (hasThorium ? `<span class="badge bg-light text-dark border" title="0 Thoriums">Thoriums: <span id="spanThoriums${TYPES[i]}_${j}" class="thoriums">0</span></span>` : '') +
                dropdownHTML +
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
    else if (e.target.matches('#buttonResetClanPerkMaintenance')) {
        resetClanPerkMaintenance(0);
    }
    else if (e.target.matches('#buttonPresetClanPerkMaintenance')) {
        presetClanPerkMaintenance(0);
    }
    else if (e.target.matches('#shareLink')) {
        await shareLink(e.target);
    }
}

function handleMainInput(e) {
    if (e.target.matches('.sync-data')) {
        if (e.target.classList.contains('levels')) {
            resetCheckboxes(['#' + e.target.dataset.target], true);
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

const TYPES = ['ClanPerkMaintenance'];
const DS_MAIN = [DS_CLAN_PERK_BASE_COSTS];

init();