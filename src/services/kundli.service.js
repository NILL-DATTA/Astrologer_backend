const { positioner } = require("vedic-astrology");

/**
 * Rashi mapping
 */
const RASHI_FULL_NAMES = {
    Ar: "Aries",
    Ta: "Taurus",
    Ge: "Gemini",
    Cn: "Cancer",
    Le: "Leo",
    Vi: "Virgo",
    Li: "Libra",
    Sc: "Scorpio",
    Sg: "Sagittarius",
    Cp: "Capricorn",
    Aq: "Aquarius",
    Pi: "Pisces",
};

const ZODIAC_ORDER = [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
];


/**
 * Graha mapping
 */
const GRAHA_FULL_NAMES = {
    Su: "Sun",
    Mo: "Moon",
    Me: "Mercury",
    Ve: "Venus",
    Ma: "Mars",
    Ju: "Jupiter",
    Sa: "Saturn",
    Ra: "Rahu",
    Ke: "Ketu",
};


/**
 * =========================================================
 * CALCULATE PLANETARY ASPECTS
 * =========================================================
 *
 * General Vedic Graha Drishti:
 *
 * Sun       -> 7th
 * Moon      -> 7th
 * Mercury   -> 7th
 * Venus     -> 7th
 * Mars      -> 4th, 7th, 8th
 * Jupiter   -> 5th, 7th, 9th
 * Saturn    -> 3rd, 7th, 10th
 *
 * Rahu/Ketu -> 7th in this implementation
 *
 * This function returns the houses/signs that each planet aspects.
 */
const calculatePlanetaryAspects = (planets, houses) => {
    const aspects = [];

    /**
     * ---------------------------------------------------------
     * Create Planet -> House map
     * ---------------------------------------------------------
     *
     * Example:
     *
     * Mars -> Capricorn -> House 3
     * Jupiter -> Gemini -> House 8
     */
    const planetHouseMap = {};

    planets.forEach((planet) => {
        const house = houses.find(
            (h) => h.sign === planet.rashi
        );

        if (house) {
            planetHouseMap[planet.planet] = house.house;
        }
    });


    /**
     * ---------------------------------------------------------
     * Calculate aspects for every planet
     * ---------------------------------------------------------
     */
    planets.forEach((planet) => {
        const fromHouse = planetHouseMap[planet.planet];

        if (!fromHouse) {
            return;
        }


        /**
         * Default aspect
         *
         * Every planet gets 7th aspect
         */
        let aspectDistances = [7];


        /**
         * Mars
         *
         * 4th
         * 7th
         * 8th
         */
        if (planet.planet === "Mars") {
            aspectDistances = [4, 7, 8];
        }


        /**
         * Jupiter
         *
         * 5th
         * 7th
         * 9th
         */
        if (planet.planet === "Jupiter") {
            aspectDistances = [5, 7, 9];
        }


        /**
         * Saturn
         *
         * 3rd
         * 7th
         * 10th
         */
        if (planet.planet === "Saturn") {
            aspectDistances = [3, 7, 10];
        }


        /**
         * Calculate target house
         */
        aspectDistances.forEach((distance) => {

            const targetHouse =
                ((fromHouse - 1 + distance - 1) % 12) + 1;


            /**
             * Find target house information
             */
            const targetHouseData = houses.find(
                (h) => h.house === targetHouse
            );


            /**
             * Push aspect result
             */
            aspects.push({
                planet: planet.planet,

                fromHouse: fromHouse,

                fromSign:
                    houses.find(
                        (h) => h.house === fromHouse
                    )?.sign || null,

                aspectHouse: targetHouse,

                aspectSign:
                    targetHouseData?.sign || null,

                aspectType: `${distance}th aspect`,
            });
        });
    });


    return aspects;
};




