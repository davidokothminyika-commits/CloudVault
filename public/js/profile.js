import { loadComponents } from "./components.js";

await loadComponents();

const sidebarToggle = document.getElementById("toggleSidebar");
const sidebar = document.getElementById("sidebar");

if (sidebarToggle && sidebar) {
    const expandedClasses = ["w-[264px]", "min-w-[264px]", "opacity-100"];
    const collapsedClasses = ["w-0", "min-w-0", "opacity-0"];

    sidebarToggle.addEventListener("click", () => {
        const isExpanded = sidebarToggle.getAttribute("aria-expanded") === "true";
        sidebar.classList.remove(...(isExpanded ? expandedClasses : collapsedClasses));
        sidebar.classList.add(...(isExpanded ? collapsedClasses : expandedClasses));
        sidebarToggle.setAttribute("aria-expanded", String(!isExpanded));
    });
}

document.querySelectorAll(".collapsible-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
        const submenu = toggle.nextElementSibling;
        const arrow = toggle.querySelector(".arrow");
        const isExpanded = toggle.getAttribute("aria-expanded") === "true";

        if (!submenu) return;

        submenu.style.maxHeight = isExpanded ? "0px" : `${submenu.scrollHeight}px`;
        arrow?.classList.toggle("-rotate-90", isExpanded);
        toggle.setAttribute("aria-expanded", String(!isExpanded));
    });
});

const profileToggle = document.getElementById("dropdown-toggle");
const profileMenu = document.getElementById("dropdown-menu");

if (profileToggle && profileMenu) {
    profileToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = profileToggle.getAttribute("aria-expanded") !== "true";
        profileMenu.classList.toggle("hidden", !isOpen);
        profileMenu.classList.toggle("block", isOpen);
        profileToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (event) => {
        if (!profileMenu.contains(event.target) && event.target !== profileToggle) {
            profileMenu.classList.add("hidden");
            profileMenu.classList.remove("block");
            profileToggle.setAttribute("aria-expanded", "false");
        }
    });
}

const setModalOpen = (modal, isOpen) => {
    modal.hidden = !isOpen;
    document.body.classList.toggle("overflow-hidden", isOpen);
};

document.querySelectorAll("[data-profile-modal-open]").forEach((button) => {
    button.addEventListener("click", () => {
        const modal = document.querySelector(
            `[data-profile-modal="${button.dataset.profileModalOpen}"]`
        );
        if (modal) setModalOpen(modal, true);
    });
});

document.querySelectorAll("[data-profile-modal]").forEach((modal) => {
    modal.addEventListener("click", (event) => {
        if (event.target.closest("[data-profile-modal-close]")) {
            setModalOpen(modal, false);
            return;
        }

        const dialog = modal.querySelector(".no-scrollbar");
        if (dialog && !dialog.contains(event.target)) setModalOpen(modal, false);
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    document.querySelectorAll("[data-profile-modal]:not([hidden])").forEach((modal) => {
        setModalOpen(modal, false);
    });
});