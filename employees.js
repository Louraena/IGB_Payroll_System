document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.querySelector('#employeesTable tbody');
    const qInput = document.querySelector('[data-filter="q"]');
    const statusFilter = document.querySelector('[data-filter="status"]');
    const categoryFilter = document.querySelector('[data-filter="category"]');
    const addBtn = document.querySelector('[data-action="addEmployee"]');
    const empModal = document.getElementById('empModal');
    const empForm = document.getElementById('empForm');
    const modalTitle = document.querySelector('[data-modal-title]');
    const logEl = document.getElementById('empActivity');
    const summaryEl = document.getElementById('empSummary');
    const chipsEl = document.getElementById('empChips');

    // Documents upload modal elements
    const docsModal = document.getElementById('docsModal');
    const docsTableBody = null; // upload modal no longer holds the table
    const docsClose = docsModal?.querySelector('#docsClose');
    const docPicker = docsModal?.querySelector('#docPicker');
    const docTypeSel = docsModal?.querySelector('#docType');
    const docUploadBtn = docsModal?.querySelector('#docUploadBtn');
    const docsDrop = docsModal?.querySelector('#docsDrop');
    const docTitleInput = docsModal?.querySelector('#docTitle');
    const openDocsListFromUpload = docsModal?.querySelector('#openDocsListFromUpload');

    // Doc view modal
    const docViewModal = document.getElementById('docViewModal');
    const docViewTitle = document.getElementById('docViewTitle');
    const docPreviewBox = document.getElementById('docPreviewBox');
    const docViewClose = document.getElementById('docViewClose');

    // Documents list modal
    const docsListModal = document.getElementById('docsListModal');
    const docsTableListBody = docsListModal?.querySelector('#docsTableList tbody');
    const docsListClose = docsListModal?.querySelector('#docsListClose');
    const openUploadFromList = docsListModal?.querySelector('#openUploadFromList');

    // QR modal elements
    const qrModal = document.getElementById('qrModal');
    const qrEmpId = document.getElementById('qrEmpId');
    const qrEmpPin = document.getElementById('qrEmpPin');
    const qrImage = document.getElementById('qrImage');
    const qrClose = document.getElementById('qrClose');
    const qrToggle = document.getElementById('qrToggle');

    // Credentials modal elements
    const credModal = document.getElementById('credModal');
    const credForm = document.getElementById('credForm');
    const credPassword = document.getElementById('credPassword');
    const credToggle = document.getElementById('credToggle');

    const docFilesInput = document.getElementById('docFiles');
    const docPreview = document.getElementById('docPreview');
    const cancelBtn = document.querySelector('#empForm button[value="cancel"]');

    function getStore(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
    function setStore(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
    function nowIso() { return new Date().toISOString(); }

    const CATEGORY_LIST = ['Full-Time','Part-Time','Seasonal','Temporary','Casual','Fixed-Term','Probationary','Contractual'];

    function seedEmployees() {
        const existing = getStore('employees', null);
        if (existing) {
            const migrated = existing.map(emp => {
                const legacy = (emp.category || '').toLowerCase();
                if (!CATEGORY_LIST.includes(emp.category)) {
                    if (legacy === 'regular') emp.category = 'Full-Time';
                    else if (legacy === 'project') emp.category = 'Contractual';
                    else if (!emp.category) emp.category = 'Full-Time';
                }
                if (!emp.pin) emp.pin = String(Math.floor(100000 + Math.random() * 900000));
                if (Array.isArray(emp.documents)) {
                    emp.documents = emp.documents.map(d => typeof d === 'string' ? ({ name: d, type: 'Other', uploadedAt: nowIso() }) : d);
                } else {
                    emp.documents = [];
                }
                return emp;
            });
            setStore('employees', migrated);
            return migrated;
        }
        const seeded = [
            { id: crypto.randomUUID(), name: 'Dela Cruz, John', email: 'john@igb.com', position: 'Accountant', department: 'Finance', salary: 35000, category: 'Full-Time', status: 'active', pin: String(Math.floor(100000 + Math.random() * 900000)), documents: [{ name: 'Contract.pdf', type: 'Contract', uploadedAt: nowIso() }] },
            { id: crypto.randomUUID(), name: 'Santos, Maria', email: 'maria@igb.com', position: 'HR Officer', department: 'HR', salary: 30000, category: 'Full-Time', status: 'active', pin: String(Math.floor(100000 + Math.random() * 900000)), documents: [] },
            { id: crypto.randomUUID(), name: 'Reyes, Carlos', email: 'carlos@igb.com', position: 'Field Auditor', department: 'Audit', salary: 0, category: 'Contractual', status: 'resigned', pin: String(Math.floor(100000 + Math.random() * 900000)), documents: [{ name: 'ID.jpg', type: 'ID', uploadedAt: nowIso() }] },
        ];
        setStore('employees', seeded);
        setStore('empLogs', []);
        return seeded;
    }

    function logActivity(message) {
        const logs = getStore('empLogs', []);
        logs.unshift({ id: crypto.randomUUID(), at: nowIso(), message, archived: false });
        setStore('empLogs', logs);
        return logs;
    }

    let employees = seedEmployees();
    let editingId = null;

    function applyFilters(list) {
        const q = (qInput.value || '').toLowerCase().trim();
        const s = statusFilter.value;
        const c = categoryFilter.value;
        return list.filter(e => (
            q ? (e.name.toLowerCase().includes(q) || (e.email||'').toLowerCase().includes(q)) : true
        ) && (s ? e.status === s : true) && (c ? e.category === c : true));
    }

    function initialsFromName(name) {
        const parts = String(name || '').split(',').map(s => s.trim());
        if (parts.length === 2) {
            const last = parts[0].split(' ').filter(Boolean)[0] || '';
            const firstMid = parts[1].split(' ').filter(Boolean);
            const first = firstMid[0] || '';
            return (first[0] || 'A') + (last[0] || 'A');
        }
        const words = String(name || '').split(' ').filter(Boolean);
        return (words[0]?.[0] || 'A') + (words[1]?.[0] || '');
    }

    function categoryBadgeClass(cat) {
        const key = String(cat || '').toLowerCase();
        if (key.includes('full')) return 'cat-fulltime';
        if (key.includes('part')) return 'cat-parttime';
        if (key.includes('season')) return 'cat-seasonal';
        if (key.includes('temp') && !key.includes('fixed')) return 'cat-temporary';
        if (key.includes('casual')) return 'cat-casual';
        if (key.includes('fixed')) return 'cat-fixedterm';
        if (key.includes('prob')) return 'cat-probationary';
        if (key.includes('contract')) return 'cat-contractual';
        return 'muted';
    }

    function renderSummary(list) { if (summaryEl) summaryEl.textContent = `Total Employees: ${list.length}`; }

    function renderChips() {
        if (!chipsEl) return;
        const chips = [];
        const q = (qInput.value || '').trim();
        if (q) chips.push({ key: 'q', label: `Search: ${q}` });
        if (statusFilter.value) chips.push({ key: 'status', label: `Status: ${statusFilter.options[statusFilter.selectedIndex].text}` });
        if (categoryFilter.value) chips.push({ key: 'category', label: `Category: ${categoryFilter.value}` });
        chipsEl.innerHTML = chips.map(c => `<span class="chip" data-chip="${c.key}">${c.label}<button class="chip__remove" aria-label="Remove filter">×</button></span>`).join('');
    }

    function render() {
        employees = getStore('employees', []);
        const filtered = applyFilters(employees);
        const rows = filtered.map(e => {
            const statusDot = `<span class=\"status\"><span class=\"dot ${e.status==='active'?'green':'red'}\"></span>${e.status.charAt(0).toUpperCase()+e.status.slice(1)}</span>`;
            const catCls = categoryBadgeClass(e.category);
            const initials = initialsFromName(e.name);
            return `<tr>
                <td><code style=\"font-size:12px;\">${e.id.slice(0,8)}</code></td>
                <td>
                    <div class=\"emp-cell\">
                        <div class=\"emp-avatar\" aria-hidden=\"true\">${initials}</div>
                        <div>
                            <div>${e.name}</div>
                            <div class=\"emp-meta\">${e.email || ''}</div>
                        </div>
                    </div>
                </td>
                <td>${e.position}</td>
                <td>${e.department}</td>
                <td><span class=\"badge ${catCls}\">${e.category}</span></td>
                <td>${statusDot}</td>
                <td>
                    <div style=\"display:flex;gap:6px;flex-wrap:wrap;\">
                        <button class=\"btn\" data-edit=\"${e.id}\"><i class=\"fa-solid fa-pen\"></i> Edit</button>
                        <button class=\"btn\" data-docs=\"${e.id}\"><i class=\"fa-solid fa-file\"></i> Documents</button>
                        <button class=\"btn\" data-cred=\"${e.id}\"><i class=\"fa-solid fa-user-gear\"></i> Credentials</button>
                        <button class=\"btn\" data-qr=\"${e.id}\"><i class=\"fa-solid fa-qrcode\"></i> QR Code</button>
                    </div>
                </td>
            </tr>`;
        }).join('');
        tbody.innerHTML = rows || `<tr><td colspan=\"7\" class=\"muted\">No employees</td></tr>`;
        renderSummary(filtered);
        renderChips();
    }

    function renderLogs() {
        const logs = getStore('empLogs', []);
        const visible = logs.filter(l => !l.archived);
        logEl.innerHTML = visible.map(l => `
            <li>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <div><strong>${new Date(l.at).toLocaleString()}</strong> — ${l.message}</div>
                    <button class="btn btn-ghost" data-log-archive="${l.id}" aria-label="Archive log"><i class="fa-solid fa-box-archive"></i></button>
                </div>
            </li>`).join('');
    }

    // Archive individual activity log entries
    logEl?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-log-archive]');
        if (!btn) return;
        const id = btn.getAttribute('data-log-archive');
        const logs = getStore('empLogs', []);
        const next = logs.map(l => l.id === id ? { ...l, archived: true } : (l.archived === undefined ? { ...l, archived: false } : l));
        setStore('empLogs', next);
        renderLogs();
    });

    // File input preview (demo only)
    if (docFilesInput) {
        docFilesInput.addEventListener('change', () => {
            const files = Array.from(docFilesInput.files || []);
            if (!files.length) { docPreview.innerHTML = ''; return; }
            docPreview.innerHTML = files.map(f => `<li>${f.name} <span class="muted" style="margin-left:6px;">${Math.ceil(f.size/1024)} KB</span></li>`).join('');
        });
    }

    // Ensure cancel button clicks close the dialog and clear previews
    if (cancelBtn) {
        cancelBtn.addEventListener('click', (e) => {
            e.preventDefault();
            docPreview.innerHTML = '';
            empModal.close();
        });
    }

    qInput.addEventListener('input', render);
    statusFilter.addEventListener('change', render);
    categoryFilter.addEventListener('change', render);
    chipsEl?.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-chip]');
        if (!chip) return;
        const key = chip.getAttribute('data-chip');
        if (key === 'q') qInput.value = '';
        if (key === 'status') statusFilter.value = '';
        if (key === 'category') categoryFilter.value = '';
        render();
    });

    addBtn.addEventListener('click', () => {
        editingId = null;
        modalTitle.textContent = 'Add Employee';
        empForm.reset();
        docPreview.innerHTML = '';
        empForm.status.value = 'active';
        empForm.category.value = 'Full-Time';
        empModal.showModal();
    });

    tbody.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const id = btn.getAttribute('data-edit') || btn.getAttribute('data-docs') || btn.getAttribute('data-qr') || btn.getAttribute('data-cred');
        const emp = getStore('employees', []).find(x => x.id === id);
        if (!emp) return;

        if (btn.hasAttribute('data-edit')) {
            editingId = id;
            modalTitle.textContent = 'Edit Employee';
            empForm.name.value = emp.name;
            empForm.email.value = emp.email || '';
            empForm.position.value = emp.position;
            empForm.department.value = emp.department;
            empForm.salary.value = emp.salary ?? '';
            empForm.category.value = emp.category;
            empForm.status.value = emp.status;
            empForm.documents.value = (emp.documents || []).map(d => typeof d==='string'? d : d.name).join(', ');
            docPreview.innerHTML = '';
            empForm.id.value = emp.id;
            empModal.showModal();
        } else if (btn.hasAttribute('data-docs')) {
            openDocsListModal(emp);
        } else if (btn.hasAttribute('data-qr')) {
            openQrModal(emp);
        } else if (btn.hasAttribute('data-cred')) {
            openCredModal(emp);
        }
    });

    empForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(empForm).entries());
        const docs = (data.documents || '').split(',').map(s => s.trim()).filter(Boolean); // ignore file input (demo only)
        const list = getStore('employees', []);
        if (editingId) {
            const updated = list.map(x => x.id===editingId ? {
                ...x,
                name: data.name,
                email: data.email || '',
                position: data.position,
                department: data.department,
                salary: data.salary ? Number(data.salary) : 0,
                category: data.category,
                status: data.status,
                documents: [
                    ...((x.documents||[]).filter(d => d && typeof d !== 'string')),
                    ...docs.map(n => ({ name: n, type: 'Other', uploadedAt: nowIso() }))
                ]
            } : x);
            setStore('employees', updated);
            logActivity(`Updated employee ${data.name}`);
        } else {
            list.unshift({
                id: crypto.randomUUID(),
                name: data.name,
                email: data.email || '',
                position: data.position,
                department: data.department,
                salary: data.salary ? Number(data.salary) : 0,
                category: data.category,
                status: data.status,
                pin: String(Math.floor(100000 + Math.random() * 900000)),
                documents: docs.map(n => ({ name: n, type: 'Other', uploadedAt: nowIso() }))
            });
            setStore('employees', list);
            logActivity(`Added employee ${data.name}`);
        }
        empModal.close();
        render();
        renderLogs();
    });

    // Documents modal functions
    function renderDocsTo(targetBody, emp) {
        if (!targetBody) return;
        const rows = (emp.documents || []).map((d, idx) => {
            const name = typeof d === 'string' ? d : d.name;
            const type = typeof d === 'string' ? 'Other' : (d.type || 'Other');
            const title = typeof d === 'object' && d.title ? d.title : (name.split('.')[0] || 'Document');
            const date = typeof d === 'string' ? '' : new Date(d.uploadedAt).toLocaleString(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
            return `<tr>
                <td>${title}</td>
                <td>${name}</td>
                <td>${type}</td>
                <td>${date}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-doc-view="${idx}"><i class="fa-regular fa-eye"></i> View</button>
                        <button class="btn btn-danger" data-doc-del="${idx}"><i class="fa-solid fa-box-archive"></i> Archive</button>
                    </div>
                </td>
            </tr>`;
        }).join('');
        targetBody.innerHTML = rows || `<tr><td colspan="5" class="muted">No documents</td></tr>`;
    }

    function openDocsModal(emp) {
        docsModal.dataset.empId = emp.id;
        docsModal.showModal();
    }

    function openDocsListModal(emp) {
        docsListModal.dataset.empId = emp.id;
        renderDocsTo(docsTableListBody, emp);
        docsListModal.showModal();
    }

    docsClose?.addEventListener('click', () => docsModal.close());

    function addDocsToEmployee(files, type) {
        const id = docsModal.dataset.empId;
        if (!id || !files?.length) return;
        const list = getStore('employees', []);
        const updated = list.map(e => {
            if (e.id !== id) return e;
            const newDocs = Array.from(files).map(f => ({ name: f.name, type, title: (docTitleInput?.value?.trim() || f.name.split('.')[0]), uploadedAt: nowIso() }));
            return { ...e, documents: [...(e.documents||[]), ...newDocs] };
        });
        setStore('employees', updated);
        const emp = updated.find(e => e.id === id);
        if (docsListModal?.open && docsListModal.dataset.empId === id) {
            renderDocsTo(docsTableListBody, emp);
        }
        logActivity(`Uploaded ${files.length} document(s) for ${emp.name}`);
        renderLogs();
        if (docTitleInput) docTitleInput.value = '';
    }

    docUploadBtn?.addEventListener('click', () => {
        if (!docPicker?.files?.length) return;
        addDocsToEmployee(docPicker.files, docTypeSel.value || 'Other');
        docPicker.value = '';
    });

    // Drag & drop
    function preventDefaults(e){ e.preventDefault(); e.stopPropagation(); }
    ['dragenter','dragover','dragleave','drop'].forEach(ev => docsDrop?.addEventListener(ev, preventDefaults));
    docsDrop?.addEventListener('dragover', () => docsDrop.classList.add('is-dragover'));
    docsDrop?.addEventListener('dragleave', () => docsDrop.classList.remove('is-dragover'));
    docsDrop?.addEventListener('drop', (e) => {
        docsDrop.classList.remove('is-dragover');
        const dt = e.dataTransfer;
        const files = dt?.files || [];
        addDocsToEmployee(files, docTypeSel.value || 'Other');
    });

    // Delegate docs actions (list modal)
    docsTableListBody?.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-doc-view') || btn.getAttribute('data-doc-del'));
        const id = docsListModal.dataset.empId;
        const list = getStore('employees', []);
        const emp = list.find(x => x.id === id);
        if (!emp) return;
        if (btn.hasAttribute('data-doc-view')) {
            const doc = emp.documents[idx];
            const name = typeof doc === 'string' ? doc : doc.name;
            const title = typeof doc === 'object' && doc.title ? doc.title : (name.split('.')[0] || 'Document');
            const ext = name.split('.').pop()?.toLowerCase() || '';
            docViewTitle.textContent = title;
            if (['jpg','jpeg','png','gif','webp'].includes(ext)) {
                docPreviewBox.innerHTML = `<img src="image/cyndi.jpg" alt="Example preview" style="max-width:100%; max-height:360px; border-radius:10px;">`;
            } else if (ext === 'pdf') {
                docPreviewBox.innerHTML = `<div class="muted">PDF preview example (embed not available in demo). Filename: ${name}</div>`;
            } else {
                docPreviewBox.innerHTML = `<div class="muted">No preview available. Filename: ${name}</div>`;
            }
            docViewModal.showModal();
        } else if (btn.hasAttribute('data-doc-del')) {
            emp.documents.splice(idx, 1);
            setStore('employees', list);
            renderDocsTo(docsTableListBody, emp);
            logActivity(`Archived a document for ${emp.name}`);
            renderLogs();
        }
    });

    docViewClose?.addEventListener('click', () => docViewModal.close());
    docsClose?.addEventListener('click', () => docsModal.close());
    docsListClose?.addEventListener('click', () => docsListModal.close());
    openUploadFromList?.addEventListener('click', () => {
        const id = docsListModal.dataset.empId;
        const emp = getStore('employees', []).find(e => e.id === id);
        if (emp) openDocsModal(emp);
    });
    openDocsListFromUpload?.addEventListener('click', () => {
        const id = docsModal.dataset.empId;
        const emp = getStore('employees', []).find(e => e.id === id);
        if (emp) openDocsListModal(emp);
    });

    // QR modal
    function openQrModal(emp) {
        if (!emp.pin) {
            const list = getStore('employees', []);
            const updated = list.map(e => e.id===emp.id ? { ...e, pin: String(Math.floor(100000 + Math.random() * 900000)) } : e);
            setStore('employees', updated);
            emp = updated.find(e => e.id===emp.id);
        }
        const payload = JSON.stringify({ id: emp.id, pin: emp.pin });
        const url = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(payload)}`;
        qrEmpId.textContent = emp.id;
        qrEmpPin.textContent = '••••';
        qrImage.src = url;
        qrModal.dataset.pin = emp.pin;
        qrModal.dataset.revealed = 'false';
        qrModal.showModal();
    }

    qrClose?.addEventListener('click', () => qrModal.close());
    qrToggle?.addEventListener('click', (e) => {
        e.preventDefault();
        const revealed = qrModal.dataset.revealed === 'true';
        if (revealed) {
            qrEmpPin.textContent = '••••';
            qrModal.dataset.revealed = 'false';
            qrToggle.setAttribute('aria-label', 'Show PIN');
            qrToggle.innerHTML = '<i class="fa-regular fa-eye"></i>';
        } else {
            qrEmpPin.textContent = qrModal.dataset.pin || '';
            qrModal.dataset.revealed = 'true';
            qrToggle.setAttribute('aria-label', 'Hide PIN');
            qrToggle.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
        }
    });

    // Credentials modal
    function openCredModal(emp) {
        credForm.reset();
        credForm.originalId.value = emp.id;
        credForm.id.value = emp.id;
        credForm.email.value = emp.email || '';
        credModal.showModal();
    }

    credForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(credForm).entries());
        const originalId = data.originalId;
        const list = getStore('employees', []);
        // Update the matching employee
        const updated = list.map(emp => emp.id === originalId ? {
            ...emp,
            id: data.id,
            email: data.email || '',
            password: data.password || emp.password || ''
        } : emp);
        setStore('employees', updated);
        const changed = updated.find(e => e.id === data.id);
        logActivity(`Updated credentials for ${changed.name}`);
        credModal.close();
        render();
        renderLogs();
    });

    credToggle?.addEventListener('click', (e) => {
        e.preventDefault();
        if (!credPassword) return;
        const showing = credPassword.type === 'text';
        credPassword.type = showing ? 'password' : 'text';
        credToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
        credToggle.innerHTML = showing ? '<i class="fa-regular fa-eye"></i>' : '<i class="fa-regular fa-eye-slash"></i>';
    });

    render();
    renderLogs();
});
