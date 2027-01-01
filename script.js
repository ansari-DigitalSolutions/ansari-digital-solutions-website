const menuToggle = document.querySelector(".menu-toggle");
const navWrap = document.querySelector(".nav-wrap");
const navLinks = document.querySelectorAll(".nav-links a");

if (menuToggle && navWrap) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navWrap.classList.toggle("open");
        document.body.classList.toggle("menu-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navWrap.classList.remove("open");
            document.body.classList.remove("menu-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");
        });
    });
}

const header = document.querySelector(".site-header");

window.addEventListener("scroll", () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
}, { passive: true });

/* GA4 conversion tracking */
function trackLead(method) {
    if (typeof gtag === "function") {
        gtag("event", "generate_lead", {
            method,
            transport_type: "beacon"
        });
    }
}

document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
    link.addEventListener("click", () => trackLead("email"));
});

document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
    link.addEventListener("click", () => trackLead("phone"));
});

document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
    link.addEventListener("click", () => trackLead("whatsapp"));
});

/* ADS Insights: update the right-hand reader when a cassette item is selected. */
const insightTabs = document.querySelectorAll(".insight-tab");
if (insightTabs.length) {
    const fields = {
        title: document.getElementById("detail-title"),
        category: document.getElementById("detail-category"),
        date: document.getElementById("detail-date"),
        summary: document.getElementById("detail-summary"),
        body: document.getElementById("detail-body"),
        action: document.getElementById("detail-action"),
        link: document.getElementById("detail-link")
    };
    insightTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            insightTabs.forEach((item) => {
                const active = item === tab;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-pressed", String(active));
            });
            fields.title.textContent = tab.dataset.title;
            fields.category.textContent = tab.dataset.category;
            fields.date.textContent = tab.dataset.date;
            fields.summary.textContent = tab.dataset.summary;
            fields.body.textContent = tab.dataset.detail;
            fields.action.textContent = tab.dataset.action;
            fields.link.href = tab.dataset.link;
            fields.link.innerHTML = tab.dataset.linklabel + ' <span>↗</span>';
        });
    });
}


/* ADS site-wide heading search */
(() => {
    if (document.getElementById("ads-search-launcher")) return;

    const launcher = document.createElement("button");
    launcher.id = "ads-search-launcher";
    launcher.type = "button";
    launcher.className = "ads-search-launcher";
    launcher.setAttribute("aria-label", "Search this website");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "ads-search-panel");
    launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>';

    const panel = document.createElement("section");
    panel.id = "ads-search-panel";
    panel.className = "ads-search-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Search ADS website");
    panel.innerHTML = `
      <div class="ads-search-heading">
        <div><strong>Search ADS</strong><small>Find services, topics and page headings</small></div>
        <button type="button" class="ads-search-close" aria-label="Close search">&times;</button>
      </div>
      <label class="ads-search-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>
        <input type="search" id="ads-search-input" placeholder="What are you looking for?" autocomplete="off">
      </label>
      <p class="ads-search-hint" id="ads-search-hint">Search across all page headings and subheadings.</p>
      <div class="ads-search-results" id="ads-search-results" role="listbox" aria-label="Search results"></div>
    `;
    document.body.append(launcher, panel);

    const input = panel.querySelector("#ads-search-input");
    const results = panel.querySelector("#ads-search-results");
    const hint = panel.querySelector("#ads-search-hint");
    const close = () => {
        panel.hidden = true;
        launcher.setAttribute("aria-expanded", "false");
    };
    const open = () => {
        panel.hidden = false;
        launcher.setAttribute("aria-expanded", "true");
        window.setTimeout(() => input.focus(), 30);
    };
    launcher.addEventListener("click", () => panel.hidden ? open() : close());
    panel.querySelector(".ads-search-close").addEventListener("click", close);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !panel.hidden) { close(); launcher.focus(); }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            panel.hidden ? open() : close();
        }
    });

    let searchEntries = null;
    let loading = false;
    const normalise = value => value.toLocaleLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^\\p{L}\\p{N}]+/gu, " ").trim();
    const render = matches => {
        results.replaceChildren();
        if (!matches.length) {
            const empty = document.createElement("p");
            empty.className = "ads-search-empty";
            empty.textContent = "No matching headings found. Try another keyword.";
            results.append(empty);
            return;
        }
        matches.slice(0, 12).forEach(item => {
            const link = document.createElement("a");
            link.className = "ads-search-result";
            link.setAttribute("role", "option");
            link.href = item.path + "#ads-search=" + encodeURIComponent(item.title);
            const title = document.createElement("strong");
            title.textContent = item.title;
            const meta = document.createElement("small");
            meta.textContent = item.page + " · Heading " + item.level;
            link.append(title, meta);
            results.append(link);
        });
    };
    const runSearch = query => {
        const terms = normalise(query).split(" ").filter(Boolean);
        if (!terms.length) {
            results.replaceChildren();
            hint.textContent = "Search across all page headings and subheadings.";
            return;
        }
        if (!searchEntries) {
            hint.textContent = "Loading website search…";
            if (!loading) {
                loading = true;
                fetch("/search-index.json", { credentials: "same-origin" })
                    .then(response => { if (!response.ok) throw new Error("Search index unavailable"); return response.json(); })
                    .then(data => { searchEntries = data; loading = false; runSearch(input.value); })
                    .catch(() => { loading = false; hint.textContent = "Search is temporarily unavailable. Please try again."; });
            }
            return;
        }
        const matches = searchEntries.map(item => {
            const text = normalise(item.title);
            const score = terms.reduce((total, term) => total + (text.includes(term) ? (text === term ? 5 : text.startsWith(term) ? 3 : 1) : -100), 0);
            return { ...item, score };
        }).filter(item => item.score >= 0).sort((a,b) => b.score-a.score || a.title.localeCompare(b.title));
        hint.textContent = matches.length + " matching heading" + (matches.length === 1 ? "" : "s") + " found";
        render(matches);
    };
    input.addEventListener("input", () => runSearch(input.value));

    // Search result deep links scroll to the matching heading on the destination page.
    if (location.hash.startsWith("#ads-search=")) {
        const target = decodeURIComponent(location.hash.slice("#ads-search=".length));
        const wanted = normalise(target);
        const heading = Array.from(document.querySelectorAll("h1,h2,h3")).find(node => normalise(node.textContent) === wanted);
        if (heading) {
            heading.scrollIntoView({ behavior: "smooth", block: "center" });
            heading.classList.add("ads-search-highlight");
            window.setTimeout(() => heading.classList.remove("ads-search-highlight"), 2600);
        }
        history.replaceState(null, "", location.pathname + location.search);
    }
})();
