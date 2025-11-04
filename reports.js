document.addEventListener('DOMContentLoaded', () => {
    // Helpers
    const peso = n => `₱${Number(n||0).toLocaleString()}`;

    // Summary cards demo values
    function updateSummary() {
        document.getElementById('rPayCost').textContent = peso(2450000);
        document.getElementById('rEmp').textContent = '125';
        document.getElementById('rOT').textContent = '356 hrs';
        document.getElementById('rLeaves').textContent = '42';
        document.getElementById('rPayCostDelta').textContent = '↑ +2.3%';
        document.getElementById('rEmpDelta').textContent = '↑ +1.0%';
        document.getElementById('rOTDelta').textContent = '↓ -0.5%';
        document.getElementById('rLeavesDelta').textContent = '↑ +3.1%';
    }

    // Tabs handling
    const tabs = [
        ['tPayroll','pPayroll'],
        ['tPayslip','pPayslip'],
        ['tLeaveOT','pLeaveOT'],
        ['tTax','pTax'],
        ['tAttend','pAttend'],
        ['tCost','pCost']
    ];
    tabs.forEach(([btnId,panelId]) => {
        document.getElementById(btnId).addEventListener('click', () => {
            tabs.forEach(([b,p]) => {
                document.getElementById(b).setAttribute('aria-selected', String(b===btnId));
                document.getElementById(p).style.display = p===panelId ? '' : 'none';
            });
        });
    });

    // Payroll table
    const payBody = document.querySelector('#tblPayroll tbody');
    const payFooter = document.getElementById('payrollFooter');
    const payrollRows = [
        ['Santos, Marie','IT',25000,3000,1500,20500,'✅ Released'],
        ['Cruz, John','HR',22000,2500,1200,18300,'✅ Released']
    ];
    function renderPayroll() {
        payBody.innerHTML = payrollRows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${peso(r[2])}</td><td>${peso(r[3])}</td><td>${peso(r[4])}</td><td>${peso(r[5])}</td><td>${r[6]}</td></tr>`).join('');
        const gross = payrollRows.reduce((s,r)=>s+Number(r[2]||0),0);
        const ded = payrollRows.reduce((s,r)=>s+Number(r[3]||0),0);
        const net = payrollRows.reduce((s,r)=>s+Number(r[5]||0),0);
        payFooter.textContent = `Totals: Gross ${peso(gross)} • Deductions ${peso(ded)} • Net ${peso(net)}`;
    }

    // Payslip tab
    document.getElementById('psGenerate').addEventListener('click', () => {
        const box = document.getElementById('psPreviews');
        box.innerHTML = `
            <div>-------------------------------------</div>
            <div>Employee: Marie Santos</div>
            <div>Cutoff: Oct 16–31, 2025</div>
            <div>Gross Pay: ₱25,000</div>
            <div>Deductions: ₱3,000</div>
            <div>Net Pay: ₱22,000</div>
            <div>-------------------------------------</div>
        `;
        alert('Payslips generated successfully for 125 employees.');
    });
    document.getElementById('psDownloadAll').addEventListener('click', () => alert('Downloading all payslips as ZIP…'));

    // Leave & OT tab
    const loBody = document.querySelector('#tblLeaveOT tbody');
    const loFooter = document.getElementById('loFooter');
    const loRows = [
        ['Dela Cruz, Jane','Sick Leave',2,0,'Oct 20–21','✅ Approved'],
        ['Villanueva, Mark','Vacation',1,3,'Oct 22','✅ Approved']
    ];
    function renderLeaveOT() {
        loBody.innerHTML = loRows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
        const totalDays = loRows.reduce((s,r)=>s+Number(r[2]||0),0);
        const totalOT = loRows.reduce((s,r)=>s+Number(r[3]||0),0);
        loFooter.textContent = `Totals: Leave Days ${totalDays} • OT Hours ${totalOT}`;
    }
    document.getElementById('loExportPdf').addEventListener('click', () => alert('Leave & OT PDF exported.'));
    document.getElementById('loExportXls').addEventListener('click', () => alert('Leave & OT Excel exported.'));

    // Tax & Remittance tab
    const taxBody = document.querySelector('#tblTax tbody');
    const taxFooter = document.getElementById('taxFooter');
    const taxRows = [
        ['Santos, Marie',600,450,100,1200],
        ['Cruz, John',500,400,100,1100]
    ];
    function renderTax() {
        taxBody.innerHTML = taxRows.map(r=>{
            const total = r[1]+r[2]+r[3]+r[4];
            return `<tr><td>${r[0]}</td><td>${peso(r[1])}</td><td>${peso(r[2])}</td><td>${peso(r[3])}</td><td>${peso(r[4])}</td><td>${peso(total)}</td></tr>`;
        }).join('');
        const totalAll = taxRows.reduce((s,r)=>s+r[1]+r[2]+r[3]+r[4],0);
        taxFooter.textContent = `Total Contributions: ${peso(totalAll)} for October 2025`;
    }
    document.getElementById('taxGen').addEventListener('click', () => { renderTax(); alert('Report generated successfully.'); });
    document.getElementById('taxExport').addEventListener('click', () => alert('Export ready for upload.'));

    // Attendance tab
    const attBody = document.querySelector('#tblAttend tbody');
    const attRows = [
        ['Santos, Marie',22,21,1,2,0,4],
        ['Cruz, John',22,20,2,1,1,2]
    ];
    function renderAttend() {
        attBody.innerHTML = attRows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
    }
    document.getElementById('attExportPdf').addEventListener('click', ()=>alert('Attendance summary exported successfully.'));
    document.getElementById('attExportXls').addEventListener('click', ()=>alert('Attendance Excel exported.'));
    document.getElementById('attExportCsv').addEventListener('click', ()=>alert('Attendance CSV exported.'));

    // Cost Analysis tab
    const costBody = document.querySelector('#tblCost tbody');
    const costRows = [
        ['IT','₱520,000','₱25,000','₱22,000'],
        ['HR','₱410,000','₱10,000','₱18,500'],
        ['Finance','₱380,000','₱8,000','₱19,000']
    ];
    function renderCost() { costBody.innerHTML = costRows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join(''); }
    document.getElementById('chartCustomize').addEventListener('click', ()=>alert('Customize chart…'));
    document.getElementById('chartExportImg').addEventListener('click', ()=>alert('Data visualization saved to Reports_Chart.png.'));
    document.getElementById('chartDownloadPdf').addEventListener('click', ()=>alert('Download PDF started.'));

    // Global filters actions
    document.getElementById('rGenerate').addEventListener('click', () => { updateSummary(); alert('Report generated successfully.'); });
    document.getElementById('rDownload').addEventListener('click', () => alert('Export ready for download.'));

    // Export center actions
    document.getElementById('ecPayroll').addEventListener('click', ()=>alert('Payroll report successfully exported.'));
    document.getElementById('ecPayslips').addEventListener('click', ()=>alert('Payslips ZIP prepared.'));
    document.getElementById('ecLogs').addEventListener('click', ()=>alert('Attendance logs export queued.'));
    document.getElementById('ecCost').addEventListener('click', ()=>alert('Cost analysis exported.'));

    // Initial renders
    updateSummary();
    renderPayroll();
    renderLeaveOT();
    renderTax();
    renderAttend();
    renderCost();
});


