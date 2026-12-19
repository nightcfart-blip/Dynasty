
"use strict";

/* ==================================================
   LINEAGE — WORLD DATABASE
   Version 0.1.0
================================================== */

const DATA = {

    version: "0.1.0",
    schemaVersion: 1,

    config: {
        gameName: "Lineage",
        saveSlots: 3,
        startingYear: 1000,
        storageKey: "lineage_saves_v1",

        tree: {
            cardWidth: 154,
            cardHeight: 204,
            spouseGap: 76,
            generationGap: 125,
            minZoom: 0.25,
            maxZoom: 2.5
        }
    },


    /* DIFFICULTIES
       Reserved modifiers for future simulation.
    */

    difficulties: [
        {
            id: "normal",
            name: "Normal",
            description:
                "A balanced dynastic experience. More forgiving circumstances and greater room for recovery.",

            modifiers: {
                mortality: 0.8,
                complications: 0.8,
                economicPressure: 0.85,
                politicalPressure: 0.85
            }
        },
        {
            id: "realistic",
            name: "Realistic",
            description:
                "Less forgiving circumstances, uncertain succession, historical pressures and fewer artificial protections.",

            modifiers: {
                mortality: 1,
                complications: 1,
                economicPressure: 1,
                politicalPressure: 1
            }
        }
    ],


    /* SOCIAL STANDING */

    branches: [
        {
            id: "royal",
            name: "Royal",
            description:
                "A reigning dynasty with established sovereignty, political obligations and a royal court.",

            founderTitles: {
                male: "King",
                female: "Queen"
            },

            spouseTitles: {
                male: "Prince Consort",
                female: "Queen Consort"
            },

            prestige: 80,
            wealth: 80,
            legitimacy: 75,
            establishedYears: 120
        },
        {
            id: "high_noble",
            name: "Well-established Noble",
            description:
                "An influential aristocratic house with inherited estates, longstanding connections and considerable standing.",

            founderTitles: {
                male: "Duke",
                female: "Duchess"
            },

            spouseTitles: {
                male: "Lord Consort",
                female: "Lady Consort"
            },

            prestige: 60,
            wealth: 60,
            legitimacy: 70,
            establishedYears: 90
        },
        {
            id: "noble",
            name: "Noble",
            description:
                "A recognized noble family with modest estates, limited influence and opportunities for advancement.",

            founderTitles: {
                male: "Count",
                female: "Countess"
            },

            spouseTitles: {
                male: "Lord Consort",
                female: "Lady Consort"
            },

            prestige: 35,
            wealth: 35,
            legitimacy: 60,
            establishedYears: 35
        },
        {
            id: "new_noble",
            name: "Newly Established Noble",
            description:
                "A recently ennobled family with little inherited prestige and an unwritten legacy.",

            founderTitles: {
                male: "Baron",
                female: "Baroness"
            },

            spouseTitles: {
                male: "Lord Consort",
                female: "Lady Consort"
            },

            prestige: 15,
            wealth: 20,
            legitimacy: 40,
            establishedYears: 0
        }
    ],


    /* HUMANOID SPECIES */

    species: [
        {
            id: "human",
            name: "Human",
            category: "Humanoid",
            description:
                "A highly adaptable humanoid species with considerable individual and regional variation.",

            biology: {
                adultAge: 18,
                typicalLifespan: [65, 85],
                potentialLifespan: 115,
                gestationDays: 280,
                reproductiveMaturity: 18,
                typicalReproductiveSpan: [18, 45],
                heightCm: [145, 195]
            },

            startingAge: [20, 32],

            lineageIds: [
                "human_northern",
                "human_lowland",
                "human_coastal"
            ],

            cultureIds: [
                "valerian",
                "nordmark",
                "meridian"
            ],

            meta: {
                "Maturity": "18 years",
                "Typical lifespan": "65–85 years",
                "Gestation": "280 days",
                "Lineages": "3"
            }
        },
        {
            id: "aelari",
            name: "Aelari",
            category: "Humanoid",
            description:
                "A long-lived humanoid species with elongated ears, slow maturation and extended adult life.",

            biology: {
                adultAge: 30,
                typicalLifespan: [140, 190],
                potentialLifespan: 240,
                gestationDays: 390,
                reproductiveMaturity: 30,
                typicalReproductiveSpan: [30, 115],
                heightCm: [155, 210]
            },

            startingAge: [34, 52],

            lineageIds: [
                "aelari_sylvan",
                "aelari_highland"
            ],

            cultureIds: [
                "sylvarin",
                "valerian"
            ],

            meta: {
                "Maturity": "30 years",
                "Typical lifespan": "140–190 years",
                "Gestation": "390 days",
                "Lineages": "2"
            }
        },
        {
            id: "dvarin",
            name: "Dvarin",
            category: "Humanoid",
            description:
                "A compact humanoid species characterized by robust skeletal structures and relatively dense musculature.",

            biology: {
                adultAge: 21,
                typicalLifespan: [85, 120],
                potentialLifespan: 155,
                gestationDays: 310,
                reproductiveMaturity: 21,
                typicalReproductiveSpan: [21, 60],
                heightCm: [125, 165]
            },

            startingAge: [24, 38],

            lineageIds: [
                "dvarin_deepvale",
                "dvarin_surface"
            ],

            cultureIds: [
                "karad",
                "nordmark"
            ],

            meta: {
                "Maturity": "21 years",
                "Typical lifespan": "85–120 years",
                "Gestation": "310 days",
                "Lineages": "2"
            }
        },
        {
            id: "veyran",
            name: "Veyran",
            category: "Humanoid",
            description:
                "A humanoid species with distinctive external ears, diverse pigmentation and heightened auditory sensitivity.",

            biology: {
                adultAge: 19,
                typicalLifespan: [70, 100],
                potentialLifespan: 130,
                gestationDays: 265,
                reproductiveMaturity: 19,
                typicalReproductiveSpan: [19, 50],
                heightCm: [145, 200]
            },

            startingAge: [21, 33],

            lineageIds: [
                "veyran_dusk",
                "veyran_sun"
            ],

            cultureIds: [
                "meridian",
                "ashari"
            ],

            meta: {
                "Maturity": "19 years",
                "Typical lifespan": "70–100 years",
                "Gestation": "265 days",
                "Lineages": "2"
            }
        }
    ],


    /* LINEAGES / BREEDS
       Population tendencies, not fixed characteristics.
    */

    lineages: [
        {
            id: "human_northern",
            name: "Northern Human",
            speciesId: "human",
            category: "Regional population",
            description:
                "Human populations originating in colder northern territories, with diverse appearances and ancestry.",
            meta: {
                "Species": "Human",
                "Origin": "Northern Marches"
            }
        },
        {
            id: "human_lowland",
            name: "Lowland Human",
            speciesId: "human",
            category: "Regional population",
            description:
                "A widespread population originating in fertile inland plains and river valleys.",
            meta: {
                "Species": "Human",
                "Origin": "Crownlands"
            }
        },
        {
            id: "human_coastal",
            name: "Coastal Human",
            speciesId: "human",
            category: "Regional population",
            description:
                "Populations shaped by longstanding migration and contact between maritime settlements.",
            meta: {
                "Species": "Human",
                "Origin": "Meridian Coast"
            }
        },
        {
            id: "aelari_sylvan",
            name: "Sylvan Aelari",
            speciesId: "aelari",
            category: "Regional population",
            description:
                "Aelari populations historically associated with temperate woodland regions.",
            meta: {
                "Species": "Aelari",
                "Origin": "Silverwood"
            }
        },
        {
            id: "aelari_highland",
            name: "Highland Aelari",
            speciesId: "aelari",
            category: "Regional population",
            description:
                "Aelari populations originating in elevated plateaus and mountain valleys.",
            meta: {
                "Species": "Aelari",
                "Origin": "Ironridge"
            }
        },
        {
            id: "dvarin_deepvale",
            name: "Deepvale Dvarin",
            speciesId: "dvarin",
            category: "Regional population",
            description:
                "Dvarin populations with longstanding ancestry in sheltered mountain settlements.",
            meta: {
                "Species": "Dvarin",
                "Origin": "Ironridge"
            }
        },
        {
            id: "dvarin_surface",
            name: "Surface Dvarin",
            speciesId: "dvarin",
            category: "Regional population",
            description:
                "Dvarin populations originating in open valleys and mixed urban settlements.",
            meta: {
                "Species": "Dvarin",
                "Origin": "Northern Marches"
            }
        },
        {
            id: "veyran_dusk",
            name: "Dusk Veyran",
            speciesId: "veyran",
            category: "Regional population",
            description:
                "A Veyran population historically associated with shaded forests and temperate uplands.",
            meta: {
                "Species": "Veyran",
                "Origin": "Silverwood"
            }
        },
        {
            id: "veyran_sun",
            name: "Sun Veyran",
            speciesId: "veyran",
            category: "Regional population",
            description:
                "A Veyran population originating in warm coastal and semi-arid regions.",
            meta: {
                "Species": "Veyran",
                "Origin": "Amber Basin"
            }
        }
    ],


    /* REGIONS */

    regions: [
        {
            id: "crownlands",
            name: "The Crownlands",
            category: "Temperate",
            description:
                "Fertile plains, navigable rivers and densely settled agricultural territories.",
            meta: {
                "Climate": "Temperate",
                "Settlement": "Dense",
                "Resources": "Agriculture, trade"
            }
        },
        {
            id: "northern_marches",
            name: "Northern Marches",
            category: "Continental",
            description:
                "Cold border territories with extensive forests and harsh seasonal variation.",
            meta: {
                "Climate": "Cold continental",
                "Settlement": "Scattered",
                "Resources": "Timber, livestock"
            }
        },
        {
            id: "meridian_coast",
            name: "Meridian Coast",
            category: "Maritime",
            description:
                "A prosperous coastline connecting numerous ports and cultural communities.",
            meta: {
                "Climate": "Warm maritime",
                "Settlement": "Urban coastal",
                "Resources": "Trade, fisheries"
            }
        },
        {
            id: "silverwood",
            name: "Silverwood",
            category: "Woodland",
            description:
                "An extensive forest region with ancient settlements and secluded estates.",
            meta: {
                "Climate": "Temperate",
                "Settlement": "Dispersed",
                "Resources": "Timber, herbs"
            }
        },
        {
            id: "ironridge",
            name: "Ironridge",
            category: "Mountainous",
            description:
                "Mountain valleys, fortified passes and mineral-rich uplands.",
            meta: {
                "Climate": "Alpine",
                "Settlement": "Fortified",
                "Resources": "Metals, stone"
            }
        },
        {
            id: "amber_basin",
            name: "Amber Basin",
            category: "Semi-arid",
            description:
                "Warm inland territories sustained by seasonal rivers and established caravan routes.",
            meta: {
                "Climate": "Semi-arid",
                "Settlement": "River-based",
                "Resources": "Trade, textiles"
            }
        }
    ],


    /* CULTURES
       Culture is independent of genetic ancestry.
    */

    cultures: [
        {
            id: "valerian",
            name: "Valerian",
            category: "Courtly",
            regionId: "crownlands",
            description:
                "A court-oriented culture with extensive written traditions, formal etiquette and codified inheritance.",
            meta: {
                "Origin": "Crownlands",
                "Tradition": "Courtly",
                "Inheritance": "Primogeniture"
            }
        },
        {
            id: "nordmark",
            name: "Nordmark",
            category: "Territorial",
            regionId: "northern_marches",
            description:
                "A culture emphasizing household alliances, territorial obligations and local assemblies.",
            meta: {
                "Origin": "Northern Marches",
                "Tradition": "Household alliances",
                "Inheritance": "Elective within dynasty"
            }
        },
        {
            id: "meridian",
            name: "Meridian",
            category: "Maritime",
            regionId: "meridian_coast",
            description:
                "A cosmopolitan culture shaped by merchant families, maritime law and international marriages.",
            meta: {
                "Origin": "Meridian Coast",
                "Tradition": "Mercantile",
                "Inheritance": "Equal partition"
            }
        },
        {
            id: "sylvarin",
            name: "Sylvarin",
            category: "Woodland",
            regionId: "silverwood",
            description:
                "A culture maintaining extensive genealogical records and traditions of stewardship.",
            meta: {
                "Origin": "Silverwood",
                "Tradition": "Stewardship",
                "Inheritance": "Seniority"
            }
        },
        {
            id: "karad",
            name: "Karad",
            category: "Mountain",
            regionId: "ironridge",
            description:
                "A culture organized around household charters, craftsmanship and collective obligations.",
            meta: {
                "Origin": "Ironridge",
                "Tradition": "Household charters",
                "Inheritance": "Designated heir"
            }
        },
        {
            id: "ashari",
            name: "Ashari",
            category: "Riverine",
            regionId: "amber_basin",
            description:
                "A culture shaped by extended family networks, seasonal gatherings and trade routes.",
            meta: {
                "Origin": "Amber Basin",
                "Tradition": "Extended kinship",
                "Inheritance": "Family designation"
            }
        }
    ],


    /* TITLES */

    titles: [
        {
            id: "monarch",
            name: "King / Queen",
            category: "Royal",
            rank: 90,
            description: "The sovereign ruler of a kingdom.",
            meta: {
                "Rank": "90",
                "Authority": "Sovereign"
            }
        },
        {
            id: "royal_consort",
            name: "Royal Consort",
            category: "Royal",
            rank: 85,
            description:
                "The spouse of a reigning monarch, without automatic sovereign authority.",
            meta: {
                "Rank": "85",
                "Authority": "Consort"
            }
        },
        {
            id: "prince",
            name: "Prince / Princess",
            category: "Royal",
            rank: 80,
            description:
                "A royal title commonly held by members of a sovereign dynasty.",
            meta: {
                "Rank": "80"
            }
        },
        {
            id: "duke",
            name: "Duke / Duchess",
            category: "High nobility",
            rank: 70,
            description:
                "A high-ranking noble associated with a duchy or comparable estate.",
            meta: {
                "Rank": "70"
            }
        },
        {
            id: "marquess",
            name: "Marquess / Marchioness",
            category: "High nobility",
            rank: 60,
            description:
                "A noble title historically associated with strategically important territories.",
            meta: {
                "Rank": "60"
            }
        },
        {
            id: "count",
            name: "Count / Countess",
            category: "Nobility",
            rank: 50,
            description:
                "A hereditary or appointed noble title associated with a county.",
            meta: {
                "Rank": "50"
            }
        },
        {
            id: "viscount",
            name: "Viscount / Viscountess",
            category: "Nobility",
            rank: 40,
            description: "An intermediate aristocratic title.",
            meta: {
                "Rank": "40"
            }
        },
        {
            id: "baron",
            name: "Baron / Baroness",
            category: "Lesser nobility",
            rank: 30,
            description:
                "A noble title frequently associated with a modest estate.",
            meta: {
                "Rank": "30"
            }
        },
        {
            id: "lord",
            name: "Lord / Lady",
            category: "Courtesy",
            rank: 20,
            description:
                "A noble or courtesy designation whose authority depends on local law.",
            meta: {
                "Rank": "20"
            }
        }
    ],


    /* PERSONALITY TRAITS
       No trait is universally beneficial or harmful.
    */

    traits: [
        {
            id: "patient",
            name: "Patient",
            category: "Temperament",
            description:
                "Generally willing to tolerate delays and gradual progress."
        },
        {
            id: "impulsive",
            name: "Impulsive",
            category: "Temperament",
            description:
                "Inclined to act quickly without extensive deliberation."
        },
        {
            id: "reserved",
            name: "Reserved",
            category: "Social",
            description:
                "Prefers measured social engagement and personal privacy."
        },
        {
            id: "gregarious",
            name: "Gregarious",
            category: "Social",
            description:
                "Enjoys frequent social interaction and companionship."
        },
        {
            id: "ambitious",
            name: "Ambitious",
            category: "Motivation",
            description:
                "Places considerable importance on personal achievement."
        },
        {
            id: "content",
            name: "Content",
            category: "Motivation",
            description:
                "Often satisfied with existing circumstances and achievements."
        },
        {
            id: "compassionate",
            name: "Compassionate",
            category: "Interpersonal",
            description:
                "Frequently considers the suffering and needs of others."
        },
        {
            id: "pragmatic",
            name: "Pragmatic",
            category: "Decision-making",
            description:
                "Prioritizes practical outcomes when evaluating choices."
        },
        {
            id: "curious",
            name: "Curious",
            category: "Intellectual",
            description:
                "Frequently seeks new information and experiences."
        },
        {
            id: "cautious",
            name: "Cautious",
            category: "Decision-making",
            description:
                "Prefers to evaluate potential risks before committing."
        },
        {
            id: "dutiful",
            name: "Dutiful",
            category: "Values",
            description:
                "Places importance on fulfilling perceived obligations."
        },
        {
            id: "independent",
            name: "Independent",
            category: "Values",
            description:
                "Values autonomy and personal decision-making."
        }
    ],


    /* PHYSICAL TRAITS */

    physicalTraits: [
        {
            id: "eye_color",
            name: "Eye Colour",
            category: "Pigmentation",
            description:
                "Iris pigmentation resulting from multiple genetic and developmental influences.",
            meta: {
                "Model": "Polygenic",
                "Variation": "Continuous and categorical"
            }
        },
        {
            id: "hair_color",
            name: "Hair Colour",
            category: "Pigmentation",
            description:
                "Hair pigmentation, potentially changing with age and other influences.",
            meta: {
                "Model": "Polygenic"
            }
        },
        {
            id: "skin_color",
            name: "Skin Pigmentation",
            category: "Pigmentation",
            description:
                "A continuous spectrum influenced by inherited variation and environmental exposure.",
            meta: {
                "Model": "Polygenic"
            }
        },
        {
            id: "height",
            name: "Stature",
            category: "Morphology",
            description:
                "Adult height influenced by inherited variation, nutrition and development.",
            meta: {
                "Model": "Multifactorial"
            }
        },
        {
            id: "hair_texture",
            name: "Hair Texture",
            category: "Morphology",
            description:
                "Variation in hair structure, curl pattern and thickness.",
            meta: {
                "Model": "Polygenic"
            }
        },
        {
            id: "ear_shape",
            name: "Ear Morphology",
            category: "Morphology",
            description:
                "Variation in external ear size and shape across individuals and species.",
            meta: {
                "Model": "Developmental and genetic"
            }
        }
    ],


    /* ABSTRACT SIMULATION GENES
       Fictional loci, not literal real-world human genes.
    */

    genes: [
        {
            id: "pigment_a",
            name: "PIG-A",
            category: "Pigmentation",
            alleles: ["P0", "P1", "P2", "P3"],
            model: "additive",
            description:
                "An abstract locus contributing to overall pigmentation intensity.",
            meta: {
                "Alleles": "P0, P1, P2, P3",
                "Expression": "Additive"
            }
        },
        {
            id: "pigment_b",
            name: "PIG-B",
            category: "Pigmentation",
            alleles: ["B0", "B1", "B2"],
            model: "modifier",
            description:
                "An abstract pigmentation modifier affecting expression alongside other loci.",
            meta: {
                "Alleles": "B0, B1, B2",
                "Expression": "Modifier"
            }
        },
        {
            id: "stature_a",
            name: "STA-A",
            category: "Development",
            alleles: ["S0", "S1", "S2"],
            model: "additive",
            description:
                "One of several abstract genetic contributors to adult stature.",
            meta: {
                "Alleles": "S0, S1, S2",
                "Expression": "Additive"
            }
        },
        {
            id: "hair_a",
            name: "HAI-A",
            category: "Morphology",
            alleles: ["H0", "H1", "H2"],
            model: "modifier",
            description:
                "A simplified locus contributing to hair structure.",
            meta: {
                "Alleles": "H0, H1, H2",
                "Expression": "Modifier"
            }
        },
        {
            id: "sensory_a",
            name: "SEN-A",
            category: "Sensory development",
            alleles: ["N", "v"],
            model: "recessive",
            description:
                "A fictional locus reserved for a future model of sensory development.",
            meta: {
                "Alleles": "N, v",
                "Expression": "Recessive model"
            }
        }
    ],


    /* GENETIC VARIATION */

    mutations: [
        {
            id: "novel_allele",
            name: "Novel Allelic Variant",
            category: "Sequence variation",
            description:
                "A newly occurring genetic variant. Its effect may be neutral, beneficial, harmful or context-dependent.",
            meta: {
                "Inheritance": "Potentially heritable"
            }
        },
        {
            id: "regulatory_variant",
            name: "Regulatory Variant",
            category: "Gene regulation",
            description:
                "A variation affecting when, where or how strongly a genetic sequence is expressed.",
            meta: {
                "Expression": "Variable"
            }
        },
        {
            id: "mosaicism",
            name: "Genetic Mosaicism",
            category: "Developmental variation",
            description:
                "The presence of genetically distinct cell populations within one individual.",
            meta: {
                "Inheritance": "Depends on affected cells"
            }
        },
        {
            id: "copy_number",
            name: "Copy Number Variation",
            category: "Structural variation",
            description:
                "Variation in the number of copies of a genetic segment.",
            meta: {
                "Expression": "Variable"
            }
        }
    ],


    /* HEALTH CONDITIONS */

    conditions: [
        {
            id: "bleeding_disorder",
            name: "Hereditary Bleeding Disorder",
            category: "Hereditary",
            description:
                "A condition affecting normal blood clotting, with variable severity.",
            meta: {
                "Onset": "Usually congenital",
                "Inheritance": "Subtype-dependent"
            }
        },
        {
            id: "respiratory_condition",
            name: "Chronic Respiratory Condition",
            category: "Multifactorial",
            description:
                "A persistent respiratory condition influenced by biological and environmental factors.",
            meta: {
                "Onset": "Variable"
            }
        },
        {
            id: "joint_condition",
            name: "Chronic Joint Condition",
            category: "Multifactorial",
            description:
                "A condition affecting joint function, potentially influenced by age, injury or inherited factors.",
            meta: {
                "Onset": "Variable"
            }
        }
    ],


    /* DISABILITIES
       Not synonymous with illness or genetic mutation.
    */

    disabilities: [
        {
            id: "hearing_loss",
            name: "Hearing Loss",
            category: "Sensory",
            description:
                "Partial or profound differences in hearing ability, which may be congenital or acquired.",
            meta: {
                "Onset": "Congenital or acquired",
                "Support": "Communication accommodations"
            }
        },
        {
            id: "vision_impairment",
            name: "Visual Impairment",
            category: "Sensory",
            description:
                "A range of visual limitations with differing causes and support requirements.",
            meta: {
                "Onset": "Congenital or acquired",
                "Support": "Accessible environment"
            }
        },
        {
            id: "mobility_impairment",
            name: "Mobility Impairment",
            category: "Physical",
            description:
                "Differences in mobility that may affect movement or physical accessibility.",
            meta: {
                "Onset": "Variable",
                "Support": "Mobility accommodations"
            }
        },
        {
            id: "limb_difference",
            name: "Limb Difference",
            category: "Physical",
            description:
                "Congenital or acquired differences in limb development or anatomy.",
            meta: {
                "Onset": "Congenital or acquired",
                "Support": "Individualized"
            }
        }
    ],


    /* CHARACTER ATTRIBUTES */

    attributes: [
        {
            id: "constitution",
            name: "Constitution",
            category: "Physical",
            description:
                "General physical resilience, separate from specific conditions."
        },
        {
            id: "intellect",
            name: "Intellect",
            category: "Cognitive",
            description:
                "A simplified measure of reasoning and learning aptitude."
        },
        {
            id: "charisma",
            name: "Charisma",
            category: "Social",
            description:
                "Ability to engage, persuade and communicate with others."
        },
        {
            id: "discipline",
            name: "Discipline",
            category: "Behavioral",
            description:
                "Capacity for sustained effort and self-regulation."
        },
        {
            id: "perception",
            name: "Perception",
            category: "Cognitive",
            description:
                "Awareness and interpretation of surrounding circumstances."
        },
        {
            id: "adaptability",
            name: "Adaptability",
            category: "Behavioral",
            description:
                "Capacity to adjust to changing circumstances."
        }
    ],


    /* NAME POOLS */

    names: {
        valerian: {
            male: [
                "Adrian", "Edmund", "Lucian",
                "Alaric", "Cedric", "Julian",
                "Arthur", "Tristan", "Victor"
            ],
            female: [
                "Eleanor", "Adeline", "Cecilia",
                "Isolde", "Beatrice", "Clara",
                "Matilda", "Rosalie", "Helena"
            ],
            houses: [
                "Valemont", "Ashbourne", "Evermere",
                "Ravenhurst", "Bellgrave", "Rosewick"
            ]
        },

        nordmark: {
            male: [
                "Eirik", "Soren", "Leif",
                "Halvard", "Stellan", "Torsten"
            ],
            female: [
                "Astrid", "Sigrid", "Freya",
                "Ingrid", "Runa", "Solveig"
            ],
            houses: [
                "Wintermark", "Frostvale",
                "Ironwood", "Stormholt"
            ]
        },

        meridian: {
            male: [
                "Cassian", "Lorenzo", "Dario",
                "Leandro", "Matteo", "Silvan"
            ],
            female: [
                "Aurelia", "Lucia", "Marina",
                "Serena", "Viola", "Celeste"
            ],
            houses: [
                "Maravelle", "Solmere",
                "Varenza", "Corvelli"
            ]
        },

        sylvarin: {
            male: [
                "Aelion", "Theren", "Caelan",
                "Vaelor", "Elaris", "Lethan"
            ],
            female: [
                "Liora", "Aelira", "Serelis",
                "Naevia", "Elyra", "Thalia"
            ],
            houses: [
                "Silverbough", "Moonvale",
                "Evershade", "Dawnmere"
            ]
        },

        karad: {
            male: [
                "Bram", "Doran", "Garran",
                "Torren", "Aldren", "Borin"
            ],
            female: [
                "Mara", "Hedra", "Bryna",
                "Dagna", "Kara", "Orla"
            ],
            houses: [
                "Stoneward", "Deepforge",
                "Ironhall", "Coppervein"
            ]
        },

        ashari: {
            male: [
                "Azar", "Samir", "Idris",
                "Rayan", "Nadir", "Zahir"
            ],
            female: [
                "Amara", "Nahla", "Soraya",
                "Lina", "Zaria", "Samira"
            ],
            houses: [
                "Amberveil", "Sahir",
                "Dunewater", "Azrani"
            ]
        }
    },


    /* DATABASE NAVIGATION */

    databaseCategories: [
        {
            id: "species",
            name: "Species",
            icon: "◇",
            description:
                "The humanoid species inhabiting the world and their biological foundations."
        },
        {
            id: "lineages",
            name: "Breeds & Lineages",
            icon: "◈",
            description:
                "Regional populations and ancestral variation within species."
        },
        {
            id: "cultures",
            name: "Cultures",
            icon: "✧",
            description:
                "Traditions, social structures, inheritance customs and cultural identities."
        },
        {
            id: "regions",
            name: "Regions",
            icon: "⌖",
            description:
                "Geographical environments and their regional characteristics."
        },
        {
            id: "titles",
            name: "Titles",
            icon: "♔",
            description:
                "Royal, aristocratic and courtesy titles within the social hierarchy."
        },
        {
            id: "traits",
            name: "Personality Traits",
            icon: "✦",
            description:
                "Individual behavioral tendencies and personality characteristics."
        },
        {
            id: "physicalTraits",
            name: "Physical Traits",
            icon: "○",
            description:
                "Visible physical variation and its underlying influences."
        },
        {
            id: "genes",
            name: "Genes",
            icon: "∞",
            description:
                "Abstract genetic loci reserved for the future inheritance system."
        },
        {
            id: "mutations",
            name: "Mutations",
            icon: "✳",
            description:
                "Forms of genetic variation and their possible expression."
        },
        {
            id: "conditions",
            name: "Health Conditions",
            icon: "✚",
            description:
                "Hereditary, developmental and acquired health conditions."
        },
        {
            id: "disabilities",
            name: "Disabilities",
            icon: "◉",
            description:
                "Functional differences and individual accessibility requirements."
        },
        {
            id: "attributes",
            name: "Attributes",
            icon: "▤",
            description:
                "Core character attributes reserved for future simulation systems."
        }
    ]

};
