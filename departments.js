document.addEventListener('DOMContentLoaded', () => {
    // Helpers
    function getStore(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
    function setStore(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
    function byId(id) { return document.getElementById(id); }
    function openDialog(id) {
        const dlg = byId(id);
        if (!dlg) return;
        try {
            if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', 'true');
        } catch (_) {
            dlg.setAttribute('open', 'true');
        }
    }
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
    function purgeOld(key) {
        const now = Date.now();
        const list = getStore(key, []);
        const kept = list.filter(item => !item.archivedAt || (now - Number(item.archivedAt)) <= THIRTY_DAYS_MS);
        if (kept.length !== list.length) setStore(key, kept);
    }
    // randomUUID fallback
    if (!('crypto' in window) || typeof crypto.randomUUID !== 'function') {
        window.crypto = window.crypto || {};
        crypto.randomUUID = function () {
            const tpl = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';
            return tpl.replace(/[xy]/g, c => {
                const r = Math.random() * 16 | 0;
                const v = c === 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        };
    }

    // Elements
    const depPosSummaryBody = document.querySelector('#depPosSummary tbody');
    const shiftsSummaryBody = document.querySelector('#shiftsSummary tbody');
    const taxSummaryBody = document.querySelector('#taxSummary tbody');
    const benefitsSummaryBody = document.querySelector('#benefitsSummary tbody');
    const payrollSummary = document.getElementById('payrollSummary');

    // Data keys
    const KEYS = {
        depPos: 'configDepPos',
        shifts: 'configShifts',
        payroll: 'configPayroll',
        tax: 'configTaxTable',
        benefits: 'configBenefits'
    };

    // Seed minimal examples if empty
    if (!getStore(KEYS.depPos, null)) setStore(KEYS.depPos, [
        { id: crypto.randomUUID(), department: 'IT Department', position: 'Software Engineer', description: 'Developer team', salary: 45000 }
    ]);
    if (!getStore(KEYS.shifts, null)) setStore(KEYS.shifts, [
        { id: crypto.randomUUID(), name: 'Morning Shift', timeIn: '08:00', timeOut: '17:00', restDays: ['Sunday'], grace: 15 }
    ]);
    if (!getStore(KEYS.tax, null)) setStore(KEYS.tax, [
        { id: crypto.randomUUID(), from: 0, to: 10000, rate: 5, additional: 0 },
        { id: crypto.randomUUID(), from: 10001, to: 30000, rate: 10, additional: 500 }
    ]);
    if (!getStore(KEYS.benefits, null)) setStore(KEYS.benefits, [
        { id: crypto.randomUUID(), type: 'Allowance', category: 'Transportation', amount: 2000, taxable: false },
        { id: crypto.randomUUID(), type: 'Deduction', category: 'Late Penalty', amount: 200, taxable: true }
    ]);

    // Renderers (summary tables on page)
    function renderDepPosSummary() {
        purgeOld(KEYS.depPos);
        const rows = getStore(KEYS.depPos, []).filter(r => !r.archivedAt).map(r => `
            <tr>
                <td>${r.department}</td>
                <td>${r.position}</td>
                <td>${r.description || ''}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-deppos="${r.id}"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger" data-archive-deppos="${r.id}"><i class="fa-solid fa-box-archive"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
        depPosSummaryBody.innerHTML = rows || `<tr><td colspan="4" class="muted">No records</td></tr>`;
    }
    function renderShiftsSummary() {
        purgeOld(KEYS.shifts);
        const rows = getStore(KEYS.shifts, []).filter(r => !r.archivedAt).map(r => `
            <tr>
                <td>${r.name}</td>
                <td>${r.timeIn}</td>
                <td>${r.timeOut}</td>
                <td>${(r.restDays||[]).join(', ')}</td>
                <td>${r.grace} mins</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-shift="${r.id}"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger" data-archive-shift="${r.id}"><i class="fa-solid fa-box-archive"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
        shiftsSummaryBody.innerHTML = rows || `<tr><td colspan="6" class="muted">No records</td></tr>`;
    }
    function renderPayrollSummary() {
        const p = getStore(KEYS.payroll, null);
        if (!p) { payrollSummary.textContent = 'No payroll setup configured.'; return; }
        payrollSummary.textContent = `${p.payType} | ${p.cutoffStart || 'N/A'} – ${p.cutoffEnd || 'N/A'} | ${p.frequency} | ${p.rounding}`;
    }
    function renderTaxSummary() {
        purgeOld(KEYS.tax);
        const rows = getStore(KEYS.tax, []).filter(r => !r.archivedAt).map(r => `
            <tr>
                <td>₱${Number(r.from).toLocaleString()}</td>
                <td>₱${Number(r.to).toLocaleString()}</td>
                <td>${r.rate}%</td>
                <td>₱${Number(r.additional).toLocaleString()}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-tax="${r.id}"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger" data-archive-tax="${r.id}"><i class="fa-solid fa-box-archive"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
        taxSummaryBody.innerHTML = rows || `<tr><td colspan="5" class="muted">No records</td></tr>`;
    }
    function renderBenefitsSummary() {
        purgeOld(KEYS.benefits);
        const rows = getStore(KEYS.benefits, []).filter(r => !r.archivedAt).map(r => `
            <tr>
                <td>${r.type}</td>
                <td>${r.category}</td>
                <td>₱${Number(r.amount).toLocaleString()}</td>
                <td>${r.taxable ? '✅' : '❌'}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-benefit="${r.id}"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger" data-archive-benefit="${r.id}"><i class="fa-solid fa-box-archive"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
        benefitsSummaryBody.innerHTML = rows || `<tr><td colspan="5" class="muted">No records</td></tr>`;
    }

    function renderAll() {
        renderDepPosSummary();
        renderShiftsSummary();
        renderPayrollSummary();
        renderTaxSummary();
        renderBenefitsSummary();
    }

    // Manage buttons
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const manage = btn.getAttribute('data-manage');
        if (manage === 'depPos') { e.preventDefault(); renderDepPosModal(); openDialog('depPosModal'); }
        if (manage === 'shifts') { e.preventDefault(); renderShiftsModal(); openDialog('shiftsModal'); }
        if (manage === 'payroll') { e.preventDefault(); openDialog('payrollModal'); }
        if (manage === 'tax') { e.preventDefault(); renderTaxModal(); openDialog('taxModal'); }
        if (manage === 'benefits') { e.preventDefault(); renderBenefitsModal(); openDialog('benefitsModal'); }
    });

    // Department & Position modal logic
    const depPosTable = byId('depPosTable');
    function renderDepPosModal(filter = '') {
        purgeOld(KEYS.depPos);
        const items = getStore(KEYS.depPos, []).filter(i => !i.archivedAt).filter(i =>
            !filter || [i.department, i.position, i.description].join(' ').toLowerCase().includes(filter.toLowerCase())
        );
        depPosTable.innerHTML = items.map(r => `
            <tr>
                <td>${r.department}</td>
                <td>${r.position}</td>
                <td>${r.description || ''}</td>
                <td>₱${Number(r.salary).toLocaleString()}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-deppos="${r.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="btn btn-danger" data-archive-deppos="${r.id}"><i class="fa-solid fa-box-archive"></i> Archive</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }
    byId('depPosForm').addEventListener('click', (e) => {
        const add = e.target.closest('[data-add="depPos"]');
        if (add) {
            e.preventDefault();
            const f = byId('depPosEditForm');
            f.reset();
            f.querySelector('[data-title]').textContent = 'Add Department & Position';
            openDialog('depPosEditModal');
        }
    });
    byId('depPosForm').addEventListener('input', (e) => {
        const q = e.target.closest('[data-search="depPos"]');
        if (q) renderDepPosModal(q.value || '');
    });
    depPosTable.addEventListener('click', (e) => {
        const editId = e.target.closest('[data-edit-deppos]')?.getAttribute('data-edit-deppos');
        const archId = e.target.closest('[data-archive-deppos]')?.getAttribute('data-archive-deppos');
        if (editId) {
            const item = getStore(KEYS.depPos, []).find(x => x.id === editId);
            if (!item) return;
            const f = byId('depPosEditForm');
            f.department.value = item.department;
            f.position.value = item.position;
            f.description.value = item.description || '';
            f.salary.value = item.salary;
            f.id.value = item.id;
            f.querySelector('[data-title]').textContent = 'Edit Department & Position';
            openDialog('depPosEditModal');
        } else if (archId) {
            if (confirm('Archive this position? It will be permanently deleted after 30 days.')) {
                const list = getStore(KEYS.depPos, []).map(x => x.id===archId ? { ...x, archivedAt: Date.now() } : x);
                setStore(KEYS.depPos, list);
                renderDepPosModal();
                renderDepPosSummary();
            }
        }
    });
    byId('depPosEditForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const data = Object.fromEntries(new FormData(f).entries());
        if (!data.department || !data.position) return;
        const list = getStore(KEYS.depPos, []);
        if (data.id) {
            setStore(KEYS.depPos, list.map(x => x.id===data.id ? { ...x, department: data.department, position: data.position, description: data.description || '', salary: Number(data.salary||0) } : x));
        } else {
            list.unshift({ id: crypto.randomUUID(), department: data.department, position: data.position, description: data.description || '', salary: Number(data.salary||0) });
            setStore(KEYS.depPos, list);
        }
        byId('depPosEditModal').close();
        renderDepPosModal();
        renderDepPosSummary();
    });

    // Shifts modal logic
    const shiftsTable = byId('shiftsTable');
    function renderShiftsModal(filter = '') {
        purgeOld(KEYS.shifts);
        const items = getStore(KEYS.shifts, []).filter(i => !i.archivedAt).filter(i => !filter || JSON.stringify(i).toLowerCase().includes(filter.toLowerCase()));
        shiftsTable.innerHTML = items.map(r => `
            <tr>
                <td>${r.name}</td>
                <td>${r.timeIn}</td>
                <td>${r.timeOut}</td>
                <td>${(r.restDays||[]).join(', ')}</td>
                <td>${r.grace} mins</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-shift="${r.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="btn btn-danger" data-archive-shift="${r.id}"><i class="fa-solid fa-box-archive"></i> Archive</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }
    byId('shiftsForm').addEventListener('click', (e) => {
        const add = e.target.closest('[data-add="shift"]');
        if (add) {
            e.preventDefault();
            const f = byId('shiftEditForm');
            f.reset();
            f.querySelector('[data-title]').textContent = 'Add Shift Template';
            openDialog('shiftEditModal');
        }
    });
    byId('shiftsForm').addEventListener('input', (e) => {
        const q = e.target.closest('[data-search="shift"]');
        if (q) renderShiftsModal(q.value || '');
    });
    shiftsTable.addEventListener('click', (e) => {
        const editId = e.target.closest('[data-edit-shift]')?.getAttribute('data-edit-shift');
        const archId = e.target.closest('[data-archive-shift]')?.getAttribute('data-archive-shift');
        if (editId) {
            const item = getStore(KEYS.shifts, []).find(x => x.id === editId);
            if (!item) return;
            const f = byId('shiftEditForm');
            f.name.value = item.name;
            f.timeIn.value = item.timeIn;
            f.timeOut.value = item.timeOut;
            Array.from(f.restDays.options).forEach(o => o.selected = (item.restDays||[]).includes(o.value));
            f.grace.value = item.grace;
            f.id.value = item.id;
            f.querySelector('[data-title]').textContent = 'Edit Shift Template';
            openDialog('shiftEditModal');
        } else if (archId) {
            if (confirm('Archive this shift? It will be permanently deleted after 30 days.')) {
                const list = getStore(KEYS.shifts, []).map(x => x.id===archId ? { ...x, archivedAt: Date.now() } : x);
                setStore(KEYS.shifts, list);
                renderShiftsModal();
                renderShiftsSummary();
            }
        }
    });
    byId('shiftEditForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const data = Object.fromEntries(new FormData(f).entries());
        const rest = Array.from(f.restDays.selectedOptions).map(o => o.value);
        // Validate time out > time in (simple compare HH:MM)
        if (data.timeIn >= data.timeOut) { alert('Time Out must be later than Time In'); return; }
        const list = getStore(KEYS.shifts, []);
        const newItem = { id: data.id || crypto.randomUUID(), name: data.name, timeIn: data.timeIn, timeOut: data.timeOut, restDays: rest, grace: Number(data.grace||0) };
        if (data.id) {
            setStore(KEYS.shifts, list.map(x => x.id===data.id ? newItem : x));
        } else {
            list.unshift(newItem);
            setStore(KEYS.shifts, list);
        }
        byId('shiftEditModal').close();
        alert('Shift added successfully!');
        renderShiftsModal();
        renderShiftsSummary();
    });

    // Payroll modal logic
    byId('payrollForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget).entries());
        const payload = {
            payType: data.payType,
            cutoffStart: data.cutoffStart || null,
            cutoffEnd: data.cutoffEnd || null,
            frequency: data.frequency,
            rounding: data.rounding,
            autoGen: !!data.autoGen
        };
        setStore(KEYS.payroll, payload);
        byId('payrollModal').close();
        renderPayrollSummary();
    });

    // Tax modal logic
    const taxTable = byId('taxTable');
    function renderTaxModal() {
        purgeOld(KEYS.tax);
        const rows = getStore(KEYS.tax, []).filter(r => !r.archivedAt).map(r => `
            <tr>
                <td>₱${Number(r.from).toLocaleString()}</td>
                <td>₱${Number(r.to).toLocaleString()}</td>
                <td>${Number(r.rate)}</td>
                <td>₱${Number(r.additional).toLocaleString()}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-tax="${r.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="btn btn-danger" data-archive-tax="${r.id}"><i class="fa-solid fa-box-archive"></i> Archive</button>
                    </div>
                </td>
            </tr>
        `).join('');
        taxTable.innerHTML = rows || `<tr><td colspan="5" class="muted">No rules</td></tr>`;
    }
    byId('taxForm').addEventListener('click', (e) => {
        const add = e.target.closest('[data-add="tax"]');
        if (add) {
            e.preventDefault();
            const f = byId('taxEditForm');
            f.reset();
            f.querySelector('[data-title]').textContent = 'Add Tax Rule';
            openDialog('taxEditModal');
        }
    });
    taxTable.addEventListener('click', (e) => {
        const editId = e.target.closest('[data-edit-tax]')?.getAttribute('data-edit-tax');
        const archId = e.target.closest('[data-archive-tax]')?.getAttribute('data-archive-tax');
        if (editId) {
            const item = getStore(KEYS.tax, []).find(x => x.id === editId);
            if (!item) return;
            const f = byId('taxEditForm');
            f.from.value = item.from;
            f.to.value = item.to;
            f.rate.value = item.rate;
            f.additional.value = item.additional;
            f.id.value = item.id;
            f.querySelector('[data-title]').textContent = 'Edit Tax Rule';
            openDialog('taxEditModal');
        } else if (archId) {
            if (confirm('Archive this tax rule? It will be permanently deleted after 30 days.')) {
                const list = getStore(KEYS.tax, []).map(x => x.id===archId ? { ...x, archivedAt: Date.now() } : x);
                setStore(KEYS.tax, list);
                renderTaxModal();
                renderTaxSummary();
            }
        }
    });
    byId('taxEditForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget).entries());
        const list = getStore(KEYS.tax, []);
        const item = { id: data.id || crypto.randomUUID(), from: Number(data.from||0), to: Number(data.to||0), rate: Number(data.rate||0), additional: Number(data.additional||0) };
        if (item.to < item.from) { alert('Salary Range To must be >= From'); return; }
        if (data.id) {
            setStore(KEYS.tax, list.map(x => x.id===data.id ? item : x));
        } else {
            list.unshift(item);
            setStore(KEYS.tax, list);
        }
        byId('taxEditModal').close();
        renderTaxModal();
        renderTaxSummary();
    });

    // Benefits modal logic
    const benefitsTable = byId('benefitsTable');
    function renderBenefitsModal() {
        purgeOld(KEYS.benefits);
        const rows = getStore(KEYS.benefits, []).filter(r => !r.archivedAt).map(r => `
            <tr>
                <td>${r.type}</td>
                <td>${r.category}</td>
                <td>₱${Number(r.amount).toLocaleString()}</td>
                <td>${r.taxable ? '✅' : '❌'}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-edit-benefit="${r.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="btn btn-danger" data-archive-benefit="${r.id}"><i class="fa-solid fa-box-archive"></i> Archive</button>
                    </div>
                </td>
            </tr>
        `).join('');
        benefitsTable.innerHTML = rows || `<tr><td colspan="5" class="muted">No records</td></tr>`;
    }
    byId('benefitsForm').addEventListener('click', (e) => {
        const add = e.target.closest('[data-add="benefit"]');
        if (add) {
            e.preventDefault();
            const f = byId('benefitEditForm');
            f.reset();
            f.querySelector('[data-title]').textContent = 'Add Allowance/Deduction';
            openDialog('benefitEditModal');
        }
    });
    benefitsTable.addEventListener('click', (e) => {
        const editId = e.target.closest('[data-edit-benefit]')?.getAttribute('data-edit-benefit');
        const archId = e.target.closest('[data-archive-benefit]')?.getAttribute('data-archive-benefit');
        if (editId) {
            const item = getStore(KEYS.benefits, []).find(x => x.id === editId);
            if (!item) return;
            const f = byId('benefitEditForm');
            f.type.value = item.type;
            f.category.value = item.category;
            f.amount.value = item.amount;
            f.taxable.checked = !!item.taxable;
            f.id.value = item.id;
            f.querySelector('[data-title]').textContent = 'Edit Allowance/Deduction';
            openDialog('benefitEditModal');
        } else if (archId) {
            if (confirm('Archive this record? It will be permanently deleted after 30 days.')) {
                const list = getStore(KEYS.benefits, []).map(x => x.id===archId ? { ...x, archivedAt: Date.now() } : x);
                setStore(KEYS.benefits, list);
                renderBenefitsModal();
                renderBenefitsSummary();
            }
        }
    });
    byId('benefitEditForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget).entries());
        const list = getStore(KEYS.benefits, []);
        const item = { id: data.id || crypto.randomUUID(), type: data.type, category: data.category, amount: Number(data.amount||0), taxable: !!data.taxable };
        if (data.id) {
            setStore(KEYS.benefits, list.map(x => x.id===data.id ? item : x));
        } else {
            list.unshift(item);
            setStore(KEYS.benefits, list);
        }
        byId('benefitEditModal').close();
        renderBenefitsModal();
        renderBenefitsSummary();
    });

    // When dep/pos modal closes, update summary
    byId('depPosModal').addEventListener('close', renderDepPosSummary);
    byId('depPosModal').addEventListener('cancel', renderDepPosSummary);

    // Cancel buttons close parent dialog and do nothing else
    document.body.addEventListener('click', (e) => {
        const cancelBtn = e.target.closest('button[value="cancel"]');
        if (cancelBtn) {
            e.preventDefault();
            const dlg = cancelBtn.closest('dialog');
            dlg?.close();
        }
    });

    // Inline edit/delete from summary tables
    depPosSummaryBody.addEventListener('click', (e) => {
        const editId = e.target.closest('[data-edit-deppos]')?.getAttribute('data-edit-deppos');
        const archAny = e.target.closest('[data-archive-deppos]');
        if (editId || archAny) {
            byId('depPosModal').showModal();
            renderDepPosModal();
        }
    });
    shiftsSummaryBody.addEventListener('click', (e) => {
        const editId = e.target.closest('[data-edit-shift]')?.getAttribute('data-edit-shift');
        const archAny = e.target.closest('[data-archive-shift]');
        if (editId || archAny) {
            byId('shiftsModal').showModal();
            renderShiftsModal();
        }
    });
    taxSummaryBody.addEventListener('click', (e) => {
        const any = e.target.closest('[data-edit-tax], [data-archive-tax]');
        if (any) { byId('taxModal').showModal(); renderTaxModal(); }
    });
    benefitsSummaryBody.addEventListener('click', (e) => {
        const any = e.target.closest('[data-edit-benefit], [data-archive-benefit]');
        if (any) { byId('benefitsModal').showModal(); renderBenefitsModal(); }
    });

    renderAll();
});


