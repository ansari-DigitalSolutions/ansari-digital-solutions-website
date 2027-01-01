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