const calculateYogas = (planets, houses) => {
    const yogas = [];

    const getPlanet = (name) =>
        planets.find((p) => p.planet === name);

    const sun = getPlanet("Sun");
    const mercury = getPlanet("Mercury");
    const moon = getPlanet("Moon");
    const mars = getPlanet("Mars");
    const jupiter = getPlanet("Jupiter");

    const getHouse = (planet) => {
        if (!planet) return null;

        return houses.find(
            (h) => h.sign === planet.rashi
        )?.house || null;
    };

    const sunHouse = getHouse(sun);
    const mercuryHouse = getHouse(mercury);
    const moonHouse = getHouse(moon);
    const marsHouse = getHouse(mars);
    const jupiterHouse = getHouse(jupiter);


    /**
     * =========================================
     * BUDHA ADITYA YOGA
     * Sun + Mercury same house
     * =========================================
     */

    if (
        sunHouse &&
        mercuryHouse &&
        sunHouse === mercuryHouse
    ) {
        yogas.push({
            name: "Budha Aditya Yoga",
            type: "Raj Yoga",
            description:
                "Sun and Mercury are placed together, forming Budha Aditya Yoga.",
            planets: ["Sun", "Mercury"],
            house: sunHouse,
            strength: "Present",
        });
    }


    /**
     * =========================================
     * GAJAKESARI YOGA
     *
     * Jupiter in 1st, 4th, 7th or 10th
     * from Moon
     * =========================================
     */

    if (
        moonHouse &&
        jupiterHouse
    ) {

        const distance =
            ((jupiterHouse - moonHouse + 12) % 12) + 1;

        if (
            [1, 4, 7, 10].includes(distance)
        ) {
            yogas.push({
                name: "Gajakesari Yoga",
                type: "Raj Yoga",
                description:
                    "Jupiter is placed in a Kendra from Moon.",
                planets: ["Moon", "Jupiter"],
                moonHouse,
                jupiterHouse,
                strength: "Present",
            });
        }
    }


    /**
     * =========================================
     * CHANDRA MANGALA YOGA
     *
     * Moon + Mars same house
     * =========================================
     */

    if (
        moonHouse &&
        marsHouse &&
        moonHouse === marsHouse
    ) {
        yogas.push({
            name: "Chandra Mangala Yoga",
            type: "Dhana Yoga",
            description:
                "Moon and Mars are placed together.",
            planets: ["Moon", "Mars"],
            house: moonHouse,
            strength: "Present",
        });
    }


    return yogas;
};

/**
 * =========================================================
 * CALCULATE DOSHAS
 * =========================================================
 */
const calculateDoshas = (planets, houses) => {
    const doshas = [];

    const getPlanet = (name) =>
        planets.find((p) => p.planet === name);

    const getHouse = (planet) => {
        if (!planet) return null;

        return (
            houses.find(
                (h) => h.sign === planet.rashi
            )?.house || null
        );
    };

    const mars = getPlanet("Mars");
    const rahu = getPlanet("Rahu");
    const ketu = getPlanet("Ketu");
    const sun = getPlanet("Sun");
    const moon = getPlanet("Moon");
    const saturn = getPlanet("Saturn");

    const marsHouse = getHouse(mars);
    const rahuHouse = getHouse(rahu);
    const ketuHouse = getHouse(ketu);
    const sunHouse = getHouse(sun);
    const moonHouse = getHouse(moon);
    const saturnHouse = getHouse(saturn);


    /**
     * =====================================================
     * MANGAL DOSHA
     * =====================================================
     *
     * Mars in:
     * 1, 2, 4, 7, 8, 12
     *
     * from Lagna.
     */
    if (
        marsHouse &&
        [1, 2, 4, 7, 8, 12].includes(marsHouse)
    ) {
        doshas.push({
            name: "Mangal Dosha",
            type: "Marriage Dosha",
            description:
                "Mars is placed in a house traditionally associated with Mangal Dosha.",
            planet: "Mars",
            house: marsHouse,
            strength: "Present",
        });
    }


    /**
     * =====================================================
     * KAAL SARP DOSHA
     * =====================================================
     *
     * Basic condition:
     *
     * All seven classical planets are
     * between Rahu and Ketu.
     *
     * Sun, Moon, Mars, Mercury,
     * Jupiter, Venus, Saturn
     */
    if (
        rahuHouse &&
        ketuHouse
    ) {
        const classicalPlanets = [
            "Sun",
            "Moon",
            "Mars",
            "Mercury",
            "Jupiter",
            "Venus",
            "Saturn",
        ];

        const classicalHouses = classicalPlanets
            .map((name) => {
                const planet = getPlanet(name);
                return getHouse(planet);
            })
            .filter(Boolean);

        if (
            classicalHouses.length ===
            classicalPlanets.length
        ) {
            const rahuToKetu = [];

            let current = rahuHouse;

            while (true) {
                rahuToKetu.push(current);

                if (current === ketuHouse) {
                    break;
                }

                current = (current % 12) + 1;
            }

            const allBetween =
                classicalHouses.every((house) =>
                    rahuToKetu.includes(house)
                );

            if (allBetween) {
                doshas.push({
                    name: "Kaal Sarp Dosha",
                    type: "Rahu-Ketu Dosha",
                    description:
                        "The classical planets are positioned within the Rahu-Ketu axis.",
                    rahuHouse,
                    ketuHouse,
                    strength: "Present",
                });
            }
        }
    }


    /**
     * =====================================================
     * PITRA DOSHA
     * =====================================================
     *
     * Basic traditional indicator:
     *
     * Sun affected by Rahu/Ketu
     * through conjunction.
     *
     * This is a simplified implementation.
     */
    if (
        sunHouse &&
        rahuHouse &&
        sunHouse === rahuHouse
    ) {
        doshas.push({
            name: "Pitra Dosha",
            type: "Sun-Rahu Dosha",
            description:
                "Sun and Rahu are placed together.",
            planets: ["Sun", "Rahu"],
            house: sunHouse,
            strength: "Present",
        });
    }

    if (
        sunHouse &&
        ketuHouse &&
        sunHouse === ketuHouse
    ) {
        doshas.push({
            name: "Pitra Dosha",
            type: "Sun-Ketu Dosha",
            description:
                "Sun and Ketu are placed together.",
            planets: ["Sun", "Ketu"],
            house: sunHouse,
            strength: "Present",
        });
    }


    return doshas;
};

