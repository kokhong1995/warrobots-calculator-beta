import { toInt, toFloat, getStrAmount, getStrDuration, thousandSeperator } from './data-helper.js?v=1.19.3-beta';

const resetInputs = (selectors, value = '', callback) => {
    let i, j;
    let inputs;

    for (i = 0; i < selectors.length; i++) {
        inputs = document.querySelectorAll(selectors[i]);

        for (j = 0; j < inputs.length; j++) {
            inputs[j].value = value;
        }
    }

    if (callback && typeof callback === 'function') {
        callback();
    }
};

const resetCheckboxes = (selectors, value = false, callback) => {
    let i, j;
    let inputs;

    for (i = 0; i < selectors.length; i++) {
        inputs = document.querySelectorAll(selectors[i]);

        for (j = 0; j < inputs.length; j++) {
            inputs[j].checked = value;
        }
    }

    if (callback && typeof callback === 'function') {
        callback();
    }
};

const updateNumberInput = (eventType, inputId, callback) => {
    if (eventType == null || inputId == null) {
        return;
    }

    let input = document.getElementById(inputId);
    let intValue = toInt(input.value);

    if (eventType == '+') {
        intValue++;
    }
    else if (eventType == '-' && intValue > 0) {
        intValue--;
    }

    input.value = intValue;

    if (callback && typeof callback === 'function') {
        callback();
    }
};

const handleTotalSummaryElement = (id, value, formatMethod, postfix, discountDetails) => {
    const element = document.getElementById(id);

    if (formatMethod === 1) {
        element.textContent = getStrAmount(value);
    }
    else if (formatMethod === 2) {
        element.textContent = getStrDuration(value);
    }
    else {
        element.textContent = value;
    }

    if (typeof postfix === 'string' && postfix.trim().length > 0) {
        element.title = thousandSeperator(value, ' ') + postfix;
    }

    if (typeof discountDetails === 'object' && discountDetails !== null && (!Array.isArray(discountDetails))) {
        const discountElement = document.getElementById(id + 'Saved');

        if (discountDetails.totalValueSaved > 0 && discountDetails.discountPercentage > 0) {
            discountElement.textContent = `Saved ${getStrAmount(discountDetails.totalValueSaved)} (${discountDetails.discountPercentage}%)`;
            discountElement.title = `Saved ${thousandSeperator(discountDetails.totalValueSaved, ' ')} (${discountDetails.discountPercentage}%)`;
            discountElement.classList.remove('d-none');
        }
        else {
            discountElement.textContent = '';
            discountElement.title = '';
            discountElement.classList.add('d-none');
        }
    }
};

const SHARE_WORKER_URL = "https://share-link.warrobots-calculator.workers.dev";
let shareLinkResetTimer;

function exportInputs() {
    const inputs = document.querySelectorAll('input, select');
    const inputDataArray = [];
    let inputData, i;

    for (i = 0; i < inputs.length; i++) {
        if (!inputs[i].id) {
            continue;
        }

        if (inputs[i].type === 'checkbox' && inputs[i].checked) {
            inputDataArray.push([inputs[i].id, inputs[i].checked, 0]);
        }
        else if (inputs[i].tagName === 'SELECT') {
            inputData = [inputs[i].id, inputs[i].value, 0];

            if (inputs[i].dataset && inputs[i].dataset.level) {
                inputData[2] = {
                    level: inputs[i].dataset.level
                };
            }

            inputDataArray.push(inputData);
        }
        else if (toFloat(inputs[i].value) > 0) {
            inputDataArray.push([inputs[i].id, inputs[i].value, 0]);
        }
    }

    return inputDataArray;
}

async function getShareableUrl(inputData) {
    const response = await fetch(`${SHARE_WORKER_URL}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputData),
    });
    let data, key, url;

    if (!response.ok) {
        let body, error;

        try {
            body = await response.json();
        }
        catch {
            body = {};
        }

        error = new Error(body.error || `Share failed (${response.status})`);
        error.status = response.status;
        throw error;
    }

    data = await response.json();
    if (!data || !data.key) {
        throw new Error("Missing share key in response");
    }
    key = data.key;
    url = new URL(window.location.href);
    url.hash = "";
    url.searchParams.set("k", key);

    return url.toString();
}

async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
    }

    // Fallback for non-HTTPS / restricted clipboard contexts
    const tempInput = document.createElement("input");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(tempInput);
    return ok;
}

const shareLink = async (element) => {
    const originalLabel = element.dataset.originalLabel || element.textContent;
    let delay = 2000;

    element.dataset.originalLabel = originalLabel;
    clearTimeout(shareLinkResetTimer);

    element.disabled = true;
    element.setAttribute("aria-busy", "true");
    element.textContent = "Sharing...";

    try {
        const shareUrl = await getShareableUrl(exportInputs());
        const copied = await copyTextToClipboard(shareUrl);
        element.textContent = copied ? "Copied!" : "Copy Ready";
    }
    catch {
        element.textContent = "Share Failed";
        delay = 3000;
    }
    finally {
        element.disabled = false;
        element.removeAttribute("aria-busy");

        shareLinkResetTimer = setTimeout(() => {
            element.textContent = originalLabel;
            delete element.dataset.originalLabel;
        }, delay);
    }
};

function applyImportedRows(parsedData) {
    if (!Array.isArray(parsedData)) {
        return false;
    }

    let datasetKeys, element, row, i, j;

    for (i = 0; i < parsedData.length; i++) {
        row = parsedData[i];

        if (!Array.isArray(row) || row.length < 3) {
            continue;
        }

        element = document.getElementById(row[0]);

        if (element) {
            if (element.type === "checkbox") {
                element.checked = Boolean(row[1]);
            }
            else {
                element.value = row[1];

                if (row[2] && typeof row[2] === "object") {
                    datasetKeys = Object.keys(row[2]);

                    for (j = 0; j < datasetKeys.length; j++) {
                        element.dataset[datasetKeys[j]] = row[2][datasetKeys[j]];
                    }
                }
            }
        }
    }

    return true;
}

async function fetchSharedRows(key, maxAttempt = 3) {
    let attempt;

    for (attempt = 0; attempt <= maxAttempt; attempt++) {
        const response = await fetch(`${SHARE_WORKER_URL}/share/${encodeURIComponent(key)}`);

        if (response.ok) {
            return await response.json();
        }
        else if (response.status !== 404 || attempt === maxAttempt) {
            return null;
        }

        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }

    return null;
}

const importInputsFromUrl = async (callback) => {
    const url = new URL(window.location.href);
    const key = url.searchParams.get("k");
    let imported = false;

    if (key) {
        try {
            imported = applyImportedRows(await fetchSharedRows(key));
        }
        catch {
        }
    }

    if (callback && typeof callback === "function") {
        callback();
    }

    return imported;
};

export {
    resetInputs, resetCheckboxes, updateNumberInput,
    handleTotalSummaryElement, shareLink, importInputsFromUrl
};