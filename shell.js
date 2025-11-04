document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');
    const appShell = document.querySelector('.app-shell');
    const links = Array.from(document.querySelectorAll('.sidebar__nav .nav__item'));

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
        link.addEventListener('click', () => {
            if (window.innerWidth <= 720 && sidebar.classList.contains('is-open')) {
                sidebar.classList.remove('is-open');
                menuToggle?.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('menu-open');
            }
        });
    });

    window.addEventListener('resize', () => {
        const isPhone = window.innerWidth <= 720;
        if (isPhone) {
            appShell.classList.remove('is-collapsed');
        } else {
            document.body.classList.remove('menu-open');
            sidebar.classList.remove('is-open');
        }
    });

    // Generic dropdown controller: toggles .is-open on .dropdown, hides on outside/Esc
    document.addEventListener('click', (e) => {
        const anyOpen = document.querySelectorAll('.dropdown.is-open');
        const toggle = e.target.closest('.dropdown > :not(.dropdown-menu)');
        const root = toggle?.closest('.dropdown');
        if (root) {
            // Close others first
            anyOpen.forEach(d => { if (d !== root) d.classList.remove('is-open'); });
            root.classList.toggle('is-open');
            return;
        }
        // Click outside closes all
        if (!e.target.closest('.dropdown')) {
            anyOpen.forEach(d => d.classList.remove('is-open'));
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.dropdown.is-open').forEach(d => d.classList.remove('is-open'));
        }
    });
});


