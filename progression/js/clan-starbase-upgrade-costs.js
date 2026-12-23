import { toInt, thousandSeperator, getStrAmount } from '/warrobots-calculator-beta/js/data-helper.js?v=1.19.5-beta';
import { handleTotalSummaryElement, shareLink, importInputsFromUrl } from '/warrobots-calculator-beta/js/input-helper.js?v=1.19.5-beta';

function getFormData() {
    const formData = { initialLevel: 0, targetLevel: 0, citadelLevel: 0, totalThorium: 0, inputs: {} };
    let input, i;

    for (i = 0; i < SECTION_TYPES.length; i++) {
        input = document.getElementById('input' + SECTION_TYPES[i]);

        formData.inputs[SECTION_TYPES[i]] = {
            initialLevel: toInt(input.value),
            targetLevel: toInt(input.dataset.level),
            maxLevel: 0
        };
        formData.initialLevel += formData.inputs[SECTION_TYPES[i]].initialLevel;
        formData.targetLevel += formData.inputs[SECTION_TYPES[i]].targetLevel;

        if (SECTION_TYPES[i] === 'Citadel') {
            formData.citadelLevel = toInt(formData.inputs[SECTION_TYPES[i]].initialLevel);
        }

        for (const selectItem of input.children) {
            if (selectItem.dataset.thoriums) {
                if (selectItem.value > formData.inputs[SECTION_TYPES[i]].maxLevel) {
                    formData.inputs[SECTION_TYPES[i]].maxLevel = selectItem.value;
                }

                if (selectItem.value > formData.inputs[SECTION_TYPES[i]].initialLevel &&
                    selectItem.value <= formData.inputs[SECTION_TYPES[i]].targetLevel
                ) {
                    formData.totalThorium += toInt(selectItem.dataset.thoriums);
                }
            }
        }
    }

    return formData;
}

function syncData() {
    const spanStarbaseLevel = document.getElementById('starbaseLevel');
    const formData = getFormData();
    let spanThoriums;
    let thoriums = 0;
    let i, j, index;

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            index = SECTION_TYPES.indexOf(DS_MAIN[i][j].name.replaceAll(' ', ''));

            // Skip if:
            // 1) Invalid input element.
            // 2) Invalid upgrade cost.
            // 3) Item level <= target level.
            // 4) Item level > next target level.
            if (index === -1 || DS_MAIN[i][j].upgradeCost === false ||
                DS_MAIN[i][j].level <= toInt(formData.inputs[SECTION_TYPES[index]].targetLevel) ||
                DS_MAIN[i][j].level > (toInt(formData.inputs[SECTION_TYPES[index]].targetLevel) + 1)
            ) {
                continue;
            }

            if (DS_MAIN[i][j].upgradeCost.currency === 'Thorium') {
                spanThoriums = document.getElementById(`spanThoriums${TYPES[i]}_${j}`);
                thoriums = DS_MAIN[i][j].upgradeCost.value * 1;
                spanThoriums.textContent = getStrAmount(thoriums);
                spanThoriums.parentElement.title = thousandSeperator(thoriums, ' ') + ' Thoriums';
            }
        }
    }

    if (formData.targetLevel > formData.initialLevel) {
        spanStarbaseLevel.innerHTML = formData.initialLevel + ' to ' + formData.targetLevel;
        spanStarbaseLevel.title = 'Starbase Level ' + formData.initialLevel + ' to ' + formData.targetLevel;
    }
    else {
        spanStarbaseLevel.textContent = formData.initialLevel;
        spanStarbaseLevel.title = 'Starbase Level ' + formData.initialLevel;
    }
    handleTotalSummaryElement('totalThoriums', formData.totalThorium, 1, ' Thoriums');
}

