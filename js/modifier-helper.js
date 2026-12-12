const applyUpgradeDiscountPercentage = (upgradeDiscountPercentage, value, roundMethod = 0) => {
    if (upgradeDiscountPercentage == null || value == null) {
        return 0;
    }

    let discount = value * upgradeDiscountPercentage / 100;
    let netValue = 0;

    switch (roundMethod) {
        case 1:
            netValue = Math.round(value - discount);
            break;
        default:
            netValue = Math.floor(value - discount);
            break;
    }

    return netValue > 0 ? netValue : 0;
};

const applyUpgradeSpeedMultiplier = (speed, seconds) => {
    if (speed > 0) {
        return seconds / speed;
    }
    else {
        return seconds;
    }
};

const calculateTotalTitanDeployPoints = (totalTitanDeploys) => {
    const titanDeployHonorPoints = 32;
    const titanDeployPoints = Math.floor(titanDeployHonorPoints / 9);

    return titanDeployPoints * totalTitanDeploys;
};

const calculateTotalWinningBattlePoints = (totalWinningBattles) => {
    const winningBattlePoints = 10;

    return winningBattlePoints * totalWinningBattles;
};

const applyFillingRate = (fillingRate, keySpent) => {
    return keySpent * (fillingRate || 1);
};

const getSurchargesByMemberCount = (memberCount, dataSource) => {
    let surchargePercentage = 0;
    let i;

    for (i = 0; i < dataSource.length; i++) {
        if (memberCount >= dataSource[i].minMembers && memberCount <= dataSource[i].maxMembers) {
            surchargePercentage = dataSource[i].surchargePercentage;
            break;
        }
    }

    return surchargePercentage;
};

const applySurchargePercentage = (surchargePercentage, value, roundMethod = 0) => {
    if (surchargePercentage == null || value == null) {
        return 0;
    }

    let surcharge = value * surchargePercentage / 100;
    let netValue = 0;

    switch (roundMethod) {
        case 1:
            netValue = Math.round(value + surcharge);
            break;
        default:
            netValue = Math.floor(value + surcharge);
            break;
    }

    return netValue > 0 ? netValue : 0;
};

export {
    applyUpgradeDiscountPercentage, applyUpgradeSpeedMultiplier,
    calculateTotalTitanDeployPoints, calculateTotalWinningBattlePoints,
    applyFillingRate, getSurchargesByMemberCount, applySurchargePercentage
};