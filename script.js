
// DAILY TIMETABLE

const TIMETABLE = [
    "Python – 2 hours",
    "DSA – 2 hours",
    "SQL – 1 hour",
    "Backend Development – 2.5 hours"
];

const list = s => s.split("|");

const WEEKS = [
{
    name: "Week 1: Foundations",
    from: 1,
    to: 7,
    groups: {
        "Tools": [
            { name: "Git & GitHub", days: [1] },
            { name: "Linux", days: [2] }
        ],
        "Web Fundamentals": [
            { name: "HTTP, REST APIs, JSON & Postman", days: [3, 4] }
        ],
        "Database": [
            { name: "PostgreSQL & Database Design", days: [5, 6] }
        ],
        "Revision": [
            { name: "Foundations Revision", days: [7] }
        ]
    }
},

{
    name: "Week 2: Backend Development",
    from: 8,
    to: 14,
    groups: {
        "Backend Framework": [
            { name: "FastAPI", days: [8, 9, 10] }
        ],
        "Data Validation": [
            { name: "Pydantic", days: [11] }
        ],
        "Database Integration": [
            { name: "SQLAlchemy ORM", days: [12, 13] },
            { name: "FastAPI + PostgreSQL Integration", days: [14] }
        ]
    }
},

{
    name: "Week 3: Main Project",
    note: "Project: Job Application Management API",
    from: 15,
    to: 21,
    groups: {
        "Project": [
            { name: "Project Setup & Architecture", days: [15] },
            { name: "Database Integration", days: [16] },
            { name: "CRUD API Development", days: [17] },
            { name: "Filtering & Pagination", days: [20] },
            { name: "API Documentation & Postman", days: [21] }
        ],
        "Authentication": [
            { name: "Authentication & JWT", days: [18] },
            { name: "Authorization & Security", days: [19] }
        ]
    }
},

{
    name: "Week 4: Testing, Deployment & Career",
    from: 22,
    to: 30,
    groups: {
        "Testing": [
            { name: "Pytest & FastAPI Testing", days: [22, 23] }
        ],
        "Deployment": [
            { name: "Docker", days: [24, 25] },
            { name: "Cloud Deployment", days: [26, 27] }
        ],
        "Project": [
            { name: "Project Documentation & GitHub", days: [28] }
        ],
        "Career": [
            { name: "Resume & Interview Preparation", days: [29] },
            { name: "Internship Applications", days: [30] }
        ]
    }
}
];

// BUILD TOPICS

const TOPICS = [];

WEEKS.forEach((w, wi) => {

    Object.entries(w.groups).forEach(([g, items]) => {

        items.forEach((item, i) => {

            item.days.forEach(day => {

                TOPICS.push({
                    id: `${wi + 1}|${g}|${item.name}|${day}`,
                    name: item.name,
                    group: g,
                    week: wi,
                    day
                });

            });

        });

    });

});

// STORAGE

const KEY = "pyBackendRoadmap.v1";

let state = {
    done: {},
    day: 1,
    closed: {}
};

let filter = "all";
let canSave = true;

try {
    const saved = JSON.parse(localStorage.getItem(KEY));

    if (saved && saved.done) {
        state = { ...state, ...saved };
    }

} catch (e) {}

// HELPERS

const $ = id => document.getElementById(id);

function save() {

    if (!canSave) return;

    try {
        localStorage.setItem(KEY, JSON.stringify(state));

    } catch (e) {

        canSave = false;
        $("warn").hidden = false;

    }
}

const el = (tag, cls, text) => {

    const e = document.createElement(tag);

    if (cls) e.className = cls;

    if (text !== undefined) {
        e.textContent = text;
    }

    return e;
};

const pc = (d, t) =>
    t && d === t ? 100 : Math.floor(d / t * 100) || 0;

const count = a =>
    a.filter(t => state.done[t.id]).length;

// CHECKBOX CREATION

function check(id, text, tag) {

    const l = el("label", "t");
    const c = el("input");

    c.type = "checkbox";
    c.dataset.id = id;

    l.append(c, el("span", "", text));

    if (tag) {
        l.append(el("em", "", tag));
    }

    return l;
}

// BUILD WEEK SECTIONS

