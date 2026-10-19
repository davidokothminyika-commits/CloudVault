import { loadComponents } from "./components.js";

await loadComponents();

const loadProfile = async () => {
    const status = document.querySelector("[data-profile-status]");

    try {
        const response = await fetch("/auth/profile/me", {
            headers: { Accept: "application/json" },
            credentials: "same-origin"
        });

        if (response.status === 401) {
            window.location.replace("/login");
            return;
        }
        if (!response.ok) throw new Error(`Profile request failed: ${response.status}`);

        const { user, socials = [] } = await response.json();
        if (!user) throw new Error("Profile response did not include a user");

        if (status) {
            status.hidden = true;
            status.textContent = "";
        }

        const setProfileText = (selector, value, fallback = "Not provided") => {
            document.querySelectorAll(selector).forEach((element) => {
                element.textContent = (value != null && String(value).trim() !== "") ? value : fallback;
            });
        };

        const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username || "User";
        setProfileText("[data-profile-display-name]", displayName);

        setProfileText("[data-profile-firstname]", user.first_name);
        setProfileText("[data-profile-lastname]", user.last_name);
        setProfileText("[data-profile-username]", user.username);
        setProfileText("[data-profile-email], [data-profile-email-header]", user.email);
        setProfileText("[data-profile-phone]", user.phone);
        setProfileText("[data-profile-role], [data-profile-role-header]", user.role);
        setProfileText("[data-profile-id]", user.id);
        setProfileText("[data-profile-bio]", user.bio);

        const createdAt = user.created_at ? new Date(user.created_at) : null;
        setProfileText(
            "[data-profile-created]",
            createdAt && !Number.isNaN(createdAt.getTime())
                ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(createdAt)
                : null
        );

        const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";
        document.querySelectorAll("[data-profile-avatar]").forEach((image) => {
            image.onerror = () => { image.src = defaultAvatar; };
            if (user.avatar_url) {
                try {
                    const avatarUrl = new URL(user.avatar_url, window.location.origin);
                    if (["http:", "https:", "data:"].includes(avatarUrl.protocol)) {
                        image.src = avatarUrl.href;
                        return;
                    }
                } catch {
                    // Fall back to default avatar
                }
            }
            image.src = defaultAvatar;
        });

        const socialUrls = new Map(
            socials.map(({ platform, url }) => [String(platform).toLowerCase(), url])
        );

        let hasSocials = false;
        document.querySelectorAll("[data-profile-social]").forEach((link) => {
            const platform = link.dataset.profileSocial?.toLowerCase();
            const rawUrl = socialUrls.get(platform) || (platform === "x" ? socialUrls.get("twitter") : null) || (platform === "linkedin" ? socialUrls.get("likedin") : null);
            if (!rawUrl) {
                link.hidden = true;
                return;
            }

            try {
                let formattedUrl = rawUrl.trim();
                if (!/^https?:\/\//i.test(formattedUrl)) {
                    formattedUrl = `https://${formattedUrl}`;
                }
                const url = new URL(formattedUrl);
                if (!["http:", "https:"].includes(url.protocol)) {
                    link.hidden = true;
                    return;
                }
                link.href = url.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.hidden = false;
                hasSocials = true;
            } catch {
                link.hidden = true;
            }
        });

        document.querySelectorAll("[data-profile-socials-empty]").forEach((el) => {
            el.hidden = hasSocials;
        });

        // Populate modal inputs if present
        const setInputValue = (selector, value) => {
            document.querySelectorAll(selector).forEach((input) => {
                input.value = value ?? "";
            });
        };
        setInputValue('[data-profile-input="first_name"]', user.first_name);
        setInputValue('[data-profile-input="last_name"]', user.last_name);
        setInputValue('[data-profile-input="email"]', user.email);
        setInputValue('[data-profile-input="phone"]', user.phone);
        setInputValue('[data-profile-input="bio"]', user.bio);
        setInputValue('[data-profile-social-input="facebook"]', socialUrls.get("facebook"));
        setInputValue('[data-profile-social-input="x"]', socialUrls.get("x") || socialUrls.get("twitter"));
        setInputValue('[data-profile-social-input="linkedin"]', socialUrls.get("linkedin") || socialUrls.get("likedin"));
        setInputValue('[data-profile-social-input="instagram"]', socialUrls.get("instagram"));

    } catch (error) {
        console.error("Unable to load profile", error);
        if (status) {
            status.textContent = "Unable to load your profile. Please try again.";
            status.hidden = false;
        }
    }
};

void loadProfile();

const profileInfoForm = document.querySelector('[data-profile-modal="profile-info-modal"] form');
const profileStatus = profileInfoForm?.querySelector("[data-profile-save-status]");
const pageStatus = document.querySelector("[data-profile-status]");

profileInfoForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const saveButton = profileInfoForm.querySelector('[type="submit"]');
    const setStatus = (message, isError = false) => {
        if (!profileStatus) return;
        profileStatus.textContent = message;
        profileStatus.classList.toggle("text-red-600", isError);
        profileStatus.classList.toggle("text-green-600", !isError);
        profileStatus.hidden = false;
    };

    const formData = new FormData();
    formData.append("fname", profileInfoForm.querySelector('[data-profile-input="first_name"]').value.trim());
    formData.append("lname", profileInfoForm.querySelector('[data-profile-input="last_name"]').value.trim());
    formData.append("phone", profileInfoForm.querySelector('[data-profile-input="phone"]').value.trim());
    formData.append("bio", profileInfoForm.querySelector('[data-profile-input="bio"]').value.trim());

    const socialLinks = [...profileInfoForm.querySelectorAll("[data-profile-social-input]")]
        .map((input) => ({
            platform: input.dataset.profileSocialInput,
            url: input.value.trim()
        }))
        .filter(({ url }) => url !== "");
    formData.append("socialLinks", JSON.stringify(socialLinks));

    const avatarInput = profileInfoForm.querySelector('[name="upload-profile"]');
    if (avatarInput?.files[0]) formData.append("upload-profile", avatarInput.files[0]);

    if (saveButton) saveButton.disabled = true;
    try {
        const response = await fetch("/auth/profile/create", {
            method: "POST",
            headers: { Accept: "application/json" },
            credentials: "same-origin",
            body: formData
        });
        const result = await response.json();

        if (response.status === 401) {
            window.location.replace("/login");
            return;
        }
        if (!response.ok) throw new Error(result.message || `Profile save failed: ${response.status}`);

        await loadProfile();
        if (pageStatus) {
            pageStatus.textContent = result.message || "Profile saved successfully.";
            pageStatus.classList.remove("text-red-600");
            pageStatus.classList.add("text-green-600");
            pageStatus.hidden = false;
        }
        const modal = profileInfoForm.closest("[data-profile-modal]");
        if (modal) setModalOpen(modal, false);
    } catch (error) {
        console.error("Unable to save profile", error);
        setStatus(error.message || "Unable to save your profile. Please try again.", true);
    } finally {
        if (saveButton) saveButton.disabled = false;
    }
});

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

const forgotPass = document.querySelector("[data-profile-forgotPass]").addEventListener('click', () => {
    location.replace('http://localhost:5000/forgot-password');
});
