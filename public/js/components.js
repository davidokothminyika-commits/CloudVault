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

        if (componentName === "header") {
            placeholder.querySelector("[data-logout]")?.addEventListener("click", async (event) => {
                const button = event.currentTarget;
                button.disabled = true;

                try {
                    const logoutResponse = await fetch("/auth/logout", {
                        method: "POST",
                        headers: { Accept: "application/json" },
                        credentials: "same-origin"
                    });

                    if (!logoutResponse.ok) {
                        throw new Error(`Logout failed: ${logoutResponse.status}`);
                    }

                    window.location.replace("/login");
                } catch (error) {
                    console.error(error);
                    button.disabled = false;
                    window.alert("Unable to log out. Please try again.");
                }
            });

            placeholder.querySelector("[data-profile]")?.addEventListener("click", (event) => {
                event.currentTarget.disabled = true;
                window.location.replace("/profile");
            });
        }
    }));
}

