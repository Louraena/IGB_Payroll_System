document.addEventListener('DOMContentLoaded', () => {
    // Demo batch data
    let rows = [
        { id: 'EMP-001', name: 'Santos, Marie', dept: 'IT', basic: 25000, ot: 1500, deduct: 2000, gov: 1500, status: 'Pending' },
        { id: 'EMP-002', name: 'Cruz, John', dept: 'HR', basic: 22000, ot: 0, deduct: 1800, gov: 1400, status: 'Approved' }
    ];

    const payBody = document.querySelector('#payTable tbody');

    function peso(n) { return `₱${Number(n||0).toLocaleString(undefined,{maximumFractionDigits:0})}`; }
    function netOf(r) { return Number(r.basic)+Number(r.ot)-Number(r.deduct)-Number(r.gov); }

    function statusBadge(s) {
        if (s === 'Approved') return '<span class="badge success">✅ Approved</span>';
        if (s === 'Overridden') return '<span class="badge">🔵 Overridden</span>';
        return '<span class="badge cat-parttime">⏳ Pending</span>';
    }

    function renderTable() {
        payBody.innerHTML = rows.map(r => `
            <tr>
                <td class="emp-cell"><div class="emp-avatar">${r.name[0]}</div><div><div>${r.name}</div><div class="emp-meta">${r.id}</div></div></td>
                <td>${r.dept}</td>
                <td contenteditable data-edit="basic" data-id="${r.id}">${peso(r.basic)}</td>
                <td contenteditable data-edit="ot" data-id="${r.id}">${peso(r.ot)}</td>
                <td contenteditable data-edit="deduct" data-id="${r.id}">${peso(r.deduct)}</td>
                <td contenteditable data-edit="gov" data-id="${r.id}">${peso(r.gov)}</td>
                <td>${peso(netOf(r))}</td>
                <td>${statusBadge(r.status)}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="btn" data-adj="${r.id}">✏️ Edit</button>
                        ${r.status==='Approved' ? `<button class="btn" data-revert="${r.id}">🔄 Revert</button>` : `<button class="btn btn-danger" data-del="${r.id}">🗑 Delete</button>`}
                    </div>
                </td>
            </tr>
        `).join('');
        updateCards();
    }

    function updateCards() {
        const emp = rows.length;
        const gross = rows.reduce((s,r)=>s+Number(r.basic||0)+Number(r.ot||0),0);
        const deduct = rows.reduce((s,r)=>s+Number(r.deduct||0)+Number(r.gov||0),0);
        const net = rows.reduce((s,r)=>s+netOf(r),0);
        document.getElementById('pEmp').textContent = String(emp);
        document.getElementById('pGross').textContent = peso(gross);
        document.getElementById('pDeduct').textContent = peso(deduct);
        document.getElementById('pNet').textContent = peso(net);
        // Demo trend deltas
        document.getElementById('pEmpDelta').textContent = '(+0%)';
        document.getElementById('pGrossDelta').textContent = '(+0%)';
        document.getElementById('pDeductDelta').textContent = '(+0%)';
        document.getElementById('pNetDelta').textContent = '(+0%)';
    }

    // Inline edit parsing (strip ₱ and commas)
    payBody.addEventListener('blur', (e) => {
        const cell = e.target.closest('[data-edit]');
        if (!cell) return;
        const id = cell.getAttribute('data-id');
        const key = cell.getAttribute('data-edit');
        const val = Number(String(cell.textContent).replace(/[^0-9.]/g,''))||0;
        const row = rows.find(r=>r.id===id);
        if (row) { row[key] = val; renderTable(); }
    }, true);

    // Actions (adjust/revert/delete)
    payBody.addEventListener('click', (e) => {
        const adj = e.target.closest('[data-adj]')?.getAttribute('data-adj');
        const rev = e.target.closest('[data-revert]')?.getAttribute('data-revert');
        const del = e.target.closest('[data-del]')?.getAttribute('data-del');
        if (adj) {
            openAdj(adj);
        } else if (rev) {
            const r = rows.find(x=>x.id===rev); if (r) r.status='Pending'; renderTable(); alert('Batch reverted.');
        } else if (del) {
            rows = rows.filter(x=>x.id!==del); renderTable();
        }
    });

    // Generation
    const banner = document.getElementById('pgBanner');
    document.getElementById('btnGenerate').addEventListener('click', () => {
        const f = document.getElementById('pgFrom').value || '2025-10-16';
        const t = document.getElementById('pgTo').value || '2025-10-31';
        banner.textContent = `✅ Payroll successfully computed for ${f}–${t} (${rows.length} employees).`;
        banner.style.display = '';
        alert('Payroll batch successfully generated.');
    });
    document.getElementById('btnRecompute').addEventListener('click', () => alert('Recompute completed.'));
    document.getElementById('btnCancelBatch').addEventListener('click', () => { banner.style.display='none'; alert('Batch cancelled.'); });

    // Adjustment modal
    const adjModal = document.getElementById('adjModal');
    const adjForm = document.getElementById('adjForm');
    function openAdj(forId) {
        const list = document.getElementById('empList');
        list.innerHTML = rows.map(r=>`<option value="${r.name}">${r.id}</option>`).join('');
        adjForm.reset();
        adjModal.showModal();
        adjForm.dataset.forId = forId;
    }
    adjForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(adjForm).entries());
        const target = rows.find(r=>r.id === adjForm.dataset.forId) || rows[0];
        const amt = Number(data.amount||0);
        if (data.adjType === 'Addition') target.basic += amt; else target.deduct += amt;
        renderTable();
        adjModal.close();
        alert(`Payroll adjustment saved for ${data.employee}.`);
    });

    // Settings
    document.getElementById('btnSettings').addEventListener('click', () => document.getElementById('paySettings').showModal());

    // Review and Approval batches (demo)
    const batchList = document.getElementById('batchList');
    const batches = [
        { id: 'B1', label: 'HR • Oct 16–31', state: 'Pending' },
        { id: 'B2', label: 'IT • Oct 1–15', state: 'Approved' },
        { id: 'B3', label: 'Finance • Oct 16–31', state: 'Overridden' }
    ];
    function renderBatches(filter='Pending') {
        batchList.innerHTML = batches.filter(b=>b.state===filter).map(b=>
            `<div>Batch: ${b.label} — <strong>${b.state}</strong>
                <div style="display:inline-flex;gap:8px;margin-left:8px;">
                    ${filter==='Pending' ? '<button class="btn" data-bapprove>✅ Approve Final Payroll</button>' : ''}
                    ${filter!=='Overridden' ? '<button class="btn" data-boverride>🔄 Override Payroll</button>' : ''}
                    <button class="btn btn-danger" data-bdelete>🗑 Delete Batch</button>
                </div>
            </div>`
        ).join('') || '<div class="muted">No batches.</div>';
    }
    let currentBatchTab = 'Pending';
    renderBatches(currentBatchTab);
    document.getElementById('tabPending').addEventListener('click', ()=>{currentBatchTab='Pending';renderBatches('Pending');});
    document.getElementById('tabApproved').addEventListener('click', ()=>{currentBatchTab='Approved';renderBatches('Approved');});
    document.getElementById('tabOverridden').addEventListener('click', ()=>{currentBatchTab='Overridden';renderBatches('Overridden');});

    batchList.addEventListener('click', (e) => {
        if (e.target.closest('[data-bapprove]')) { alert('Payroll finalized successfully.'); }
        else if (e.target.closest('[data-boverride]')) { alert('Batch overridden.'); }
        else if (e.target.closest('[data-bdelete]')) { alert('Batch deleted.'); }
    });

    // Special pay
    const yearSel = document.getElementById('spYear');
    const nowYear = new Date().getFullYear();
    for (let y=nowYear; y>=nowYear-5; y--) {
        const o = document.createElement('option'); o.textContent = String(y); yearSel.appendChild(o);
    }
    document.getElementById('btnGenerateSpecial').addEventListener('click', () => {
        const tbl = document.getElementById('spPreview');
        const body = tbl.querySelector('tbody');
        body.innerHTML = rows.map(r=>`<tr><td>${r.name}</td><td>${peso((r.basic||0)/12)}</td></tr>`).join('');
        tbl.style.display = '';
        alert('13th Month Pay generated for '+rows.length+' employees.');
    });

    // Export buttons
    document.getElementById('btnExportBank').addEventListener('click', ()=>alert('Payroll export ready for download.'));
    document.getElementById('btnExportPdf').addEventListener('click', ()=>alert('Payroll summary PDF ready.'));
    document.getElementById('btnExportExcel').addEventListener('click', ()=>alert('Payroll detailed Excel ready.'));
    document.getElementById('btnExportSummary').addEventListener('click', ()=>alert('Exporting payroll summary…'));

    // Initial render
    renderTable();
});