WEEKS.forEach((w, wi) => {

    const card = el("div", "card");

    card.id = "wc" + wi;

    card.innerHTML = '<b></b><div class="bar"><i></i></div><p></p>';

    card.querySelector("b").textContent = w.name;

    $("weekCards").append(card);

    const sec = el("section", "card");

    sec.id = "week" + wi;

    const head = el("button", "wh");

    head.innerHTML = '<span><h2></h2><small></small></span><span class="tog"></span>';

    head.querySelector("h2").textContent = w.name;

    head.onclick = () => {

        state.closed[wi] = !state.closed[wi];

        save();
        render();

    };

    const win = el(
        "div",
        "win",
        `${w.name.split(":")[0]} complete. Every topic is ticked. Well done!`
    );

    const grid = el("div", "grid");

    Object.keys(w.groups).forEach(g => {

        const box = el("div", "group");

        box.append(el("h3", "", g));

        TOPICS
            .filter(t => t.week === wi && t.group === g)
            .forEach(t => box.append(check(t.id, t.name, "Day " + t.day)));

        grid.append(box);

    });

    sec.append(head, win, grid);

    $("roadmap").append(sec);

});

// BUILD 30 DAY BUTTONS

for (let d = 1; d <= 30; d++) {

    const b = el("button", "day");

    b.dataset.day = d;

    b.onclick = () => {

        state.day = d;

        save();
        renderDay();

    };

    $("days").append(b);

}

// DAILY PROGRESS

const dayIds = d =>
    TIMETABLE.map((_, i) => `time|${d}|${i}`);

const dayDone = d =>
    dayIds(d).filter(id => state.done[id]).length;

// RENDER DAILY PLANNER

function renderDay() {

    const d = state.day;

    $("timetable").replaceChildren(
        ...TIMETABLE.map((x, i) =>
            check(`time|${d}|${i}`, x)
        )
    );

    $("dayTopics").replaceChildren(
        ...TOPICS
            .filter(t => t.day === d)
            .map(t => check(t.id, t.name, t.group))
    );

    render();

}

// MAIN RENDER FUNCTION

function render() {

    // Update checkboxes

    document.querySelectorAll("input[data-id]").forEach(c => {

        c.checked = !!state.done[c.dataset.id];

        c.parentElement.classList.toggle("done", c.checked);

    });

    // Overall progress

    const n = count(TOPICS);
    const total = TOPICS.length;
    const p = pc(n, total);

    $("pct").textContent = p + "%";

    $("total").textContent = total;
    $("done").textContent = n;
    $("left").textContent = total - n;

    $("obar").firstElementChild.style.width = p + "%";

    $("obar").setAttribute("aria-valuenow", p);

    // SEARCH AND FILTER

    const q = $("search").value.trim().toLowerCase();

    let shown = 0;

    WEEKS.forEach((w, wi) => {

        const ts = TOPICS.filter(t => t.week === wi);

        const d = count(ts);

        const wp = pc(d, ts.length);

        const text = `${d} completed, ${ts.length - d} remaining (${wp}%)`;

        const card = $("wc" + wi);

        const sec = $("week" + wi);

        card.querySelector("i").style.width = wp + "%";

        card.querySelector("p").textContent = text;

        sec.querySelector("small").textContent =
            `Days ${w.from}–${w.to}. ${w.note ? w.note + ". " : ""}${text}`;

        let visible = 0;

        sec.querySelectorAll(".group").forEach(g => {

            let inGroup = 0;

            g.querySelectorAll("label").forEach(l => {

                const c = l.querySelector("input");

                const match =
                    (filter === "all" ||
                    (filter === "done") === c.checked) &&
                    c.dataset.id.slice(2)
                        .replace("|", " ")
                        .toLowerCase()
                        .includes(q);

                l.hidden = !match;

                if (match) inGroup++;

            });

            g.hidden = !inGroup;

            visible += inGroup;

        });

        shown += visible;

        const open = q ? true : !state.closed[wi];

        sec.hidden = !visible;

        sec.querySelector(".grid").hidden = !open;

        sec.querySelector(".wh").setAttribute("aria-expanded", open);

        sec.querySelector(".tog").textContent =
            open ? "Collapse" : "Expand";

        sec.querySelector(".win").hidden = d !== ts.length;

    });

    $("none").hidden = shown > 0;

    // DAILY BUTTONS

    document.querySelectorAll(".day").forEach(b => {

        const d = +b.dataset.day;

        const dp = pc(dayDone(d), dayIds(d).length);

        b.innerHTML = `${d}<small>${dp}%</small>`;

        b.style.setProperty("--p", dp + "%");

        b.classList.toggle("on", d === state.day);

        b.setAttribute(
            "aria-label",
            `Day ${d}, ${dp}% complete`
        );

    });

    // CURRENT DAY PROGRESS

    const d = state.day;

    const dn = dayDone(d);

    const dt = dayIds(d).length;

    const dp = pc(dn, dt);

    $("dayTitle").textContent =
        `Day ${d}: ${dp}% complete`;

    $("dayBar").style.width = dp + "%";

    got$("dayText").textContent =
    `${dn} of 4 subjects completed (25% each).`;

}

