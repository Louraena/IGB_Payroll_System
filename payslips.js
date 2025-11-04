document.addEventListener('DOMContentLoaded', () => {
    // Tabs for import panels
    const tabEmp = document.getElementById('tabEmp');
    const tabLogs = document.getElementById('tabLogs');
    const tabPayroll = document.getElementById('tabPayroll');
    const panelEmp = document.getElementById('panelEmp');
    const panelLogs = document.getElementById('panelLogs');
    const panelPayroll = document.getElementById('panelPayroll');
    function showPanel(which) {
        const s = (id, on) => document.getElementById(id).setAttribute('aria-selected', String(on));
        panelEmp.style.display = which==='emp' ? '' : 'none';
        panelLogs.style.display = which==='logs' ? '' : 'none';
        panelPayroll.style.display = which==='pay' ? '' : 'none';
        s('tabEmp', which==='emp'); s('tabLogs', which==='logs'); s('tabPayroll', which==='pay');
    }
    tabEmp.addEventListener('click', () => showPanel('emp'));
    tabLogs.addEventListener('click', () => showPanel('logs'));
    tabPayroll.addEventListener('click', () => showPanel('pay'));

    // Employee Import demo
    const empPreview = document.getElementById('empPreview');
    const empBody = empPreview.querySelector('tbody');
    document.getElementById('empImport').addEventListener('click', () => {
        empPreview.style.display = '';
        empBody.innerHTML = `<tr><td>EMP-001</td><td>Santos, Marie</td><td>IT</td><td>OK</td></tr>`
            + `<tr><td>EMP-002</td><td>Cruz, John</td><td>HR</td><td>Duplicate</td></tr>`;
        setTimeout(()=>alert('Employee data successfully imported (35 records).\nSome employees already exist — skipped duplicates.'), 10);
    });
    document.getElementById('empCancel').addEventListener('click', () => { empPreview.style.display='none'; empBody.innerHTML=''; });

    // Logs Import demo
    const logsBody = document.getElementById('logsPreview').querySelector('tbody');
    document.getElementById('logsImport').addEventListener('click', () => {
        logsBody.innerHTML = `<tr><td>EMP-001</td><td>2025-10-31</td><td>08:05</td><td>17:00</td><td>OK</td></tr>`;
        alert('Biometric logs imported successfully.');
    });
    document.getElementById('logsDraft').addEventListener('click', () => alert('Draft saved.'));

    // Payroll history import demo
    document.getElementById('pyImport').addEventListener('click', () => alert('Old payroll data merged into 2024 records.'));

    // Export tools
    document.getElementById('exPayroll').addEventListener('click', () => alert('Payroll summary exported successfully as Payroll_Oct2025.xlsx.'));
    document.getElementById('exBank').addEventListener('click', () => alert('Bank remittance CSV generated.'));
    document.getElementById('exGov').addEventListener('click', () => alert('Government reports ready for download.'));
    document.getElementById('exLogs').addEventListener('click', () => alert('Attendance logs export queued.'));

    // Backup & Restore
    const bkList = document.getElementById('bkList');
    function addBackupItem(name, status) {
        const li = document.createElement('li');
        li.textContent = `${name} — ${status}`;
        bkList.prepend(li);
    }
    function doBackup(progressEl, textEl) {
        let p = 0; textEl.textContent = 'Creating backup…';
        const t = setInterval(()=>{ p+=10; progressEl.style.width = `${p}%`; if (p>=100){ clearInterval(t); textEl.textContent='Backup complete'; addBackupItem(new Date().toISOString().replace(/[:T]/g,'_').slice(0,16)+'.zip','✅ Successful'); alert('System backup created successfully.'); } }, 100);
    }
    document.getElementById('bkNow').addEventListener('click', () => doBackup(document.getElementById('bkProgressBar'), document.getElementById('bkProgressText')));
    document.getElementById('bkNow2').addEventListener('click', () => doBackup(document.getElementById('bkProgressBar'), document.getElementById('bkProgressText')));
    document.getElementById('bkRestore').addEventListener('click', () => document.getElementById('restoreModal').showModal());
    document.getElementById('bkRestore2').addEventListener('click', () => document.getElementById('restoreModal').showModal());
    document.getElementById('bkFolder').addEventListener('click', () => alert('Opening backup folder…'));
    document.getElementById('bkFolder2').addEventListener('click', () => alert('Opening backup folder…'));
    document.getElementById('btnBackupNow').addEventListener('click', () => doBackup(document.getElementById('bkProgressBar'), document.getElementById('bkProgressText')));
    document.getElementById('btnRestore').addEventListener('click', () => document.getElementById('restoreModal').showModal());

    // Restore modal submit
    document.getElementById('restoreForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!confirm('Restore will overwrite existing data — proceed?')) return;
        alert('Restore started…');
        document.getElementById('restoreModal').close();
    });

    // Audit trail demo
    const auditBody = document.getElementById('auditTable').querySelector('tbody');
    const auditRows = [
        ['2025-10-31 09:23','Admin01','Administrator','Updated Payroll','Payroll Module','5 records affected'],
        ['2025-10-30 16:12','HR05','HR Officer','Approved Leave','Attendance','Leave ID #221']
    ];
    auditBody.innerHTML = auditRows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
    document.getElementById('auExport').addEventListener('click', () => alert('Audit log exported successfully.'));

    // Login history demo
    const loginBody = document.getElementById('loginTable').querySelector('tbody');
    loginBody.innerHTML = `
        <tr><td>Admin01</td><td>192.168.1.5</td><td>Chrome / Windows</td><td>08:00 AM</td><td>05:00 PM</td><td>✅ Success</td></tr>
        <tr><td>HR05</td><td>192.168.1.23</td><td>Edge / Windows</td><td>08:15 AM</td><td>–</td><td>⏳ Active Session</td></tr>
    `;
    document.getElementById('btnLoginReport').addEventListener('click', () => alert('Opening detailed login report…'));

    // Session settings
    document.getElementById('sessSave').addEventListener('click', () => alert('Session settings updated successfully.'));

    // Compliance report
    document.getElementById('dpExport').addEventListener('click', () => alert('Compliance report exported.'));
});


