
const { getUserKundli } = require("./kundliCache.service");
const {
    calculateVimshottariDasha,
} = require("./vimshottariDasha.service");


const getUserDasha = async (userId) => {
    const { profile, kundli } = await getUserKundli(userId);

    const nakshatra = kundli.nakshatra;

    if (!nakshatra || !nakshatra.name) {
        throw new Error("NAKSHATRA_MISSING");
    }

    return calculateVimshottariDasha(
        nakshatra,
        profile.dateOfBirth,
        profile.timeOfBirth
    );
};

const filterAntardasha = (dasha, mahadashaPlanet) => {
    return dasha.antardasha.filter(
        (item) => item.mahadasha.toLowerCase() === mahadashaPlanet.toLowerCase()
    );
};

const filterPratyantardasha = (dasha, mahadashaPlanet, antardashaPlanet) => {
    return dasha.pratyantardasha.filter(
        (item) =>
            item.mahadasha.toLowerCase() === mahadashaPlanet.toLowerCase() &&
            item.antardasha.toLowerCase() === antardashaPlanet.toLowerCase()
    );
};

module.exports = {
    getUserDasha,
    filterAntardasha,
    filterPratyantardasha,
};
