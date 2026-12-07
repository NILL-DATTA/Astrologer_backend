
// ==========================================
// VIMSHOTTARI DASHA CALCULATION
// ==========================================

function calculateVimshottariDasha(
    nakshatra,
    dateOfBirth,
    timeOfBirth
) {
    // ==========================================
    // DASHA YEARS
    // ==========================================

    const dashaYears = {
        Ketu: 7,
        Venus: 20,
        Sun: 6,
        Moon: 10,
        Mars: 7,
        Rahu: 18,
        Jupiter: 16,
        Saturn: 19,
        Mercury: 17,
    };

    // ==========================================
    // NAKSHATRA LORD
    // ==========================================

    const nakshatraLord = {
        Ashwini: "Ketu",
        Bharani: "Venus",
        Krittika: "Sun",
        Rohini: "Moon",
        Mrigashira: "Mars",
        Ardra: "Rahu",
        Punarvasu: "Jupiter",
        Pushya: "Saturn",
        Ashlesha: "Mercury",
        Magha: "Ketu",
        "Purva Phalguni": "Venus",
        "Uttara Phalguni": "Sun",
        Hasta: "Moon",
        Chitra: "Mars",
        Swati: "Rahu",
        Vishakha: "Jupiter",
        Anuradha: "Saturn",
        Jyeshtha: "Mercury",

        Mula: "Ketu",
        "Purva Ashadha": "Venus",
        "Uttara Ashadha": "Sun",
        Shravana: "Moon",
        Dhanishta: "Mars",
        Shatabhisha: "Rahu",
        "Purva Bhadrapada": "Jupiter",
        "Uttara Bhadrapada": "Saturn",
        Revati: "Mercury",
    };

    // ==========================================
    // VALIDATE NAKSHATRA
    // ==========================================

    if (!nakshatra || !nakshatra.name) {
        throw new Error(
            "Nakshatra information is missing"
        );
    }

    // Remove extra spaces
    const nakshatraName = String(nakshatra.name)
        .trim()
        .replace(/\s+/g, " ");

    const lord = nakshatraLord[nakshatraName];

    if (!lord) {
        throw new Error(
            `Unknown Nakshatra: ${nakshatra.name}`
        );
    }

    // ==========================================
    // VIMSHOTTARI ORDER
    // ==========================================

    const planets = [
        "Ketu",
        "Venus",
        "Sun",
        "Moon",
        "Mars",
        "Rahu",
        "Jupiter",
        "Saturn",
        "Mercury",
    ];

    // ==========================================
    // START PLANET
    // ==========================================

    const startIndex = planets.indexOf(lord);

    if (startIndex === -1) {
        throw new Error(
            `Invalid Dasha lord: ${lord}`
        );
    }

    // ==========================================
    // DASHA ORDER FROM BIRTH NAKSHATRA LORD
    // ==========================================

    const orderedPlanets = getDashaOrder(
        lord,
        planets
    );

    // ==========================================
    // BIRTH DATE
    // ==========================================

    const birthDate = new Date(dateOfBirth);

    if (isNaN(birthDate.getTime())) {
        throw new Error(
            "Invalid date of birth"
        );
    }

    // ==========================================
    // BIRTH TIME
    // ==========================================

    if (timeOfBirth) {
        const timeParts = String(timeOfBirth)
            .split(":")
            .map(Number);

        const hours = timeParts[0];
        const minutes = timeParts[1];

        if (
            Number.isInteger(hours) &&
            Number.isInteger(minutes) &&
            hours >= 0 &&
            hours <= 23 &&
            minutes >= 0 &&
            minutes <= 59
        ) {
            birthDate.setHours(
                hours,
                minutes,
                0,
                0
            );
        }
    }

    // ==========================================
    // NAKSHATRA POSITION
    // ==========================================
    //
    // Each Nakshatra = 13°20'
    // = 13.333333 degrees
    //
    // IMPORTANT:
    // nakshatra.degree must be the Moon's
    // degree INSIDE the Nakshatra.
    //
    // If degree is unavailable, we cannot
    // calculate exact Dasha balance.
    //
    // ==========================================

    let nakshatraDegree = Number(
        nakshatra.degree
    );

    // ==========================================
    // FALLBACK
    // ==========================================

    if (
        !Number.isFinite(nakshatraDegree) ||
        nakshatraDegree < 0
    ) {
        nakshatraDegree = 0;
    }

    // Maximum Nakshatra degree
    const nakshatraSize =
        13 + 20 / 60;

    // Keep degree inside valid range
    nakshatraDegree = Math.min(
        nakshatraDegree,
        nakshatraSize
    );

    // ==========================================
    // ELAPSED RATIO
    // ==========================================

    const elapsedRatio =
        nakshatraDegree /
        nakshatraSize;

    // ==========================================
    // REMAINING RATIO
    // ==========================================

    const remainingRatio =
        1 - elapsedRatio;

    // ==========================================
    // FIRST MAHADASHA BALANCE
    // ==========================================

    const firstDashaTotalYears =
        dashaYears[lord];

    const firstDashaRemainingYears =
        firstDashaTotalYears *
        remainingRatio;

    // ==========================================
    // MAHADASHA
    // ==========================================

    const mahadasha = [];

    let currentDate =
        new Date(birthDate);

    for (
        let i = 0;
        i < orderedPlanets.length;
        i++
    ) {
        const planet =
            orderedPlanets[i];

        const totalYears =
            dashaYears[planet];

        let durationYears =
            totalYears;

        // First Mahadasha gets remaining balance
        if (i === 0) {
            durationYears =
                firstDashaRemainingYears;
        }

        const startDate =
            new Date(currentDate);

        const endDate =
            addYears(
                startDate,
                durationYears
            );

        mahadasha.push({
            planet,

            durationYears:
                round(durationYears),

            startDate,

            endDate,
        });

        currentDate =
            new Date(endDate);
    }

    // ==========================================
    // ANTARDASHA
    // ==========================================

    const antardasha = [];

    for (const maha of mahadasha) {
        const mahaPlanet =
            maha.planet;

        const mahaStart =
            new Date(maha.startDate);

        const mahaEnd =
            new Date(maha.endDate);

        const mahaDurationMs =
            mahaEnd.getTime() -
            mahaStart.getTime();

        const mahaTotalYears =
            dashaYears[mahaPlanet];

        const mahaPlanets =
            getDashaOrder(
                mahaPlanet,
                planets
            );

        let antardashaStart =
            new Date(mahaStart);

        for (
            const antarPlanet
            of mahaPlanets
        ) {
            // Standard Vimshottari formula
            //
            // Maha years × Antar planet years / 120

            const antarYears =
                (
                    mahaTotalYears *
                    dashaYears[antarPlanet]
                ) / 120;

            const antarDurationMs =
                mahaDurationMs *
                (
                    dashaYears[antarPlanet] /
                    120
                );

            const antarEnd =
                new Date(
                    antardashaStart.getTime() +
                    antarDurationMs
                );

            antardasha.push({
                mahadasha:
                    mahaPlanet,

                planet:
                    antarPlanet,

                durationYears:
                    round(antarYears),

                startDate:
                    new Date(
                        antardashaStart
                    ),

                endDate:
                    new Date(
                        antarEnd
                    ),
            });

            antardashaStart =
                new Date(antarEnd);
        }
    }

    // ==========================================
    // PRATYANTARDASHA
    // ==========================================

    const pratyantardasha = [];

    for (
        const antar
        of antardasha
    ) {
        const mahaPlanet =
            antar.mahadasha;

        const antarPlanet =
            antar.planet;

        const antarStart =
            new Date(antar.startDate);

        const antarEnd =
            new Date(antar.endDate);

        const antarDurationMs =
            antarEnd.getTime() -
            antarStart.getTime();

        const pratyPlanets =
            getDashaOrder(
                antarPlanet,
                planets
            );

        let pratyStart =
            new Date(antarStart);

        for (
            const pratyPlanet
            of pratyPlanets
        ) {
            // Pratyantardasha duration
            //
            // Antar duration × Praty planet years / 120

            const pratyDurationMs =
                antarDurationMs *
                (
                    dashaYears[pratyPlanet] /
                    120
                );

            const pratyEnd =
                new Date(
                    pratyStart.getTime() +
                    pratyDurationMs
                );

            pratyantardasha.push({
                mahadasha:
                    mahaPlanet,

                antardasha:
                    antarPlanet,

                planet:
                    pratyPlanet,

                startDate:
                    new Date(pratyStart),

                endDate:
                    new Date(pratyEnd),
            });

            pratyStart =
                new Date(pratyEnd);
        }
    }

    // ==========================================
    // CURRENT DATE
    // ==========================================

    const now =
        new Date();

    // ==========================================
    // CURRENT MAHADASHA
    // ==========================================

    const currentMahadasha =
        mahadasha.find(
            (item) =>
                now >= item.startDate &&
                now < item.endDate
        ) || null;

    // ==========================================
    // CURRENT ANTARDASHA
    // ==========================================

    const currentAntardasha =
        antardasha.find(
            (item) =>
                now >= item.startDate &&
                now < item.endDate
        ) || null;

    // ==========================================
    // CURRENT PRATYANTARDASHA
    // ==========================================

    const currentPratyantardasha =
        pratyantardasha.find(
            (item) =>
                now >= item.startDate &&
                now < item.endDate
        ) || null;

    // ==========================================
    // RETURN
    // ==========================================

    return {
        currentMahadasha,

        currentAntardasha,

        currentPratyantardasha,

        mahadasha,

        antardasha,

        pratyantardasha,
    };
}


// ==========================================
// GET DASHA ORDER
// ==========================================

function getDashaOrder(
    startingPlanet,
    planets
) {
    const startIndex =
        planets.indexOf(
            startingPlanet
        );

    if (startIndex === -1) {
        throw new Error(
            `Invalid planet: ${startingPlanet}`
        );
    }

    const result = [];

    for (
        let i = 0;
        i < planets.length;
        i++
    ) {
        result.push(
            planets[
            (startIndex + i) %
            planets.length
            ]
        );
    }

    return result;
}


// ==========================================
// ADD FRACTIONAL YEARS
// ==========================================

function addYears(
    date,
    years
) {
    const result =
        new Date(date);

    const millisecondsPerYear =
        365.2425 *
        24 *
        60 *
        60 *
        1000;

    result.setTime(
        result.getTime() +
        (
            years *
            millisecondsPerYear
        )
    );

    return result;
}


// ==========================================
// ROUND
// ==========================================

function round(value) {
    return Number(
        Number(value).toFixed(4)
    );
}


// ==========================================
// EXPORT
// ==========================================

module.exports = {
    calculateVimshottariDasha,
};


