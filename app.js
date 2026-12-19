
"use strict";

/* ==================================================
   LINEAGE — APPLICATION
   Version 0.1.0
================================================== */

(() => {

    /* ==================================================
       UTILITIES
    ================================================== */

    const $ = selector => document.querySelector(selector);

    const $$ = selector =>
        Array.from(document.querySelectorAll(selector));

    const clone = value =>
        JSON.parse(JSON.stringify(value));

    const randomInt = (min, max) =>
        Math.floor(Math.random() * (max - min + 1)) + min;

    const pick = array =>
        array[Math.floor(Math.random() * array.length)];

    const clamp = (value, min, max) =>
        Math.max(min, Math.min(max, value));

    const uid = () =>
        globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const byId = (collection, id) =>
        DATA[collection]?.find(entry => entry.id === id);

    const esc = value =>
        String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );

    const formatDate = value => {
        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "Unknown"
            : date.toLocaleDateString();
    };

    const now = () => new Date().toISOString();


    /* ==================================================
       APPLICATION STATE
    ================================================== */

    const state = {

        screen: "home",

        saves: [null, null, null],

        activeSlot: null,
        game: null,

        databaseCategory: "species",

        creation: null,

        camera: {
            x: 0,
            y: 0,
            zoom: 1
        }
    };

    let toastTimer = null;
    let cameraFrame = null;


    /* ==================================================
       SAVE VALIDATION
    ================================================== */

    function validateGame(game) {

        if (!game || typeof game !== "object") {
            return false;
        }

        if (game.schemaVersion !== DATA.schemaVersion) {
            return false;
        }

        if (
            typeof game.id !== "string" ||
            typeof game.houseName !== "string" ||
            !game.houseName.trim() ||
            game.houseName.length > 40
        ) {
            return false;
        }

        if (
            !byId("species", game.speciesId) ||
            !byId("branches", game.branchId) ||
            !byId("difficulties", game.difficultyId)
        ) {
            return false;
        }

        if (!Number.isFinite(game.year)) {
            return false;
        }

        if (
            !game.characters ||
            typeof game.characters !== "object" ||
            Array.isArray(game.characters)
        ) {
            return false;
        }

        const characters = Object.values(game.characters);

        if (characters.length < 2) {
            return false;
        }

        for (const character of characters) {

            if (
                !character ||
                typeof character.id !== "string" ||
                !Object.hasOwn(game.characters, character.id) ||
                game.characters[character.id] !== character ||
                typeof character.firstName !== "string" ||
                typeof character.houseName !== "string" ||
                !["male", "female"].includes(character.sex) ||
                !Number.isFinite(character.age) ||
                character.age < 0 ||
                !byId("species", character.speciesId)
            ) {
                return false;
            }
        }

        if (
            !Object.hasOwn(game.characters, game.founderId) ||
            !Object.hasOwn(game.characters, game.spouseId) ||
            game.founderId === game.spouseId
        ) {
            return false;
        }

        if (!Array.isArray(game.unions)) {
            return false;
        }

        for (const union of game.unions) {

            if (
                !union ||
                !Array.isArray(union.partnerIds) ||
                union.partnerIds.length !== 2 ||
                union.partnerIds[0] === union.partnerIds[1] ||
                !union.partnerIds.every(id =>
                    Object.hasOwn(game.characters, id)
                )
            ) {
                return false;
            }
        }

        return true;
    }


    /* ==================================================
       PERSISTENCE
    ================================================== */

    function loadSaves() {

        try {

            const raw = localStorage.getItem(
                DATA.config.storageKey
            );

            if (!raw) return;

            const parsed = JSON.parse(raw);

            if (
                !Array.isArray(parsed) ||
                parsed.length !== DATA.config.saveSlots ||
                !parsed.every(game =>
                    game === null || validateGame(game)
                )
            ) {
                throw new Error("Unsupported save data");
            }

            state.saves = parsed;

        } catch (error) {

            console.error(error);

            notify(
                "Existing saves could not be loaded. " +
                "They have not been overwritten."
            );

            state.storageBlocked = true;
        }
    }


    function persistSaves(nextSaves = state.saves) {

        if (state.storageBlocked) {
            notify("Saving is blocked by unreadable stored data.");
            return false;
        }

        try {

            localStorage.setItem(
                DATA.config.storageKey,
                JSON.stringify(nextSaves)
            );

            state.saves = nextSaves;

            return true;

        } catch (error) {

            console.error(error);

            notify(
                "Local saving failed. Export a backup " +
                "to preserve your data."
            );

            return false;
        }
    }


    function saveCurrentGame() {

        if (
            !state.game ||
            state.activeSlot === null
        ) {
            return false;
        }

        state.game.updatedAt = now();

        state.game.camera = {
            ...state.camera
        };

        const nextSaves = state.saves.slice();

        nextSaves[state.activeSlot] = clone(state.game);

        const success = persistSaves(nextSaves);

        $("#save-indicator").innerHTML = success
            ? "<span></span> Saved"
            : "Not saved";

        return success;
    }


    function deleteSave(index) {

        const game = state.saves[index];

        if (!game) return;

        openModal(
            "Delete Chronicle",
            `<p>Delete House ${esc(game.houseName)}?
            This cannot be undone without an exported backup.</p>`,
            [
                {
                    label: "Delete permanently",
                    className: "danger",
                    action: () => {

                        const nextSaves = state.saves.slice();

                        nextSaves[index] = null;

                        if (!persistSaves(nextSaves)) return;

                        closeModal();
                        renderSaveSlots();
                        notify("Chronicle deleted.");
                    }
                },
                {
                    label: "Cancel",
                    action: closeModal
                }
            ]
        );
    }


    /* ==================================================
       IMPORT / EXPORT
    ================================================== */

    function exportSaves() {

        const saves = clone(state.saves);

        if (
            state.game &&
            state.activeSlot !== null
        ) {
            saves[state.activeSlot] = clone(state.game);
            saves[state.activeSlot].camera = {
                ...state.camera
            };
        }

        const payload = {
            format: "lineage-backup",
            schemaVersion: DATA.schemaVersion,
            version: DATA.version,
            exportedAt: now(),
            saves
        };

        const blob = new Blob(
            [JSON.stringify(payload, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const anchor = document.createElement("a");

        anchor.href = url;

        anchor.download =
            `lineage-backup-${now().slice(0, 10)}.json`;

        document.body.appendChild(anchor);

        anchor.click();
        anchor.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        notify("Backup prepared.");
    }


    async function importSaves(file) {

        if (!file) return;

        try {

            if (file.size > 10 * 1024 * 1024) {
                throw new Error("Backup exceeds 10 MB.");
            }

            const parsed = JSON.parse(await file.text());

            if (
                parsed.format !== "lineage-backup" ||
                parsed.schemaVersion !== DATA.schemaVersion ||
                !Array.isArray(parsed.saves) ||
                parsed.saves.length !== DATA.config.saveSlots ||
                !parsed.saves.every(game =>
                    game === null || validateGame(game)
                )
            ) {
                throw new Error(
                    "Invalid or incompatible Lineage backup."
                );
            }

            const occupied = parsed.saves.filter(Boolean).length;

            openModal(
                "Import Chronicles",
                `<p>This backup contains ${occupied}
                chronicle(s).</p>
                <p style="margin-top:12px">
                Importing will replace all three local save slots,
                including empty slots. Export your current saves
                first if you wish to preserve them.</p>`,
                [
                    {
                        label: "Replace local saves",
                        className: "primary",
                        action: () => {

                            const previouslyBlocked =
                                state.storageBlocked;

                            state.storageBlocked = false;

                            if (!persistSaves(clone(parsed.saves))) {
                                state.storageBlocked =
                                    previouslyBlocked;

                                return;
                            }

                            state.game = null;
                            state.activeSlot = null;
                            state.creation = null;

                            closeModal();
                            showScreen("saves");

                            notify("Chronicles imported.");
                        }
                    },
                    {
                        label: "Export current saves first",
                        action: exportSaves
                    },
                    {
                        label: "Cancel",
                        action: closeModal
                    }
                ]
            );

        } catch (error) {

            notify(error.message || "Import failed.");

        } finally {

            $("#import-file").value = "";
        }
    }


    /* ==================================================
       SCREEN NAVIGATION
    ================================================== */

    function showScreen(screen) {

        $$(".screen").forEach(element => {
            element.classList.remove("active");
        });

        const target = $(`#screen-${screen}`);

        if (!target) return;

        target.classList.add("active");

        state.screen = screen;

        if (screen === "saves") {
            renderSaveSlots();
        }

        if (screen === "database") {
            renderDatabaseCategories();
            renderDatabase();
        }

        if (screen === "creation") {
            renderCreation();
        }
    }


    /* ==================================================
       SAVE SLOT INTERFACE
    ================================================== */

    function renderSaveSlots() {

        $("#save-slots").innerHTML = state.saves.map(
            (game, index) => {

                const number = String(index + 1)
                    .padStart(2, "0");

                if (!game) {

                    return `
                        <article class="save-card empty">

                            <div class="save-slot-number">
                                CHRONICLE ${number}
                            </div>

                            <div class="save-emblem">◇</div>

                            <h3>Unwritten</h3>

                            <p>No dynasty established.</p>

                            <div class="save-card-actions">

                                <button
                                    class="button primary"
                                    data-action="new-game"
                                    data-slot="${index}"
                                >
                                    Begin a Dynasty
                                </button>

                            </div>

                        </article>
                    `;
                }

                const branch = byId(
                    "branches",
                    game.branchId
                );

                const difficulty = byId(
                    "difficulties",
                    game.difficultyId
                );

                return `
                    <article class="save-card">

                        <div class="save-slot-number">
                            CHRONICLE ${number}
                        </div>

                        <div class="save-emblem">♔</div>

                        <h3>House ${esc(game.houseName)}</h3>

                        <p>
                            ${esc(branch?.name)}
                            · ${esc(difficulty?.name)}
                        </p>

                        <p>
                            Year ${esc(game.year)}
                            · ${Object.keys(game.characters).length}
                            members
                        </p>

                        <p>
                            Last saved ${formatDate(game.updatedAt)}
                        </p>

                        <div class="save-card-actions">

                            <button
                                class="button primary"
                                data-action="continue-game"
                                data-slot="${index}"
                            >
                                Continue
                            </button>

                            <button
                                class="button danger"
                                data-action="delete-save"
                                data-slot="${index}"
                            >
                                Delete
                            </button>

                        </div>

                    </article>
                `;
            }
        ).join("");
    }


    /* ==================================================
       DATABASE
    ================================================== */

    function renderDatabaseCategories() {

        $("#database-categories").innerHTML =
            DATA.databaseCategories.map(category => `

                <button
                    class="category-button ${
                        state.databaseCategory === category.id
                            ? "active"
                            : ""
                    }"
                    data-action="database-category"
                    data-category="${esc(category.id)}"
                >

                    <span>${esc(category.icon)}</span>

                    <span>${esc(category.name)}</span>

                    <span class="category-count">
                        ${DATA[category.id].length}
                    </span>

                </button>

            `).join("");
    }


    function renderDatabase() {

        const category = DATA.databaseCategories.find(
            entry => entry.id === state.databaseCategory
        );

        if (!category) return;

        const query = $("#database-search")
            .value
            .trim()
            .toLowerCase();

        const entries = DATA[category.id].filter(entry => {

            const searchable = [
                entry.name,
                entry.description,
                entry.category,
                ...Object.values(entry.meta || {})
            ].join(" ").toLowerCase();

            return searchable.includes(query);
        });

        $("#database-title").textContent = category.name;

        $("#database-description").textContent =
            category.description;

        $("#database-entries").innerHTML = entries.length
            ? entries.map(renderDatabaseCard).join("")
            : `<div class="empty-message">
                No matching records.
               </div>`;
    }


    function renderDatabaseCard(entry) {

        const metadata = Object.entries(entry.meta || {})
            .map(([key, value]) => `

                <div class="meta-row">
                    <span>${esc(key)}</span>
                    <span>${esc(value)}</span>
                </div>

            `).join("");

        return `
            <article class="database-card">

                <span class="tag">
                    ${esc(entry.category || "Reference")}
                </span>

                <h3>${esc(entry.name)}</h3>

                <p>${esc(entry.description)}</p>

                ${metadata
                    ? `<div class="entry-meta">${metadata}</div>`
                    : ""
                }

            </article>
        `;
    }


    /* ==================================================
       CHARACTER GENERATION
    ================================================== */

    function generateAttributes() {

        const attributes = {};

        for (const attribute of DATA.attributes) {

            attributes[attribute.id] = Math.round(
                (
                    randomInt(35, 65) +
                    randomInt(35, 65) +
                    randomInt(35, 65)
                ) / 3
            );
        }

        return attributes;
    }


    function generateGenome() {

        const genome = {};

        for (const gene of DATA.genes) {

            // Neutral placeholder genotypes.
            // Actual population frequencies and inheritance
            // will be introduced in the genetics update.

            genome[gene.id] = [
                gene.alleles[0],
                gene.alleles[0]
            ];
        }

        return genome;
    }


    function generateCharacter(
        speciesId,
        sex = "male",
        cultureId = null
    ) {

        const species = byId("species", speciesId);

        cultureId ||= pick(species.cultureIds);

        const culture = byId("cultures", cultureId);

        const names = DATA.names[cultureId];

        const lineageId = pick(species.lineageIds);

        const age = randomInt(...species.startingAge);

        return {

            id: uid(),

            firstName: pick(names[sex]),
            houseName: pick(names.houses),

            sex,

            speciesId,
            lineageId,
            cultureId,
            regionId: culture.regionId,

            age,
            birthYear: DATA.config.startingYear - age,
            deathYear: null,

            alive: true,

            title: null,

            ancestry: [
                {
                    speciesId,
                    lineageId,
                    proportion: 1
                }
            ],

            attributes: generateAttributes(),

            genome: generateGenome(),

            traits: [],
            physicalTraits: {},
            mutations: [],
            conditions: [],
            disabilities: [],

            health: {
                status: "stable"
            },

            relationships: {
                parents: [],
                children: [],
                spouses: [],
                siblings: []
            },

            history: [],

            generation: 0
        };
    }


    /* ==================================================
       CREATION WIZARD
    ================================================== */

    const creationSteps = [
        "Difficulty",
        "Species",
        "Standing",
        "Founder",
        "Spouse"
    ];


    function startCreation(slot) {

        if (
            !Number.isInteger(slot) ||
            slot < 0 ||
            slot >= DATA.config.saveSlots ||
            state.saves[slot]
        ) {
            return;
        }

        state.creation = {

            slot,
            step: 0,

            difficultyId: "normal",
            speciesId: "human",
            branchId: "noble",

            founder: null,
            spouse: null
        };

        showScreen("creation");
    }


    function choiceCards(
        entries,
        selected,
        field
    ) {

        return `
            <div class="choice-grid">

                ${entries.map(entry => `

                    <button
                        class="choice-card ${
                            selected === entry.id
                                ? "selected"
                                : ""
                        }"
                        data-action="creation-choice"
                        data-field="${esc(field)}"
                        data-value="${esc(entry.id)}"
                        aria-pressed="${selected === entry.id}"
                    >

                        <h3>${esc(entry.name)}</h3>

                        <p>${esc(entry.description)}</p>

                    </button>

                `).join("")}

            </div>
        `;
    }


    function renderCreation() {

        const creation = state.creation;

        if (!creation) return;

        $("#creation-progress").innerHTML =
            creationSteps.map((name, index) => `

                <div class="progress-step ${
                    index === creation.step
                        ? "active"
                        : index < creation.step
                            ? "complete"
                            : ""
                }">

                    ${index + 1}. ${name}

                </div>

            `).join("");

        $("#creation-back").disabled =
            creation.step === 0;

        $("#creation-next").textContent =
            creation.step === creationSteps.length - 1
                ? "Establish Dynasty"
                : "Continue";

        let html = "";

        switch (creation.step) {

            case 0:

                html = `
                    <h2>Choose your experience</h2>

                    <p class="creation-description">
                        Establish the rules under which your
                        dynasty will eventually develop.
                    </p>

                    ${choiceCards(
                        DATA.difficulties,
                        creation.difficultyId,
                        "difficultyId"
                    )}
                `;

                break;

            case 1:

                html = `
                    <h2>Choose your species</h2>

                    <p class="creation-description">
                        Determine the biological foundation
                        of your starting dynasty.
                    </p>

                    ${choiceCards(
                        DATA.species,
                        creation.speciesId,
                        "speciesId"
                    )}
                `;

                break;

            case 2:

                html = `
                    <h2>Choose your standing</h2>

                    <p class="creation-description">
                        Not every great dynasty begins
                        upon a throne.
                    </p>

                    ${choiceCards(
                        DATA.branches,
                        creation.branchId,
                        "branchId"
                    )}
                `;

                break;

            case 3:

                creation.founder ||= generateCharacter(
                    creation.speciesId
                );

                html = renderCharacterForm(
                    creation.founder,
                    "founder"
                );

                break;

            case 4:

                creation.spouse ||= generateCharacter(
                    creation.speciesId,
                    creation.founder.sex === "male"
                        ? "female"
                        : "male"
                );

                html = renderCharacterForm(
                    creation.spouse,
                    "spouse"
                );

                break;
        }

        $("#creation-content").innerHTML = html;

        $("#creation-content").scrollTop = 0;
    }


    function renderCharacterForm(character, role) {

        const species = byId(
            "species",
            character.speciesId
        );

        const branch = byId(
            "branches",
            state.creation.branchId
        );

        const title = role === "founder"
            ? branch.founderTitles[character.sex]
            : branch.spouseTitles[character.sex];

        const options = (collection, ids, selected) =>
            ids.map(id => {

                const entry = byId(collection, id);

                return `
                    <option
                        value="${esc(id)}"
                        ${id === selected ? "selected" : ""}
                    >
                        ${esc(entry.name)}
                    </option>
                `;
            }).join("");

        return `
            <h2>
                ${role === "founder"
                    ? "The Founder"
                    : "The Founding Spouse"
                }
            </h2>

            <p class="creation-description">
                ${role === "founder"
                    ? "An ordinary individual at the beginning of an extraordinary possibility."
                    : "Establish the first marriage of your dynasty."
                }
            </p>

            <div class="character-preview">

                <div class="preview-portrait">♙</div>

                <div>
                    <h3 id="preview-name">
                        ${esc(character.firstName)}
                        ${esc(character.houseName)}
                    </h3>

                    <p>
                        ${esc(title)} · ${esc(species.name)}
                    </p>
                </div>

            </div>

            <form id="character-form">

                <div class="field-grid">

                    <div class="field">

                        <label for="character-first-name">
                            Given name
                        </label>

                        <input
                            id="character-first-name"
                            name="firstName"
                            value="${esc(character.firstName)}"
                            maxlength="30"
                            required
                        >

                    </div>

                    <div class="field">

                        <label for="character-house">
                            ${role === "founder"
                                ? "Dynasty name"
                                : "Birth house"
                            }
                        </label>

                        <input
                            id="character-house"
                            name="houseName"
                            value="${esc(character.houseName)}"
                            maxlength="40"
                            required
                        >

                    </div>

                    <div class="field">

                        <label for="character-sex">
                            Sex
                        </label>

                        <select
                            id="character-sex"
                            name="sex"
                        >
                            <option value="male"
                                ${character.sex === "male"
                                    ? "selected" : ""}>
                                Male
                            </option>

                            <option value="female"
                                ${character.sex === "female"
                                    ? "selected" : ""}>
                                Female
                            </option>
                        </select>

                    </div>

                    <div class="field">

                        <label for="character-age">
                            Age
                        </label>

                        <input
                            id="character-age"
                            name="age"
                            type="number"
                            min="${species.startingAge[0]}"
                            max="${species.startingAge[1]}"
                            value="${character.age}"
                            required
                        >

                    </div>

                    <div class="field">

                        <label for="character-lineage">
                            Lineage
                        </label>

                        <select
                            id="character-lineage"
                            name="lineageId"
                        >
                            ${options(
                                "lineages",
                                species.lineageIds,
                                character.lineageId
                            )}
                        </select>

                    </div>

                    <div class="field">

                        <label for="character-culture">
                            Culture
                        </label>

                        <select
                            id="character-culture"
                            name="cultureId"
                        >
                            ${options(
                                "cultures",
                                DATA.cultures.map(c => c.id),
                                character.cultureId
                            )}
                        </select>

                    </div>

                </div>

                <button
                    type="button"
                    class="button"
                    data-action="randomize-character"
                >
                    ↻ Randomize Character
                </button>

            </form>
        `;
    }


    function readCharacterForm(validate = true) {

        const creation = state.creation;

        if (!creation || creation.step < 3) {
            return true;
        }

        const form = $("#character-form");

        if (!form) return false;

        if (validate && !form.reportValidity()) {
            return false;
        }

        const role = creation.step === 3
            ? "founder"
            : "spouse";

        const character = creation[role];

        const values = Object.fromEntries(
            new FormData(form).entries()
        );

        if (
            validate &&
            (
                !values.firstName.trim() ||
                !values.houseName.trim()
            )
        ) {
            notify("Names cannot be empty.");
            return false;
        }

        const species = byId(
            "species",
            character.speciesId
        );

        const age = Number(values.age);

        character.firstName = values.firstName.trim();

        character.houseName = values.houseName.trim();

        character.sex = values.sex;

        character.age = Number.isFinite(age)
            ? clamp(
                Math.round(age),
                species.startingAge[0],
                species.startingAge[1]
            )
            : species.startingAge[0];

        character.birthYear =
            DATA.config.startingYear - character.age;

        character.lineageId = values.lineageId;

        character.cultureId = values.cultureId;

        character.regionId = byId(
            "cultures",
            character.cultureId
        ).regionId;

        character.ancestry = [
            {
                speciesId: character.speciesId,
                lineageId: character.lineageId,
                proportion: 1
            }
        ];

        return true;
    }


    function nextCreationStep() {

        if (!readCharacterForm()) return;

        const creation = state.creation;

        if (creation.step === creationSteps.length - 1) {
            establishDynasty();
            return;
        }

        creation.step++;

        renderCreation();
    }


    function previousCreationStep() {

        if (!state.creation || state.creation.step === 0) {
            return;
        }

        readCharacterForm(false);

        state.creation.step--;

        renderCreation();
    }


    function randomizeCharacter() {

        readCharacterForm(false);

        const creation = state.creation;

        const role = creation.step === 3
            ? "founder"
            : "spouse";

        const old = creation[role];

        creation[role] = generateCharacter(
            creation.speciesId,
            old.sex,
            old.cultureId
        );

        renderCreation();
    }


    function establishDynasty() {

        const creation = state.creation;

        if (state.saves[creation.slot]) {
            notify("This save slot is already occupied.");
            return;
        }

        const branch = byId(
            "branches",
            creation.branchId
        );

        const founder = clone(creation.founder);
        const spouse = clone(creation.spouse);

        founder.title =
            branch.founderTitles[founder.sex];

        spouse.title =
            branch.spouseTitles[spouse.sex];

        founder.relationships.spouses.push(spouse.id);

        spouse.relationships.spouses.push(founder.id);

        const marriageId = uid();

        const game = {

            schemaVersion: DATA.schemaVersion,
            version: DATA.version,

            id: uid(),

            houseName: founder.houseName,

            speciesId: creation.speciesId,
            branchId: creation.branchId,
            difficultyId: creation.difficultyId,

            createdAt: now(),
            updatedAt: now(),

            year: DATA.config.startingYear,

            founderId: founder.id,
            spouseId: spouse.id,

            dynasty: {

                prestige: branch.prestige,
                wealth: branch.wealth,
                legitimacy: branch.legitimacy,

                establishedYear:
                    DATA.config.startingYear -
                    branch.establishedYears,

                successionLaw: null,

                holdings: [],
                claims: [],
                cadetBranches: []
            },

            characters: {
                [founder.id]: founder,
                [spouse.id]: spouse
            },

            unions: [
                {
                    id: marriageId,

                    type: "marriage",
                    status: "active",

                    partnerIds: [
                        founder.id,
                        spouse.id
                    ],

                    childIds: [],

                    startYear: DATA.config.startingYear,
                    endYear: null
                }
            ],

            history: [
                {
                    id: uid(),
                    type: "dynasty_initialized",
                    year: DATA.config.startingYear,
                    characterIds: [
                        founder.id,
                        spouse.id
                    ],
                    description:
                        `The chronicle of House ${founder.houseName} begins.`
                }
            ],

            camera: null
        };

        const nextSaves = state.saves.slice();

        nextSaves[creation.slot] = game;

        if (!persistSaves(nextSaves)) return;

        const slot = creation.slot;

        state.creation = null;

        enterGame(slot);
    }


    /* ==================================================
       FAMILY TREE RENDERING
    ================================================== */

    function enterGame(slot) {

        if (!state.saves[slot]) return;

        state.activeSlot = slot;

        state.game = clone(state.saves[slot]);

        showScreen("game");

        renderTree();

        const camera = state.game.camera;

        if (
            camera &&
            Number.isFinite(camera.x) &&
            Number.isFinite(camera.y) &&
            Number.isFinite(camera.zoom)
        ) {

            state.camera = {
                x: camera.x,
                y: camera.y,
                zoom: clamp(
                    camera.zoom,
                    DATA.config.tree.minZoom,
                    DATA.config.tree.maxZoom
                )
            };

            updateCamera();

        } else {

            centerTree();
        }

        saveCurrentGame();
    }


    function portraitSVG() {

        return `
            <svg
                viewBox="0 0 80 90"
                fill="currentColor"
                aria-hidden="true"
            >
                <ellipse cx="40" cy="29" rx="15" ry="19"/>
                <path d="
                    M 8 90
                    L 8 77
                    Q 8 59 28 54
                    L 32 46
                    L 48 46
                    L 52 54
                    Q 72 59 72 77
                    L 72 90 Z
                "/>
            </svg>
        `;
    }


    function characterCard(character, x, y) {

        return `
            <button
                class="character-card"
                style="left:${x}px;top:${y}px"
                data-character="${esc(character.id)}"
                aria-label="${esc(character.firstName)}"
            >

                <div class="character-portrait">
                    ${portraitSVG()}
                </div>

                <div class="character-title">
                    ${esc(character.title || "Untitled")}
                </div>

                <div class="character-name">
                    ${esc(character.firstName)}
                </div>

                <div class="character-house">
                    House ${esc(character.houseName)}
                </div>

                <div class="character-age">
                    Age ${esc(character.age)}
                </div>

            </button>
        `;
    }


    function renderTree() {

        const game = state.game;

        if (!game) return;

        const founder = game.characters[game.founderId];

        const spouse = game.characters[game.spouseId];

        const width = DATA.config.tree.cardWidth;

        const gap = DATA.config.tree.spouseGap;

        const leftX = -width - gap / 2;
        const rightX = gap / 2;

        const y = -DATA.config.tree.cardHeight / 2;

        $("#tree-characters").innerHTML =
            characterCard(founder, leftX, y) +
            characterCard(spouse, rightX, y);

        $("#tree-connections").innerHTML = `

            <line
                class="tree-connection"
                x1="${-gap / 2}"
                y1="0"
                x2="-12"
                y2="0"
            />

            <line
                class="tree-connection"
                x1="12"
                y1="0"
                x2="${gap / 2}"
                y2="0"
            />

            <text
                class="marriage-symbol"
                x="0"
                y="5"
            >◇</text>

        `;
    }


    /* ==================================================
       CHARACTER INSPECTION
    ================================================== */

    function inspectCharacter(id) {

        if (
            !state.game ||
            !Object.hasOwn(state.game.characters, id)
        ) {
            return;
        }

        const character = state.game.characters[id];

        const details = {

            "Title": character.title || "Untitled",

            "Birth house": character.houseName,

            "Age": `${character.age} years`,

            "Born": `Year ${character.birthYear}`,

            "Species": byId(
                "species",
                character.speciesId
            )?.name || "Unknown",

            "Lineage": byId(
                "lineages",
                character.lineageId
            )?.name || "Unknown",

            "Culture": byId(
                "cultures",
                character.cultureId
            )?.name || "Unknown",

            "Status": character.alive
                ? "Living"
                : "Deceased"
        };

        const html = `
            <div class="detail-list">

                ${Object.entries(details).map(
                    ([label, value]) => `
                        <div class="meta-row">
                            <span>${esc(label)}</span>
                            <span>${esc(value)}</span>
                        </div>
                    `
                ).join("")}

            </div>
        `;

        openModal(
            `${character.firstName} ${character.houseName}`,
            html,
            [
                {
                    label: "Close",
                    action: closeModal
                }
            ]
        );
    }


    /* ==================================================
       CAMERA
    ================================================== */

    function updateCamera() {

        if (cameraFrame !== null) return;

        cameraFrame = requestAnimationFrame(() => {

            const { x, y, zoom } = state.camera;

            $("#tree-world").style.transform =
                `translate3d(${x}px, ${y}px, 0) scale(${zoom})`;

            $("#zoom-label").textContent =
                `${Math.round(zoom * 100)}%`;

            cameraFrame = null;
        });
    }


    function centerTree() {

        const viewport = $("#tree-viewport");

        const totalWidth =
            DATA.config.tree.cardWidth * 2 +
            DATA.config.tree.spouseGap;

        state.camera = {

            x: viewport.clientWidth / 2,

            y: viewport.clientHeight * 0.43,

            zoom: clamp(
                Math.min(
                    1,
                    (viewport.clientWidth - 40) / totalWidth
                ),
                DATA.config.tree.minZoom,
                DATA.config.tree.maxZoom
            )
        };

        updateCamera();
    }


    function zoomAt(factor, anchorX, anchorY) {

        const camera = state.camera;

        const oldZoom = camera.zoom;

        const newZoom = clamp(
            oldZoom * factor,
            DATA.config.tree.minZoom,
            DATA.config.tree.maxZoom
        );

        const worldX =
            (anchorX - camera.x) / oldZoom;

        const worldY =
            (anchorY - camera.y) / oldZoom;

        camera.zoom = newZoom;

        camera.x = anchorX - worldX * newZoom;

        camera.y = anchorY - worldY * newZoom;

        updateCamera();
    }


    function zoomFromCenter(factor) {

        const viewport = $("#tree-viewport");

        zoomAt(
            factor,
            viewport.clientWidth / 2,
            viewport.clientHeight / 2
        );
    }


    /* ==================================================
       POINTER & TOUCH NAVIGATION
    ================================================== */

    function initializeTreeControls() {

        const viewport = $("#tree-viewport");

        const pointers = new Map();

        let gesture = null;
        let pressedCharacter = null;
        let moved = false;

        const point = event => {

            const rect = viewport.getBoundingClientRect();

            return {
                x: event.clientX - rect.left,
                y: event.clientY - rect.top
            };
        };

        const distance = (a, b) =>
            Math.hypot(a.x - b.x, a.y - b.y);

        const midpoint = (a, b) => ({
            x: (a.x + b.x) / 2,
            y: (a.y + b.y) / 2
        });


        function resetGesture() {

            const active = [...pointers.values()];

            if (active.length >= 2) {

                const [a, b] = active;

                gesture = {

                    type: "pinch",

                    distance: Math.max(
                        1,
                        distance(a, b)
                    ),

                    midpoint: midpoint(a, b),

                    camera: { ...state.camera }
                };

                moved = true;

            } else if (active.length === 1) {

                gesture = {
                    type: "pan",
                    start: { ...active[0] },
                    camera: { ...state.camera }
                };

            } else {

                gesture = null;
            }
        }


        viewport.addEventListener(
            "pointerdown",
            event => {

                if (
                    event.pointerType === "mouse" &&
                    event.button !== 0 &&
                    event.button !== 1
                ) {
                    return;
                }

                event.preventDefault();

                if (pointers.size === 0) {

                    moved = false;

                    pressedCharacter = event.button === 0
                        ? event.target.closest(
                            "[data-character]"
                        )?.dataset.character
                        : null;
                }

                pointers.set(
                    event.pointerId,
                    point(event)
                );

                viewport.setPointerCapture(event.pointerId);

                resetGesture();
            }
        );


        viewport.addEventListener(
            "pointermove",
            event => {

                if (!pointers.has(event.pointerId)) {
                    return;
                }

                pointers.set(
                    event.pointerId,
                    point(event)
                );

                if (!gesture) return;

                const active = [...pointers.values()];

                if (
                    gesture.type === "pinch" &&
                    active.length >= 2
                ) {

                    const [a, b] = active;

                    const center = midpoint(a, b);

                    const factor =
                        distance(a, b) / gesture.distance;

                    const old = gesture.camera;

                    const zoom = clamp(
                        old.zoom * factor,
                        DATA.config.tree.minZoom,
                        DATA.config.tree.maxZoom
                    );

                    const worldX =
                        (gesture.midpoint.x - old.x) /
                        old.zoom;

                    const worldY =
                        (gesture.midpoint.y - old.y) /
                        old.zoom;

                    state.camera = {
                        zoom,
                        x: center.x - worldX * zoom,
                        y: center.y - worldY * zoom
                    };

                    moved = true;

                } else if (
                    gesture.type === "pan" &&
                    active.length === 1
                ) {

                    const current = active[0];

                    const dx = current.x - gesture.start.x;
                    const dy = current.y - gesture.start.y;

                    if (Math.hypot(dx, dy) > 4) {
                        moved = true;
                    }

                    if (moved) {

                        state.camera.x =
                            gesture.camera.x + dx;

                        state.camera.y =
                            gesture.camera.y + dy;
                    }
                }

                if (moved) {
                    viewport.classList.add("dragging");
                    updateCamera();
                }
            }
        );


        function finishPointer(event, cancelled = false) {

            if (!pointers.has(event.pointerId)) {
                return;
            }

            pointers.delete(event.pointerId);

            if (pointers.size === 0) {

                viewport.classList.remove("dragging");

                if (
                    !cancelled &&
                    !moved &&
                    pressedCharacter
                ) {
                    inspectCharacter(pressedCharacter);
                }

                pressedCharacter = null;
            }

            resetGesture();
        }


        viewport.addEventListener(
            "pointerup",
            event => finishPointer(event)
        );

        viewport.addEventListener(
            "pointercancel",
            event => finishPointer(event, true)
        );

        viewport.addEventListener(
            "lostpointercapture",
            event => finishPointer(event, true)
        );


        viewport.addEventListener(
            "wheel",
            event => {

                event.preventDefault();

                const cursor = point(event);

                const unit = event.deltaMode === 1
                    ? 16
                    : event.deltaMode === 2
                        ? viewport.clientHeight
                        : 1;

                const delta = clamp(
                    event.deltaY * unit,
                    -300,
                    300
                );

                zoomAt(
                    Math.exp(-delta * 0.0018),
                    cursor.x,
                    cursor.y
                );
            },
            { passive: false }
        );


        viewport.addEventListener(
            "click",
            event => {

                // Keyboard-generated button activation.
                // Pointer interaction is handled above.

                if (event.detail !== 0) return;

                const card = event.target.closest(
                    "[data-character]"
                );

                if (card) {
                    inspectCharacter(card.dataset.character);
                }
            }
        );


        viewport.addEventListener(
            "contextmenu",
            event => event.preventDefault()
        );
    }


    /* ==================================================
       MODALS & NOTIFICATIONS
    ================================================== */

    function openModal(title, content, actions = []) {

        $("#modal-title").textContent = title;

        $("#modal-content").innerHTML = content;

        const container = $("#modal-actions");

        container.replaceChildren();

        for (const action of actions) {

            const button = document.createElement("button");

            button.className =
                `button ${action.className || ""}`;

            button.textContent = action.label;

            button.addEventListener(
                "click",
                action.action
            );

            container.appendChild(button);
        }

        if (!$("#modal").open) {
            $("#modal").showModal();
        }
    }


    function closeModal() {

        if ($("#modal").open) {
            $("#modal").close();
        }
    }


    function notify(message) {

        const toast = $("#toast");

        toast.textContent = message;

        toast.classList.add("visible");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("visible");
        }, 3500);
    }


    function openGameMenu() {

        openModal(
            "The Chronicle",
            `<p>House ${esc(state.game.houseName)}
            · Year ${esc(state.game.year)}</p>`,
            [
                {
                    label: "Resume",
                    className: "primary",
                    action: closeModal
                },
                {
                    label: "Save Chronicle",
                    action: () => {

                        if (saveCurrentGame()) {
                            closeModal();
                            notify("Chronicle saved.");
                        }
                    }
                },
                {
                    label: "Export Backup",
                    action: exportSaves
                },
                {
                    label: "Save & Return to Menu",
                    action: () => {

                        if (!saveCurrentGame()) return;

                        state.game = null;
                        state.activeSlot = null;

                        closeModal();
                        showScreen("home");
                    }
                }
            ]
        );
    }


    /* ==================================================
       GLOBAL EVENT ROUTING
    ================================================== */

    document.addEventListener("click", event => {

        const button = event.target.closest(
            "[data-action]"
        );

        if (!button || button.disabled) return;

        const action = button.dataset.action;

        const slot = Number(button.dataset.slot);

        switch (action) {

            case "home":
                showScreen("home");
                break;

            case "play":
                showScreen("saves");
                break;

            case "database":
                showScreen("database");
                break;

            case "import":
                $("#import-file").click();
                break;

            case "export":
                exportSaves();
                break;

            case "new-game":
                startCreation(slot);
                break;

            case "continue-game":
                enterGame(slot);
                break;

            case "delete-save":
                deleteSave(slot);
                break;

            case "database-category":

                state.databaseCategory =
                    button.dataset.category;

                $("#database-search").value = "";

                renderDatabaseCategories();
                renderDatabase();

                break;

            case "creation-choice": {

                const field = button.dataset.field;
                const value = button.dataset.value;

                if (
                    ![
                        "difficultyId",
                        "speciesId",
                        "branchId"
                    ].includes(field)
                ) {
                    return;
                }

                if (
                    field === "speciesId" &&
                    state.creation.speciesId !== value
                ) {
                    state.creation.founder = null;
                    state.creation.spouse = null;
                }

                state.creation[field] = value;

                renderCreation();

                break;
            }

            case "cancel-creation":

                openModal(
                    "Abandon Creation",
                    "<p>Discard this unfinished dynasty?</p>",
                    [
                        {
                            label: "Discard",
                            className: "danger",
                            action: () => {

                                state.creation = null;

                                closeModal();
                                showScreen("saves");
                            }
                        },
                        {
                            label: "Keep Editing",
                            action: closeModal
                        }
                    ]
                );

                break;

            case "randomize-character":
                randomizeCharacter();
                break;

            case "game-menu":
                openGameMenu();
                break;

            case "zoom-in":
                zoomFromCenter(1.2);
                break;

            case "zoom-out":
                zoomFromCenter(1 / 1.2);
                break;

            case "center-tree":
                centerTree();
                break;
        }
    });


    /* LIVE FORM PREVIEW */

    document.addEventListener("input", event => {

        if (!event.target.closest("#character-form")) {
            return;
        }

        const preview = $("#preview-name");

        if (!preview) return;

        preview.textContent =
            `${$("#character-first-name").value} ` +
            $("#character-house").value;
    });


    document.addEventListener("change", event => {

        if (event.target.id !== "character-sex") {
            return;
        }

        readCharacterForm(false);

        renderCreation();
    });


    document.addEventListener("submit", event => {

        if (event.target.id === "character-form") {

            event.preventDefault();

            nextCreationStep();
        }
    });


    /* KEYBOARD NAVIGATION */

    document.addEventListener("keydown", event => {

        if (
            state.screen !== "game" ||
            $("#modal").open ||
            event.target.matches("input, select, textarea")
        ) {
            return;
        }

        switch (event.key) {

            case "Escape":
                openGameMenu();
                break;

            case "+":
            case "=":
                zoomFromCenter(1.2);
                break;

            case "-":
                zoomFromCenter(1 / 1.2);
                break;

            case "0":
                centerTree();
                break;

            case "ArrowLeft":
                state.camera.x += 35;
                break;

            case "ArrowRight":
                state.camera.x -= 35;
                break;

            case "ArrowUp":
                state.camera.y += 35;
                break;

            case "ArrowDown":
                state.camera.y -= 35;
                break;

            default:
                return;
        }

        event.preventDefault();

        updateCamera();
    });


    /* ==================================================
       INITIALIZATION
    ================================================== */

    function initialize() {

        loadSaves();

        initializeTreeControls();

        $("#database-search").addEventListener(
            "input",
            renderDatabase
        );

        $("#creation-next").addEventListener(
            "click",
            nextCreationStep
        );

        $("#creation-back").addEventListener(
            "click",
            previousCreationStep
        );

        $("#modal-close").addEventListener(
            "click",
            closeModal
        );

        $("#import-file").addEventListener(
            "change",
            event => importSaves(event.target.files[0])
        );

        $("#modal").addEventListener(
            "click",
            event => {

                if (event.target !== $("#modal")) {
                    return;
                }

                const rect = $("#modal").getBoundingClientRect();

                const outside =
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom;

                if (outside) closeModal();
            }
        );

        document.addEventListener(
            "visibilitychange",
            () => {

                if (
                    document.visibilityState === "hidden" &&
                    state.game
                ) {
                    saveCurrentGame();
                }
            }
        );

        window.addEventListener("pagehide", () => {

            if (state.game) {
                saveCurrentGame();
            }
        });

        setInterval(() => {

            if (
                state.screen === "game" &&
                state.game
            ) {
                saveCurrentGame();
            }

        }, 30000);

        showScreen("home");
    }

    initialize();

})();
