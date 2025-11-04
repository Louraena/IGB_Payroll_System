document.addEventListener('DOMContentLoaded', () => {
    // Branding
    const logoImg = document.getElementById('brandLogo');
    const uploadLogo = document.getElementById('uploadLogo');
    const defaultLogoSvg = (
        `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#d4af37"/>
                    <stop offset="100%" stop-color="#f5d97a"/>
                </linearGradient>
            </defs>
            <rect rx="12" ry="12" width="120" height="120" fill="white" stroke="#e5e7eb"/>
            <rect x="10" y="10" width="100" height="100" rx="10" fill="url(#g)" opacity="0.15"/>
            <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="44" font-weight="800" fill="#d4af37">IGB</text>
        </svg>`
    );
    const defaultLogoDataUri = 'data:image/svg+xml;utf8,' + encodeURIComponent(defaultLogoSvg);

    // initialize default logo
    if (logoImg) logoImg.src = defaultLogoDataUri;

    uploadLogo?.addEventListener('change', (e) => {
        const file = e.target.files?.[0]; if (!file) return;
        const reader = new FileReader(); reader.onload = () => { logoImg.src = reader.result; }; reader.readAsDataURL(file);
    });
    document.getElementById('removeLogo').addEventListener('click', () => {
        logoImg.src = defaultLogoDataUri;
    });
    document.getElementById('brandSave').addEventListener('click', () => alert('Branding saved. Updates will reflect across the app.'));
    document.getElementById('brandReset').addEventListener('click', () => { logoImg.src = defaultLogoDataUri; alert('Branding reset to default.'); });
    document.getElementById('brandPreview').addEventListener('click', () => alert('Showing header preview…'));

    // Preferences
    document.getElementById('prefApply').addEventListener('click', () => alert('Preferences applied.'));
    document.getElementById('prefRestore').addEventListener('click', () => alert('Preferences restored to defaults.'));

    // Notifications
    document.getElementById('testEmail').addEventListener('click', () => alert('Test email sent.'));
    document.getElementById('testSms').addEventListener('click', () => alert('Test SMS sent.'));
    document.getElementById('notifSave').addEventListener('click', () => alert('Notification preferences saved.'));

    // Maintenance
    document.getElementById('dbOptimize').addEventListener('click', () => alert('Database optimization executed.'));
    document.getElementById('viewLogs').addEventListener('click', () => document.getElementById('logsModal').showModal());

    // Footer Actions
    document.getElementById('saveAll').addEventListener('click', () => alert('All settings saved successfully.'));
    document.getElementById('resetAll').addEventListener('click', () => confirm('Reset ALL settings to defaults?') && alert('All settings reset.'));
    document.getElementById('backupNow').addEventListener('click', () => alert('Backup created before applying changes.'));
});