/**
 * =========================================================
 * VALIDATE + FORMAT BIRTH DATE/TIME
 * =========================================================
 */
const validateAndFormatBirthDateTime = (
    dateOfBirth,
    timeOfBirth,
    timezoneHours
) => {

    const date = new Date(dateOfBirth);


    if (Number.isNaN(date.getTime())) {
        throw new Error("Invalid birth date");
    }


    if (typeof timeOfBirth !== "string") {
        throw new Error("Invalid birth time");
    }


    if (
        typeof timezoneHours !== "number" ||
        Number.isNaN(timezoneHours)
    ) {
        throw new Error("Invalid or missing timezone");
    }


    if (
        timezoneHours < -12 ||
        timezoneHours > 14
    ) {
        throw new Error(
            "Timezone must be between -12 and +14 hours"
        );
    }


    /**
     * Split time
     *
     * 10:30
     * 10:30:45
     */
    const timeParts = timeOfBirth.split(":");


    const hours = Number(timeParts[0]);

    const minutes = Number(timeParts[1]);

    const seconds = timeParts[2]
        ? Number(timeParts[2])
        : 0;


    if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes) ||
        Number.isNaN(seconds)
    ) {
        throw new Error("Invalid birth time");
    }


    if (
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59 ||
        seconds < 0 ||
        seconds > 59
    ) {
        throw new Error("Invalid birth time");
    }


    /**
     * Use UTC components of stored date
     *
     * Prevent server timezone from affecting
     * the birth date.
     */
    const yyyy = date.getUTCFullYear();

    const mm = String(
        date.getUTCMonth() + 1
    ).padStart(2, "0");

    const dd = String(
        date.getUTCDate()
    ).padStart(2, "0");


    const dateString =
        `${yyyy}-${mm}-${dd}`;


    const timeString = [
        hours,
        minutes,
        seconds,
    ]
        .map((n) =>
            String(n).padStart(2, "0")
        )
        .join(":");


    return {
        dateString,
        timeString,
    };
};


/**
 * =========================================================
 * CALCULATE KUNDLI
 * =========================================================
 */
