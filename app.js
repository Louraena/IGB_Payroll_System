(() => {
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');
    const links = Array.from(document.querySelectorAll('.sidebar__nav .nav__item'));
    const appShell = document.querySelector('.app-shell');
    const content = document.getElementById('content');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            const isPhone = window.innerWidth <= 720;
            if (isPhone) {
                const isOpen = sidebar.classList.toggle('is-open');
                menuToggle.setAttribute('aria-expanded', String(isOpen));
                document.body.classList.toggle('menu-open', isOpen);
            } else {
                const collapsed = appShell.classList.toggle('is-collapsed');
                menuToggle.setAttribute('aria-expanded', String(!collapsed));
            }
        });
    }

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            links.forEach(l => l.classList.remove('is-active'));
            e.currentTarget.classList.add('is-active');
            // Close drawer on phones after navigation
            if (window.innerWidth <= 720) {
                if (sidebar.classList.contains('is-open')) {
                    sidebar.classList.remove('is-open');
                    menuToggle.setAttribute('aria-expanded', 'false');
                    document.body.classList.remove('menu-open');
                }
            }
            const route = e.currentTarget.getAttribute('data-route');
            navigate(route);
        });
    });

    // Ensure appropriate state on resize transitions
    window.addEventListener('resize', () => {
        const isPhone = window.innerWidth <= 720;
        if (isPhone) {
            appShell.classList.remove('is-collapsed');
        } else {
            document.body.classList.remove('menu-open');
            sidebar.classList.remove('is-open');
        }
    });

    // Router + Users Page
    function navigate(route) {
        if (route === 'users') {
            renderUsersPage();
        } else {
            content.innerHTML = '';
        }
    }

    function getStore(key, fallback) {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    }
    function setStore(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
    function nowIso() { return new Date().toISOString(); }

    function seedUsers() {
        const existing = getStore('users', null);
        if (existing) return existing;
        const seeded = [
            { id: crypto.randomUUID(), name: 'Alice Admin', email: 'alice@igb.com', role: 'Admin', status: 'active' },
            { id: crypto.randomUUID(), name: 'Henry HR', email: 'henry@igb.com', role: 'HR', status: 'active' },
            { id: crypto.randomUUID(), name: 'Eve Employee', email: 'eve@igb.com', role: 'Employee', status: 'inactive' },
        ];
        setStore('users', seeded);
        setStore('userLogs', []);
        return seeded;
    }

    function logActivity(message) {
        const logs = getStore('userLogs', []);
        logs.unshift({ id: crypto.randomUUID(), at: nowIso(), message });
        setStore('userLogs', logs);
        return logs;
    }

    function renderUsersPage() {
        const tpl = document.getElementById('tmpl-users');
        content.innerHTML = '';
        content.appendChild(tpl.content.cloneNode(true));

        const usersTableBody = content.querySelector('#usersTable tbody');
        const roleFilter = content.querySelector('[data-filter="role"]');
        const statusFilter = content.querySelector('[data-filter="status"]');
        const addBtn = content.querySelector('[data-action="addUser"]');
        const activityLog = content.querySelector('#activityLog');
        const userModal = content.querySelector('#userModal');
        const userForm = content.querySelector('#userForm');
        const modalTitle = content.querySelector('[data-modal-title]');

        let users = seedUsers();
        let editingId = null;

        function applyFilters(list) {
            const r = roleFilter.value;
            const s = statusFilter.value;
            return list.filter(u => (r ? u.role === r : true) && (s ? u.status === s : true));
        }

        function renderTable() {
            users = getStore('users', []);
            const rows = applyFilters(users).map(u => {
                const badge = `<span class="badge ${u.status === 'active' ? 'success' : 'muted'}">${u.status}</span>`;
                return `<tr>
                    <td>${u.name}</td>
                    <td>${u.email}</td>
                    <td>${u.role}</td>
                    <td>${badge}</td>
                    <td>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button class="btn" data-edit="${u.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                            <button class="btn" data-reset="${u.id}"><i class="fa-solid fa-key"></i> Reset</button>
                            <button class="btn ${u.status==='active'?'btn-danger':''}" data-toggle="${u.id}">
                                <i class="fa-solid ${u.status==='active'?'fa-user-slash':'fa-user-check'}"></i> ${u.status==='active'?'Deactivate':'Activate'}
                            </button>
                        </div>
                    </td>
                </tr>`;
            }).join('');
            usersTableBody.innerHTML = rows || `<tr><td colspan="5" class="muted">No users</td></tr>`;
        }

        function renderLogs() {
            const logs = getStore('userLogs', []);
            activityLog.innerHTML = logs.map(l => `<li><strong>${new Date(l.at).toLocaleString()}</strong> — ${l.message}</li>`).join('');
        }

        roleFilter.addEventListener('change', renderTable);
        statusFilter.addEventListener('change', renderTable);

        addBtn.addEventListener('click', () => {
            editingId = null;
            modalTitle.textContent = 'Add User';
            userForm.reset();
            userModal.showModal();
        });

        usersTableBody.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            const id = btn.getAttribute('data-edit') || btn.getAttribute('data-reset') || btn.getAttribute('data-toggle');
            const u = getStore('users', []).find(x => x.id === id);
            if (!u) return;

            if (btn.hasAttribute('data-edit')) {
                editingId = id;
                modalTitle.textContent = 'Edit User';
                userForm.name.value = u.name;
                userForm.email.value = u.email;
                userForm.role.value = u.role;
                userForm.id.value = u.id;
                userModal.showModal();
            } else if (btn.hasAttribute('data-reset')) {
                logActivity(`Password reset for ${u.name} (${u.email})`);
                alert('Password reset link sent.');
                renderLogs();
            } else if (btn.hasAttribute('data-toggle')) {
                const updated = getStore('users', []).map(x => x.id===id ? { ...x, status: x.status==='active'?'inactive':'active' } : x);
                setStore('users', updated);
                logActivity(`${u.status==='active'?'Deactivated':'Activated'} user ${u.name}`);
                renderTable();
                renderLogs();
            }
        });

        userForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(userForm);
            const entry = Object.fromEntries(formData.entries());
            const list = getStore('users', []);
            if (editingId) {
                const updated = list.map(x => x.id===editingId ? { ...x, name: entry.name, email: entry.email, role: entry.role } : x);
                setStore('users', updated);
                logActivity(`Updated user ${entry.name}`);
            } else {
                list.unshift({ id: crypto.randomUUID(), name: entry.name, email: entry.email, role: entry.role, status: 'active' });
                setStore('users', list);
                logActivity(`Added user ${entry.name}`);
            }
            userModal.close();
            renderTable();
            renderLogs();
        });

        renderTable();
        renderLogs();
    }

    // Default route (only on pages providing the Users template)
    const hasUsersTemplate = document.getElementById('tmpl-users');
    if (hasUsersTemplate) {
        navigate('users');
    }
})();


