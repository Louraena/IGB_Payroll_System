document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const attTableBody = document.querySelector('#attTable tbody');
    const statTotal = document.getElementById('statTotal');
    const statLate = document.getElementById('statLate');
    const statOntime = document.getElementById('statOntime');
    const statAbsent = document.getElementById('statAbsent');

    // Demo dataset (can be replaced with API/localStorage later)
    const demo = [
        { name: 'Santos, Marie', id: 'EMP-001', date: '2025-10-31', in: '08:05', out: '17:00' },
        { name: 'Cruz, John', id: 'EMP-002', date: '2025-10-31', in: null, out: null },
    ];

    function computeLateMinutes(timeIn, shiftStart = '08:00', graceMins = Number(localStorage.getItem('attGrace')||10)) {
        if (!timeIn) return 0;
        const [h1, m1] = timeIn.split(':').map(Number);
        const [h2, m2] = shiftStart.split(':').map(Number);
        const mins = (h1*60+m1) - (h2*60+m2) - graceMins;
        return Math.max(0, mins);
    }

    function renderStats(rows) {
        const total = 2; // demo: total employees
        const present = rows.filter(r => !!r.in).length;
        const absent = total - present;
        const late = rows.filter(r => computeLateMinutes(r.in) > 0).length;
        const ontime = present - late;
        statTotal.textContent = String(total);
        statLate.textContent = String(late);
        statOntime.textContent = String(ontime);
        statAbsent.textContent = String(absent);
    }

    function statusBadge(row) {
        if (!row.in) return '<span class="badge cat-seasonal">🚫 Absent</span>';
        const late = computeLateMinutes(row.in);
        if (late > 0) return '<span class="badge cat-parttime">🟠 Late</span>';
        return '<span class="badge success">✅ Present</span>';
    }

    function renderTable(rows) {
        attTableBody.innerHTML = rows.map(r => `
            <tr>
                <td class="emp-cell"><div class="emp-avatar">${(r.name||'?').slice(0,1)}</div><div><div>${r.name}</div><div class="emp-meta">${r.id}</div></div></td>
                <td>${r.id}</td>
                <td>${r.date}</td>
                <td>${r.in ? formatTime(r.in) : '–'}</td>
                <td>${r.out ? formatTime(r.out) : '–'}</td>
                <td>${computeLateMinutes(r.in)}</td>
                <td>0</td>
                <td>${statusBadge(r)}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit="${r.id}"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger" data-del="${r.id}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function formatTime(t) {
        // expects HH:MM in 24h
        const [h, m] = t.split(':').map(Number);
        const am = h < 12;
        const hh = ((h+11)%12)+1;
        return `${String(hh)}:${String(m).padStart(2,'0')} ${am ? 'AM' : 'PM'}`;
    }

    // Filters (no-op demo handlers for now)
    document.getElementById('btnApplyFilters').addEventListener('click', () => {
        renderTable(demo);
        renderStats(demo);
    });

    // Modals openers
    document.getElementById('btnAddManual').addEventListener('click', () => document.getElementById('manualModal').showModal());
    document.getElementById('btnImport').addEventListener('click', () => document.getElementById('importModal').showModal());
    document.getElementById('btnGenerate').addEventListener('click', () => document.getElementById('reportModal').showModal());

    // Save rules
    document.getElementById('btnSaveRules').addEventListener('click', () => {
        const grace = Number(document.getElementById('rGrace').value||0);
        localStorage.setItem('attGrace', String(grace));
        alert('Rules saved.');
        renderTable(demo);
        renderStats(demo);
    });

    // Manual form submit
    document.getElementById('manualForm').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Attendance record saved successfully.');
        document.getElementById('manualModal').close();
    });

    // Import form submit
    document.getElementById('importForm').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Import complete. Duplicate or invalid rows were skipped.');
        document.getElementById('importModal').close();
    });

    // Report form submit
    document.getElementById('reportForm').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Report successfully generated.');
        document.getElementById('reportModal').close();
    });

    // Initial render
    renderTable(demo);
    renderStats(demo);

    // ================= Leave & Overtime Management =================
    const tabLeave = document.getElementById('tabLeave');
    const tabOT = document.getElementById('tabOT');
    const panelLeave = document.getElementById('panelLeave');
    const panelOT = document.getElementById('panelOT');

    function switchTab(which) {
        const leaveActive = which === 'leave';
        tabLeave.setAttribute('aria-selected', String(leaveActive));
        tabOT.setAttribute('aria-selected', String(!leaveActive));
        panelLeave.style.display = leaveActive ? '' : 'none';
        panelOT.style.display = leaveActive ? 'none' : '';
    }
    tabLeave?.addEventListener('click', () => switchTab('leave'));
    tabOT?.addEventListener('click', () => switchTab('ot'));

    // Demo leave + ot data
    const leaveRows = [
        { id: 'LV-1', emp: 'Santos, Marie', type: 'Vacation Leave', from: '2025-10-29', to: '2025-10-31', days: 3, reason: 'Family Trip', status: 'Pending' },
        { id: 'LV-2', emp: 'Cruz, John', type: 'Sick Leave', from: '2025-10-30', to: '2025-10-31', days: 2, reason: 'Medical', status: 'Approved' }
    ];
    const otRows = [
        { id: 'OT-1', emp: 'Dela Cruz, Jane', date: '2025-10-31', hours: 3.5, reason: 'System Maintenance', status: 'Pending' },
        { id: 'OT-2', emp: 'Villanueva, Mark', date: '2025-10-30', hours: 2.0, reason: 'Client Support', status: 'Approved' }
    ];

    const lvBody = document.querySelector('#lvTable tbody');
    const otBody = document.querySelector('#otTable tbody');

    function badgeFor(status) {
        if (status === 'Approved') return '<span class="badge success">✅ Approved</span>';
        if (status === 'Rejected') return '<span class="badge cat-seasonal">❌ Rejected</span>';
        return '<span class="badge muted">⏳ Pending</span>';
    }
    function renderLeaveTable(rows) {
        lvBody.innerHTML = rows.map(r => `
            <tr>
                <td>${r.emp}</td>
                <td>${r.type}</td>
                <td>${r.from}</td>
                <td>${r.to}</td>
                <td>${r.days}</td>
                <td title="${r.reason}">${r.reason}</td>
                <td>${badgeFor(r.status)}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        ${r.status==='Pending' ? `<button class="btn" data-approve="${r.id}">✅</button><button class="btn btn-danger" data-reject="${r.id}">❌</button>` : `<button class="btn" data-revert="${r.id}">🔄</button><button class="btn btn-danger" data-del="${r.id}">🗑</button>`}
                    </div>
                </td>
            </tr>
        `).join('');
    }
    function renderOTTable(rows) {
        otBody.innerHTML = rows.map(r => `
            <tr>
                <td>${r.emp}</td>
                <td>${r.date}</td>
                <td>${r.hours}</td>
                <td title="${r.reason}">${r.reason}</td>
                <td>${badgeFor(r.status)}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        ${r.status==='Pending' ? `<button class="btn" data-approve="${r.id}">✅</button><button class="btn btn-danger" data-reject="${r.id}">❌</button>` : `<button class="btn" data-revert="${r.id}">🔄</button><button class="btn btn-danger" data-del="${r.id}">🗑</button>`}
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function renderLOStats() {
        const pending = leaveRows.filter(r=>r.status==='Pending').length + otRows.filter(r=>r.status==='Pending').length;
        const approved = leaveRows.filter(r=>r.status==='Approved').length + otRows.filter(r=>r.status==='Approved').length;
        const rejected = leaveRows.filter(r=>r.status==='Rejected').length + otRows.filter(r=>r.status==='Rejected').length;
        const otHrs = otRows.filter(r=>r.status==='Approved').reduce((s,r)=>s+Number(r.hours||0),0);
        document.getElementById('loPending').textContent = String(pending);
        document.getElementById('loApproved').textContent = String(approved);
        document.getElementById('loRejected').textContent = String(rejected);
        document.getElementById('loOtHrs').textContent = otHrs.toFixed(1);
        // Demo deltas
        document.getElementById('loPendingDelta').textContent = '(+0%)';
        document.getElementById('loApprovedDelta').textContent = '(+0%)';
        document.getElementById('loRejectedDelta').textContent = '(+0%)';
        document.getElementById('loOtHrsDelta').textContent = '(+0%)';
    }

    // Approve/Reject/Revert modal
    const approveModal = document.getElementById('approveModal');
    const approveForm = document.getElementById('approveForm');
    function openApprove(refType, refId, action) {
        approveForm.refType.value = refType;
        approveForm.refId.value = refId;
        approveForm.action.value = action;
        document.getElementById('approveTitle').textContent = `${action[0].toUpperCase()+action.slice(1)} ${refType === 'leave' ? 'Leave' : 'Overtime'}`;
        approveModal.showModal();
    }

    // Table actions
    lvBody.addEventListener('click', (e) => {
        const approve = e.target.closest('[data-approve]')?.getAttribute('data-approve');
        const reject = e.target.closest('[data-reject]')?.getAttribute('data-reject');
        const revert = e.target.closest('[data-revert]')?.getAttribute('data-revert');
        if (approve) openApprove('leave', approve, 'approve');
        else if (reject) openApprove('leave', reject, 'reject');
        else if (revert) openApprove('leave', revert, 'revert');
    });
    otBody.addEventListener('click', (e) => {
        const approve = e.target.closest('[data-approve]')?.getAttribute('data-approve');
        const reject = e.target.closest('[data-reject]')?.getAttribute('data-reject');
        const revert = e.target.closest('[data-revert]')?.getAttribute('data-revert');
        if (approve) openApprove('ot', approve, 'approve');
        else if (reject) openApprove('ot', reject, 'reject');
        else if (revert) openApprove('ot', revert, 'revert');
    });

    approveForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const { refType, refId, action } = Object.fromEntries(new FormData(approveForm).entries());
        if (refType === 'leave') {
            const item = leaveRows.find(r=>r.id===refId);
            if (item) item.status = action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Pending';
            renderLeaveTable(leaveRows);
        } else {
            const item = otRows.find(r=>r.id===refId);
            if (item) item.status = action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Pending';
            renderOTTable(otRows);
        }
        renderLOStats();
        approveModal.close();
        setTimeout(()=>alert(action==='approve' ? 'Request approved successfully.' : action==='reject' ? 'Request rejected.' : 'Request reverted to pending.'), 10);
    });

    // Rules save for Leave Credits
    document.getElementById('btnLcSave').addEventListener('click', () => {
        const emp = document.getElementById('lcEmp').value || 'Employee';
        alert(`Leave credit successfully updated for ${emp}.`);
    });

    // Report trigger for LO
    document.getElementById('btnLOReport').addEventListener('click', () => document.getElementById('reportModal').showModal());

    // Initial render for LO
    renderLeaveTable(leaveRows);
    renderOTTable(otRows);
    renderLOStats();
});


