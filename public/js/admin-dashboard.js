// CloudVault admin dashboard — frontend demo.
// Replace the in-memory CRUD handlers with calls to your Express API before production.
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let users = [
  { id: 1, name: "Admin User", email: "admin@cloudvault.local", role: "Admin", status: "Active", joined: "2026-09-28" },
  { id: 2, name: "Amina Otieno", email: "amina@example.com", role: "Editor", status: "Active", joined: "2026-10-02" },
  { id: 3, name: "Brian Kamau", email: "brian@example.com", role: "User", status: "Active", joined: "2026-10-07" },
  { id: 4, name: "Grace Wanjiku", email: "grace@example.com", role: "User", status: "Suspended", joined: "2026-10-10" }
];
let nextId = 5;
let pendingDeleteId = null;

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 2600);
}
function roleBadge(role) {
  const styles = {
    Admin: "bg-violet-100 text-violet-700",
    Editor: "bg-sky-100 text-sky-700",
    User: "bg-slate-100 text-slate-700"
  };
  return `<span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[role] || styles.User}">${escapeHTML(role)}</span>`;
}
function statusBadge(status) {
  const styles = status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700";
  return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles}"><span class="size-1.5 rounded-full ${status === "Active" ? "bg-emerald-500" : "bg-rose-500"}"></span>${escapeHTML(status)}</span>`;
}
function renderStats() {
  $("#totalUsers").textContent = users.length;
  $("#activeUsers").textContent = users.filter(user => user.status === "Active").length;
  $("#adminUsers").textContent = users.filter(user => user.role === "Admin").length;
  $("#sidebarUserCount").textContent = users.length;
  $("#roleAdminCount").textContent = `${users.filter(user => user.role === "Admin").length} user(s)`;
  $("#roleEditorCount").textContent = `${users.filter(user => user.role === "Editor").length} user(s)`;
  $("#roleUserCount").textContent = `${users.filter(user => user.role === "User").length} user(s)`;
}
function renderRecentUsers() {
  const recent = [...users].slice(-4).reverse();
  $("#recentUsers").innerHTML = recent.length ? recent.map(user => `
    <div class="flex items-center gap-3 px-5 py-3.5">
      <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">${escapeHTML(initials(user.name))}</div>
      <div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold text-slate-800">${escapeHTML(user.name)}</p><p class="truncate text-xs text-slate-500">${escapeHTML(user.email)}</p></div>
      ${roleBadge(user.role)}
    </div>`).join("") : `<p class="p-5 text-sm text-slate-500">No users have been added yet.</p>`;
}
function renderUsers() {
  const query = ($("#userSearch").value || $("#globalSearch").value).trim().toLowerCase();
  const role = $("#roleFilter").value;
  const status = $("#statusFilter").value;
  const filtered = users.filter(user =>
    `${user.name} ${user.email}`.toLowerCase().includes(query) &&
    (role === "all" || user.role === role) &&
    (status === "all" || user.status === status)
  );
  $("#usersTableBody").innerHTML = filtered.length ? filtered.map(user => `
    <tr class="hover:bg-slate-50/80">
      <td class="px-5 py-4"><div class="flex items-center gap-3"><div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">${escapeHTML(initials(user.name))}</div><div class="min-w-0"><p class="font-semibold text-slate-800">${escapeHTML(user.name)}</p><p class="mt-0.5 text-xs text-slate-500">${escapeHTML(user.email)}</p></div></div></td>
      <td class="px-5 py-4">${roleBadge(user.role)}</td>
      <td class="px-5 py-4">${statusBadge(user.status)}</td>
      <td class="px-5 py-4 text-slate-500">${escapeHTML(user.joined)}</td>
      <td class="px-5 py-4"><div class="flex justify-end gap-2"><button data-edit="${user.id}" class="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:bg-sky-50">Edit</button><button data-delete="${user.id}" class="rounded-md border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50">Delete</button></div></td>
    </tr>`).join("") : `<tr><td colspan="5" class="px-5 py-12 text-center text-sm text-slate-500">No users match your search.</td></tr>`;
  $("#userResultCount").textContent = `Showing ${filtered.length} of ${users.length} user(s)`;
  renderStats();
  renderRecentUsers();
}
function renderAll() { renderUsers(); }