const calculateKundli = async ({
    dateOfBirth,
    timeOfBirth,
    timezone,
    latitude,
    longitude,
}) => {

    try {

        /**
         * =====================================================
         * VALIDATION
         * =====================================================
         */

        if (!dateOfBirth) {
            throw new Error(
                "Date of birth is required"
            );
        }


        if (!timeOfBirth) {
            throw new Error(
                "Time of birth is required"
            );
        }


        if (
            timezone === undefined ||
            timezone === null
        ) {
            throw new Error(
                "Timezone is required for Kundli calculation"
            );
        }


        if (
            latitude === undefined ||
            latitude === null ||
            longitude === undefined ||
            longitude === null
        ) {
            throw new Error(
                "Latitude and longitude are required for Kundli calculation"
            );
        }


        const lat = Number(latitude);

        const lon = Number(longitude);


        if (Number.isNaN(lat)) {
            throw new Error(
                "Invalid latitude"
            );
        }


        if (Number.isNaN(lon)) {
            throw new Error(
                "Invalid longitude"
            );
        }


        if (
            lat < -90 ||
            lat > 90
        ) {
            throw new Error(
                "Latitude must be between -90 and 90"
            );
        }


        if (
            lon < -180 ||
            lon > 180
        ) {
            throw new Error(
                "Longitude must be between -180 and 180"
            );
        }


        /**
         * =====================================================
         * BUILD DATE + TIME
         * =====================================================
         */

        const {
            dateString,
            timeString,
        } = validateAndFormatBirthDateTime(
            dateOfBirth,
            timeOfBirth,
            Number(timezone)
        );


        /**
         * Development logging
         */
        if (
            process.env.NODE_ENV !== "production"
        ) {

            console.log(
                "[kundliService] Calculating Kundli:",
                {
                    dateString,
                    timeString,
                    timezone,
                    lat,
                    lon,
                }
            );
        }


        /**
         * =====================================================
         * BIRTH CHART
         * =====================================================
         *
         * Lahiri ayanamsha
         * Whole Sign houses
         */
        const birthChart =
            positioner.getBirthChart(
                dateString,
                timeString,
                lat,
                lon,
                Number(timezone)
            );


        const meta =
            birthChart.meta || {};


        /**
         * =====================================================
         * ASCENDANT / LAGNA
         * =====================================================
         */

        const ascendantMeta =
            meta.La;


        const ascendantSign =
            ascendantMeta
                ? RASHI_FULL_NAMES[
                ascendantMeta.rashi
                ] || null
                : null;


        const lagna = {

            sign: ascendantSign,

            degree:
                ascendantMeta?.longitude !== undefined
                    ? Number(
                        (
                            ascendantMeta.longitude % 30
                        ).toFixed(4)
                    )
                    : null,

            nakshatra:
                ascendantMeta?.nakshatra?.name ||
                null,

            pada:
                ascendantMeta?.nakshatra?.pada ||
                null,
        };


        /**
         * =====================================================
         * PLANETS
         * =====================================================
         */

        const planets =
            Object.entries(meta)

                .filter(
                    ([code]) =>
                        code !== "La"
                )

                .map(
                    ([code, graha]) => ({

                        planet:
                            GRAHA_FULL_NAMES[code] ||
                            code,

                        rashi:
                            RASHI_FULL_NAMES[
                            graha.rashi
                            ] ||
                            graha.rashi ||
                            null,

                        degree:
                            graha.longitude !== undefined
                                ? Number(
                                    (
                                        graha.longitude % 30
                                    ).toFixed(4)
                                )
                                : null,

                        nakshatra:
                            graha.nakshatra?.name ||
                            null,

                        nakshatraPada:
                            graha.nakshatra?.pada ||
                            null,

                        retrograde:
                            !!graha.isRetrograde,
                    })
                );


        /**
         * =====================================================
         * MOON RASHI
         * =====================================================
         */

        const moon =
            meta.Mo || null;


        const rashi =
            moon
                ? {

                    sign:
                        RASHI_FULL_NAMES[
                        moon.rashi
                        ] ||
                        moon.rashi ||
                        null,

                    degree:
                        moon.longitude !== undefined
                            ? Number(
                                (
                                    moon.longitude % 30
                                ).toFixed(4)
                            )
                            : null,
                }
                : null;


        /**
         * =====================================================
         * MOON NAKSHATRA
         * =====================================================
         */

        const nakshatra =
            moon
                ? {

                    name:
                        moon.nakshatra?.name ||
                        null,

                    pada:
                        moon.nakshatra?.pada ||
                        null,
                }
                : null;


        /**
         * =====================================================
         * HOUSES
         * =====================================================
         *
         * Whole Sign houses
         */
        const houses = [];


        if (ascendantSign) {

            const lagnaIndex =
                ZODIAC_ORDER.indexOf(
                    ascendantSign
                );


            if (lagnaIndex !== -1) {

                for (
                    let i = 0;
                    i < 12;
                    i++
                ) {

                    const signIndex =
                        (
                            lagnaIndex + i
                        ) % 12;


                    houses.push({

                        house: i + 1,

                        sign:
                            ZODIAC_ORDER[
                            signIndex
                            ],
                    });
                }
            }
        }


        /**
         * =====================================================
         * PLANETARY ASPECTS
         * =====================================================
         *
         * IMPORTANT:
         * This was missing from your previous code.
         */
        const aspects = calculatePlanetaryAspects(
            planets,
            houses
        );

        const yogas = calculateYogas(
            planets,
            houses
        );

        const doshas = calculateDoshas(
            planets,
            houses
        );

        return {
            lagna,
            rashi,
            nakshatra,
            planets,
            houses,
            aspects,

            dasha: [],

            yogas,

            doshas,
        };
    } catch (error) {

        console.error(
            "[kundliService] Kundli calculation failed:",
            error.message
        );

        throw error;
    }
};


/**
 * =========================================================
 * EXPORT
 * =========================================================
 */

module.exports = {

    calculateKundli,

};