function loadMetaData() {
    const inputs = [];
    let children;
    let i, j, k, index;

    for (i = 0; i < SECTION_TYPES.length; i++) {
        inputs.push(document.getElementById('input' + SECTION_TYPES[i]));
    }

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            index = SECTION_TYPES.indexOf(DS_MAIN[i][j].name.replaceAll(' ', ''));

            if (index > -1) {
                children = inputs[index].children;

                for (k = 0; k < children.length; k++) {
                    if (toInt(children[k].value) === DS_MAIN[i][j].level && DS_MAIN[i][j].upgradeCost !== false) {
                        children[k].dataset.thoriums = DS_MAIN[i][j].upgradeCost.value;

                        if (DS_MAIN[i][j].requirement !== false) {
                            children[k].dataset.requirementType = DS_MAIN[i][j].requirement.type;
                            children[k].dataset.requirementLevel = DS_MAIN[i][j].requirement.level;
                        }
                    }
                }
            }
        }
    }
}

function inputValidation() {
    const formData = getFormData();
    let input, children;
    let i, j;

    for (i = 0; i < SECTION_TYPES.length; i++) {
        input = document.getElementById('input' + SECTION_TYPES[i]);
        children = input.children;

        for (j = 0; j < children.length; j++) {
            if (children[j].dataset.thoriums && children[j].dataset.requirementType) {
                if (children[j].dataset.requirementType === 'Citadel' &&
                    formData.citadelLevel < toInt(children[j].dataset.requirementLevel)) {
                    children[j].setAttribute('disabled', true);
                }
                else {
                    children[j].removeAttribute('disabled');
                }
            }
        }
    }
}

function initContainers() {
    const containers = [];
    const containerInnerHTMLs = [];
    const formData = getFormData();
    let i, j, index;
    let requirement;

    for (i = 0; i < TYPES.length; i++) {
        containers.push(document.getElementById(`container${TYPES[i]}Upgrades`));
        containerInnerHTMLs.push('');
    }

    for (i = 0; i < DS_MAIN.length; i++) {
        for (j = 0; j < DS_MAIN[i].length; j++) {
            index = SECTION_TYPES.indexOf(DS_MAIN[i][j].name.replaceAll(' ', ''));
            requirement = '';

            // Skip if:
            // 1) Invalid input element.
            // 2) Invalid upgrade cost.
            // 3) Item level <= target level.
            // 4) Item level > next target level.
            if (index === -1 || DS_MAIN[i][j].upgradeCost === false ||
                DS_MAIN[i][j].level <= toInt(formData.inputs[SECTION_TYPES[index]].targetLevel) ||
                DS_MAIN[i][j].level > (toInt(formData.inputs[SECTION_TYPES[index]].targetLevel) + 1)
            ) {
                continue;
            }

            // Get requirement.
            if (DS_MAIN[i][j].requirement !== false) {
                if (DS_MAIN[i][j].requirement.type === 'Citadel' && formData.inputs['Citadel'].targetLevel < DS_MAIN[i][j].requirement.level) {
                    requirement = `Section required: ${DS_MAIN[i][j].requirement.type} ${DS_MAIN[i][j].requirement.level}`;
                }
                else if (DS_MAIN[i][j].requirement.type === 'Starbase' && formData.targetLevel < DS_MAIN[i][j].requirement.level) {
                    requirement = `${DS_MAIN[i][j].requirement.type} Level required: ${DS_MAIN[i][j].requirement.level}`;
                }
            }

            containerInnerHTMLs[i] += '<div class="col-md-6"><div class="item"><div class="row align-items-center">' +
                '<div class="col"><div class="item-title d-flex align-items-center">' +
                `${DS_MAIN[i][j].name} [${DS_MAIN[i][j].level}]&nbsp;` +
                '<button type="button" class="btn btn-link text-secondary p-0 border-0 lh-1 small text-decoration-none" ' +
                'data-bs-toggle="popover" data-bs-placement="bottom" data-bs-trigger="focus" ' +
                `data-bs-html="true" data-bs-title="${DS_MAIN[i][j].name} [${DS_MAIN[i][j].level}]" ` +
                `data-bs-content="<p class=\'mb-0\'>${DS_MAIN[i][j].description}</p>" ` +
                `aria-label="${DS_MAIN[i][j].name} [${DS_MAIN[i][j].level}]">` +
                '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">' +
                '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />' +
                '<path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />' +
                '</svg></button>' +
                '</div></div>' +
                '<div class="col-auto"><div class="input-group">' +
                `<button type="button" class="btn btn-success btn-upgrade" data-type="${DS_MAIN[i][j].name}" ` +
                `data-level="${DS_MAIN[i][j].level}" ${requirement !== '' ? ' disabled' : ''}>Upgrade</button>` +
                '</div></div>' +
                '<div class="col-12"><div class="d-flex flex-wrap gap-1 mt-2">' +
                '<span class="badge bg-light text-dark border" title="0 Thoriums">' +
                `Thoriums: <span id="spanThoriums${TYPES[i]}_${j}" class="thoriums">0</span></span>` +
                (requirement === '' ? '' : '<span class="badge bg-warning text-dark border">' + requirement + '</span>') +
                '</div></div>' +
                '</div></div></div>';
        }
    }

    for (i = 0; i < containers.length; i++) {
        containers[i].innerHTML = containerInnerHTMLs[i];
    }
}