function navigate(section) {
  const names = { overview: "Admin overview", users: "Users", roles: "Roles & permissions", profile: "Admin profile", settings: "Settings" };
  $$(".page-section").forEach(node => node.classList.add("hidden"));
  const sectionNode = $(`#${section}Section`);
  if (sectionNode) sectionNode.classList.remove("hidden");
  $("#pageTitle").textContent = names[section] || "Admin overview";
  $$(".nav-link").forEach(link => {
    const active = link.dataset.nav === section;
    link.classList.toggle("bg-sky-50", active);
    link.classList.toggle("text-sky-700", active);
    link.classList.toggle("font-semibold", active);
    link.classList.toggle("text-slate-700", !active);
  });
  if (section === "users") renderUsers();
  $("#sidebar").classList.add("-translate-x-full");
  $("#sidebar").classList.remove("translate-x-0");
  $("#toggleSidebar").setAttribute("aria-expanded", "false");
}
function openUserModal(user = null) {
  $("#userForm").reset();
  $("#formError").classList.add("hidden");
  $("#editingUserId").value = user ? user.id : "";
  $("#modalTitle").textContent = user ? "Edit user" : "Add user";
  $("#saveUserButton").textContent = user ? "Save changes" : "Create user";
  if (user) {
    $("#userName").value = user.name;
    $("#userEmail").value = user.email;
    $("#userRole").value = user.role;
    $("#userStatus").value = user.status;
  } else {
    $("#userRole").value = "User";
    $("#userStatus").value = "Active";
  }
  $("#userModal").classList.remove("hidden");
  $("#userModal").classList.add("flex");
  $("#userName").focus();
}
function closeUserModal() {
  $("#userModal").classList.add("hidden");
  $("#userModal").classList.remove("flex");
}
function openDeleteModal(id) {
  const user = users.find(item => item.id === id);
  if (!user) return;
  pendingDeleteId = id;
  $("#deleteMessage").textContent = `Delete ${user.name} (${user.email})? This demo action removes the user from the current page state.`;
  $("#deleteModal").classList.remove("hidden");
  $("#deleteModal").classList.add("flex");
}
function closeDeleteModal() {
  pendingDeleteId = null;
  $("#deleteModal").classList.add("hidden");
  $("#deleteModal").classList.remove("flex");
}

$$("[data-nav]").forEach(link => link.addEventListener("click", event => {
  event.preventDefault();
  navigate(link.dataset.nav);
}));
$$("[data-go]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.go)));
$$("[data-action='add-user']").forEach(button => button.addEventListener("click", () => openUserModal()));
$("#addUserButton").addEventListener("click", () => openUserModal());
$("#closeModal").addEventListener("click", closeUserModal);
$("#cancelModal").addEventListener("click", closeUserModal);
$("#cancelDelete").addEventListener("click", closeDeleteModal);
$("#userModal").addEventListener("click", event => { if (event.target === $("#userModal")) closeUserModal(); });
$("#deleteModal").addEventListener("click", event => { if (event.target === $("#deleteModal")) closeDeleteModal(); });

$("#userForm").addEventListener("submit", event => {
  event.preventDefault();
  const id = $("#editingUserId").value;
  const name = $("#userName").value.trim();
  const email = $("#userEmail").value.trim().toLowerCase();
  const role = $("#userRole").value;
  const status = $("#userStatus").value;
  const error = $("#formError");
  const duplicate = users.some(user => user.email.toLowerCase() === email && String(user.id) !== id);
  if (duplicate) {
    error.textContent = "A user with this email address already exists.";
    error.classList.remove("hidden");
    return;
  }
  if (id) {
    const index = users.findIndex(user => String(user.id) === id);
    if (index < 0) return;
    users[index] = { ...users[index], name, email, role, status };
    showToast("User details updated.");
  } else {
    users.push({ id: nextId++, name, email, role, status, joined: new Date().toISOString().slice(0, 10) });
    showToast("User added.");
  }
  closeUserModal();
  renderAll();
});

$("#usersTableBody").addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const user = users.find(item => item.id === Number(editButton.dataset.edit));
    if (user) openUserModal(user);
  }
  if (deleteButton) openDeleteModal(Number(deleteButton.dataset.delete));
});
$("#confirmDelete").addEventListener("click", () => {
  if (pendingDeleteId === null) return;
  // In production, call DELETE /api/admin/users/:id and only update the UI after success.
  const target = users.find(user => user.id === pendingDeleteId);
  if (target) {
    users = users.filter(user => user.id !== pendingDeleteId);
    showToast(`${target.name} was removed from this demo.`);
  }
  closeDeleteModal();
  renderAll();
});
$("#userSearch").addEventListener("input", renderUsers);
$("#globalSearch").addEventListener("input", event => {
  $("#userSearch").value = event.target.value;
  navigate("users");
  renderUsers();
});
$("#roleFilter").addEventListener("change", renderUsers);
$("#statusFilter").addEventListener("change", renderUsers);

$("#toggleSidebar").addEventListener("click", () => {
  const sidebar = $("#sidebar");
  const isOpen = sidebar.classList.contains("translate-x-0");
  sidebar.classList.toggle("translate-x-0", !isOpen);
  sidebar.classList.toggle("-translate-x-full", isOpen);
  $("#toggleSidebar").setAttribute("aria-expanded", String(!isOpen));
});
$("#closeSidebar").addEventListener("click", () => {
  $("#sidebar").classList.add("-translate-x-full");
  $("#sidebar").classList.remove("translate-x-0");
  $("#toggleSidebar").setAttribute("aria-expanded", "false");
});
$("#headerProfile").addEventListener("click", () => navigate("profile"));
$("#logoutButton").addEventListener("click", async event => {
  const button = event.currentTarget;
  button.disabled = true;

  try {
    const response = await fetch("/auth/logout", {
      method: "POST",
      headers: { Accept: "application/json" },
      credentials: "same-origin"
    });

    if (!response.ok) {
      throw new Error(`Logout failed: ${response.status}`);
    }

    window.location.replace("/login");
  } catch (error) {
    console.error(error);
    button.disabled = false;
    showToast("Unable to log out. Please try again.");
  }
});

renderAll();