import {
    initActiveNav,
    initBackToTop,
    initScrollReveal,
    initScrollState,
    initSmoothAnchors,
} from "./animations.js";
import { loadComponents } from "./components.js";

await loadComponents();

initScrollReveal();
initSmoothAnchors();
initScrollState(document.querySelector("header"));
initActiveNav(document.getElementById("primaryNav"));
initBackToTop(document.getElementById("backToTop"));

const sidebarToggle = document.getElementById("toggleSidebar");
const sidebar = document.getElementById("sidebar");

if (sidebarToggle && sidebar) {
    const openClasses = ["w-[264px]", "min-w-[264px]", "opacity-100"];
    const collapsedClasses = ["w-0", "min-w-0", "opacity-0"];

    sidebarToggle.addEventListener("click", () => {
        const isExpanded = sidebarToggle.getAttribute("aria-expanded") === "true";
        sidebar.classList.remove(...(isExpanded ? openClasses : collapsedClasses));
        sidebar.classList.add(...(isExpanded ? collapsedClasses : openClasses));
        sidebarToggle.setAttribute("aria-expanded", String(!isExpanded));
    });
}

const searchToggle = document.getElementById("searchToggle");
const searchBox = document.getElementById("searchBox");
const searchWrapper = document.getElementById("searchWrapper");

if (searchToggle && searchBox && searchWrapper) {
    searchToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        searchBox.classList.toggle("max-lg:hidden");
        searchBox.classList.toggle("absolute");
        searchBox.classList.toggle("right-0");
        searchBox.classList.toggle("w-64");
        searchBox.classList.toggle("z-50");
    });

    document.addEventListener("click", (event) => {
        if (!searchWrapper.contains(event.target)) {
            searchBox.classList.add("max-lg:hidden");
            searchBox.classList.remove("absolute", "right-0", "w-64", "z-50");
        }
    });
}

const profileToggle = document.getElementById("dropdown-toggle");
const profileMenu = document.getElementById("dropdown-menu");

if (profileToggle && profileMenu) {
    const setProfileMenuOpen = (isOpen) => {
        profileMenu.classList.toggle("hidden", !isOpen);
        profileMenu.classList.toggle("block", isOpen);
        profileToggle.setAttribute("aria-expanded", String(isOpen));
    };

    profileToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        setProfileMenuOpen(profileToggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setProfileMenuOpen(false);
            profileToggle.focus();
        }
    });

    document.addEventListener("click", (event) => {
        if (!profileMenu.contains(event.target) && event.target !== profileToggle) {
            setProfileMenuOpen(false);
        }
    });

    profileMenu.querySelectorAll(".dropdown-item").forEach((link) => {
        link.addEventListener("click", () => setProfileMenuOpen(false));
    });
}

document.querySelectorAll(".collapsible-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
        const submenu = toggle.nextElementSibling;
        const arrow = toggle.querySelector(".arrow");
        const isExpanded = toggle.getAttribute("aria-expanded") === "true";

        submenu.style.maxHeight = isExpanded ? "0px" : `${submenu.scrollHeight}px`;
        arrow?.classList.toggle("-rotate-90", isExpanded);
        toggle.setAttribute("aria-expanded", String(!isExpanded));
    });
});