function resetModifiers() {
    let input, i;

    for (i = 0; i < SECTION_TYPES.length; i++) {
        input = document.getElementById('input' + SECTION_TYPES[i]);

        if (input.id.includes('OfficerAcademy') ||
            input.id.includes('CommsCenter') ||
            input.id.includes('Citadel')) {
            input.value = 1;
            input.dataset.level = 1;
        }
        else {
            input.value = 0;
            input.dataset.level = 0;
        }
        input.dataset.totalThorium = 0;
    }

    initContainers();
    handlePopover();
    setListeners();
    syncData();
}

function resetStarbaseUpgrades() {
    let input, i;

    for (i = 0; i < SECTION_TYPES.length; i++) {
        input = document.getElementById('input' + SECTION_TYPES[i]);
        input.dataset.level = input.value;
        input.dataset.totalThorium = 0;
    }

    initContainers();
    handlePopover();
    setListeners();
    syncData();
}

function presetStarbaseUpgrades() {
    const formData = getFormData();
    let input, i;

    for (i = 0; i < SECTION_TYPES.length; i++) {
        input = document.getElementById('input' + SECTION_TYPES[i]);
        input.dataset.level = formData.inputs[SECTION_TYPES[i]].maxLevel;
    }

    initContainers();
    handlePopover();
    setListeners();
    syncData();
}

function upgradeSection(name, level) {
    document.getElementById('input' + name.replaceAll(' ', '')).dataset.level = level;
    initContainers();
    handlePopover();
    setListeners();
    syncData();
}

async function handleMainClick(e) {
    if (e.target.matches('#buttonResetModifiers')) {
        resetModifiers();
    }
    else if (e.target.matches('#buttonResetStarbaseUpgrades')) {
        resetStarbaseUpgrades();
    }
    else if (e.target.matches('#buttonPresetStarbaseUpgrades')) {
        presetStarbaseUpgrades();
    }
    else if (e.target.matches('.btn-upgrade')) {
        upgradeSection(e.target.dataset.type, e.target.dataset.level);
    }
    else if (e.target.matches('#shareLink')) {
        await shareLink(e.target);
    }
}

function onItemSelected(id, value) {
    let input;
    let i;

    for (i = 0; i < SECTION_TYPES.length; i++) {
        input = document.getElementById('input' + SECTION_TYPES[i]);
        input.dataset.level = (input.id === id) ? value : input.value;
        input.dataset.totalThorium = 0;
    }

    inputValidation();
    initContainers();
    handlePopover();
    setListeners();
    syncData();
}

function handleMainInput(e) {
    if (e.target.matches('.sync-data')) {
        onItemSelected(e.target.id, e.target.value);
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
    loadMetaData();
    await importInputsFromUrl(function () {
        inputValidation();
        initContainers();
        setListeners();
        handlePopover();
        syncData();
    });
}

const SECTION_TYPES = [
    'OfficerAcademy', 'CommsCenter', 'Citadel',
    'PilotTrainingCenter', 'MicrochipFactory', 'UpgradeTokenAcquisition',
    'KeyAssembler', 'ShipControlCenter', 'PowerChargePlant',
    'MemoriumLaboratory', 'Shipyard', 'LogisticsCenter'
];
const TYPES = ['Starbase'];
const DS_MAIN = [DS_CLAN_STARBASE_UPGRADES];

init();