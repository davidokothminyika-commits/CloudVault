const componentPaths = {
    header: "/components/header.html",
    sidebar: "/components/sidebar.html",
    "profile-info-modal": "/components/profile/profile-info-modal.html",
    "profile-address-modal": "/components/profile/profile-address-modal.html",
};

export async function loadComponents(root = document) {
    const placeholders = [...root.querySelectorAll("[data-component]")];

    await Promise.all(placeholders.map(async (placeholder) => {
        const componentName = placeholder.dataset.component;
        const componentPath = componentPaths[componentName];

        if (!componentPath) {
            throw new Error(`Unknown page component: ${componentName}`);
        }

        const response = await fetch(componentPath);
        if (!response.ok) {
            throw new Error(`Could not load ${componentName}: ${response.status}`);
        }

        placeholder.innerHTML = await response.text();

        if (componentName === "header" && placeholder.dataset.title) {
            const title = placeholder.querySelector("[data-component-title]");
            if (title) {
                title.textContent = placeholder.dataset.title;
            }
        }
    }));
}