document.addEventListener("change", e => {

    const id = e.target.dataset.id;

    if (!id) return;

    const checked = e.target.checked;

    if (checked) {
        state.done[id] = true;
    } else {
        delete state.done[id];
    }

    // Backend checkbox controls all topics assigned to that day
    if (id.startsWith("time|") && id.endsWith("|3")) {

        const day = Number(id.split("|")[1]);

        TOPICS
            .filter(t => t.day === day)
            .forEach(t => {
                if (checked) {
                    state.done[t.id] = true;
                } else {
                    delete state.done[t.id];
                }
            });
    }

    // Update backend checkbox when all daily topics are completed
    if (!id.startsWith("time|")) {

        const topic = TOPICS.find(t => t.id === id);

        if (topic) {

            const dailyTopics = TOPICS.filter(
                t => t.day === topic.day
            );

            const backendId = `time|${topic.day}|3`;

            if (dailyTopics.every(t => state.done[t.id])) {
                state.done[backendId] = true;
            } else {
                delete state.done[backendId];
            }
        }
    }

    save();
    render();

});

// SEARCH

$("search").oninput = render;

// FILTER BUTTONS

document.querySelectorAll("[data-f]").forEach(b => {

    b.onclick = () => {

        filter = b.dataset.f;

        document.querySelectorAll("[data-f]").forEach(x => {

            x.setAttribute("aria-pressed", x === b);

        });

        render();

    };

});

// RESET PROGRESS

$("reset").onclick = () =>
    $("confirm").showModal();

$("cancel").onclick = () =>
    $("confirm").close();

$("yes").onclick = () => {

    state.done = {};

    state.day = 1;

    save();

    $("confirm").close();

    renderDay();

};

// SYNC TWO OPEN TABS

window.addEventListener("storage", e => {

    if (e.key !== KEY) return;

    try {

        state = {
            ...state,
            ...JSON.parse(e.newValue)
        };

        renderDay();

    } catch (x) {}

});

// STORAGE AVAILABILITY CHECK

try {

    localStorage.setItem(KEY + ".test", "1");

    localStorage.removeItem(KEY + ".test");

} catch (e) {

    canSave = false;

    $("warn").hidden = false;

}

// INITIALISE

renderDay();

// PASSWORD PROTECTION

document.body.classList.add("locked");

const CORRECT_PASSWORD = "103350";

const loginForm = $("loginForm");

const passwordInput = $("passwordInput");

const loginError = $("loginError");

const loginScreen = $("loginScreen");

// Keep access for the current browser tab session

if (sessionStorage.getItem("roadmapUnlocked") === "true") {

    document.body.classList.remove("locked");

    loginScreen.style.display = "none";

}

// LOGIN FORM

loginForm.addEventListener("submit", function(e) {

    e.preventDefault();

    if (passwordInput.value === CORRECT_PASSWORD) {

        sessionStorage.setItem("roadmapUnlocked", "true");

        document.body.classList.remove("locked");

        loginScreen.style.display = "none";

        passwordInput.value = "";

    } else {

        loginError.textContent =
            "Incorrect password. Please try again.";

        passwordInput.value = "";

        passwordInput.focus();

    }

});
