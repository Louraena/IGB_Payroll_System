document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const photoEl = document.getElementById('profilePhoto');
    const photoInput = document.getElementById('photoInput');
    const removePhotoBtn = document.getElementById('removePhotoBtn');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const resetProfileBtn = document.getElementById('resetProfileBtn');
    const fullNameEl = document.getElementById('fullName');
    const roleEl = document.getElementById('role');
    const emailEl = document.getElementById('email');
    const phoneEl = document.getElementById('phone');
    const usernameEl = document.getElementById('username');
    const lastLoginEl = document.getElementById('lastLogin');

    const newPwdEl = document.getElementById('newPwd');
    const currPwdEl = document.getElementById('currPwd');
    const confirmPwdEl = document.getElementById('confirmPwd');
    const strengthBar = document.getElementById('pwdStrength');
    const updatePwdBtn = document.getElementById('updatePwdBtn');

    const twofaToggle = document.getElementById('twofaToggle');
    const twofaStatus = document.getElementById('twofaStatus');
    const setup2FABtn = document.getElementById('setup2FABtn');
    const sessionsTable = document.getElementById('sessionsTable').querySelector('tbody');
    const logoutOthersBtn = document.getElementById('logoutOthersBtn');

    const themeToggle = document.getElementById('themeToggle');
    const dateFormatEl = document.getElementById('dateFormat');
    const timeFormatEl = document.getElementById('timeFormat');
    const notifEmailEl = document.getElementById('notifEmail');
    const notifSMSEl = document.getElementById('notifSMS');
    const notifPopupEl = document.getElementById('notifPopup');
    const languageEl = document.getElementById('language');
    const applyPrefsBtn = document.getElementById('applyPrefsBtn');
    const restoreDefaultsBtn = document.getElementById('restoreDefaultsBtn');

    const activityTable = document.getElementById('activityTable');
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    const exportPdfBtn = document.getElementById('exportPdfBtn');

    const saveAllBtn = document.getElementById('saveAllBtn');
    const deactivateBtn = document.getElementById('deactivateBtn');

    const otpModal = document.getElementById('otpModal');
    const otpInput = document.getElementById('otpInput');
    const confirmOtpBtn = document.getElementById('confirmOtpBtn');

    // Initial State
    const initialProfile = {
        photo: null,
        fullName: fullNameEl?.value || '',
        role: roleEl?.value || 'System Administrator',
        email: emailEl?.value || '',
        phone: phoneEl?.value || '',
        username: usernameEl?.value || '',
        lastLogin: lastLoginEl?.value || '',
    };

    // Avatar
    const getInitial = (name) => (name || 'Admin').trim().charAt(0).toUpperCase();
    function generateAvatarDataURL(letter) {
        const size = 140;
        const svg = `\n<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">\n  <defs>\n    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">\n      <stop offset="0%" stop-color="#d4af37"/>\n      <stop offset="100%" stop-color="#f5d97a"/>\n    </linearGradient>\n  </defs>\n  <circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="url(#g)"/>\n  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, Arial" font-size="64" font-weight="700" fill="#111827">${letter}</text>\n</svg>`;
        return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    }
    function setDefaultPhoto() {
        const letter = getInitial(fullNameEl.value);
        photoEl.src = generateAvatarDataURL(letter);
    }
    setDefaultPhoto();

    if (photoInput) {
        photoInput.addEventListener('change', () => {
            const file = photoInput.files && photoInput.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                photoEl.src = e.target.result;
                initialProfile.photo = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }
    removePhotoBtn?.addEventListener('click', () => {
        initialProfile.photo = null;
        setDefaultPhoto();
    });

    // Save / Reset Profile
    function triggerSecurityVerification(action, onPass) {
        if (!otpModal) { onPass?.(); return; }
        otpInput.value = '';
        otpModal.returnValue = '';
        otpModal.showModal();
        confirmOtpBtn.onclick = (ev) => {
            ev.preventDefault();
            const code = (otpInput.value || '').trim();
            if (code.length < 4) {
                otpInput.focus();
                return;
            }
            otpModal.close('ok');
            onPass?.();
        };
    }

    saveProfileBtn?.addEventListener('click', () => {
        triggerSecurityVerification('saveProfile', () => {
            alert('Profile changes saved. Verification will be sent via Email/SMS.');
        });
    });
    resetProfileBtn?.addEventListener('click', () => {
        fullNameEl.value = initialProfile.fullName;
        roleEl.value = initialProfile.role;
        emailEl.value = initialProfile.email;
        phoneEl.value = initialProfile.phone;
        usernameEl.value = initialProfile.username;
        lastLoginEl.value = initialProfile.lastLogin;
        if (initialProfile.photo) {
            photoEl.src = initialProfile.photo;
        } else {
            setDefaultPhoto();
        }
    });

    // Password strength
    function computeStrength(pwd) {
        let score = 0;
        if (!pwd) return 0;
        if (pwd.length >= 8) score += 1;
        if (/[A-Z]/.test(pwd)) score += 1;
        if (/[a-z]/.test(pwd)) score += 1;
        if (/\d/.test(pwd)) score += 1;
        if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
        return Math.min(score, 5);
    }
    function updateStrength() {
        const s = computeStrength(newPwdEl.value);
        const pct = (s / 5) * 100;
        strengthBar.style.width = pct + '%';
    }
    newPwdEl?.addEventListener('input', updateStrength);
    updatePwdBtn?.addEventListener('click', () => {
        if (!currPwdEl.value || !newPwdEl.value) {
            alert('Please fill in current and new password.');
            return;
        }
        if (newPwdEl.value !== confirmPwdEl.value) {
            alert('Passwords do not match.');
            return;
        }
        triggerSecurityVerification('updatePassword', () => {
            alert('Password updated successfully. 2FA may be required on next login.');
            currPwdEl.value = '';
            newPwdEl.value = '';
            confirmPwdEl.value = '';
            updateStrength();
        });
    });

    // 2FA
    function apply2FAState(on) {
        twofaStatus.classList.toggle('active', on);
        twofaStatus.classList.toggle('inactive', !on);
        twofaStatus.innerHTML = on ? '<span class="dot green"></span> 🟢 Active' : '<span class="dot red"></span> 🔴 Inactive';
        setup2FABtn.disabled = !on;
    }
    twofaToggle?.addEventListener('change', () => {
        const on = twofaToggle.checked;
        apply2FAState(on);
        if (on) {
            // Prompt to set up channels
            triggerSecurityVerification('enable2FA', () => {
                alert('2FA enabled. A setup link was sent to your Email/SMS.');
            });
        } else {
            triggerSecurityVerification('disable2FA', () => {
                alert('2FA disabled. This action is not recommended.');
            });
        }
    });
    setup2FABtn?.addEventListener('click', () => {
        alert('Choose your 2FA channel in the verification link sent to your Email/SMS.');
    });
    apply2FAState(false);

    // Sessions
    const mockSessions = [
        { device: 'Windows PC – Edge', location: 'Quezon City, PH', last: 'Oct 31, 2025 – 08:45 AM', status: 'Active (This device)' },
        { device: 'iPhone 14 – Safari', location: 'Makati, PH', last: 'Oct 30, 2025 – 06:10 PM', status: 'Active' },
        { device: 'MacBook – Chrome', location: 'Taguig, PH', last: 'Oct 29, 2025 – 09:03 AM', status: 'Active' },
    ];
    function renderSessions(list) {
        sessionsTable.innerHTML = '';
        list.forEach((s, idx) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${s.device}</td><td>${s.location}</td><td>${s.last}</td><td>${s.status}</td>`;
            sessionsTable.appendChild(tr);
        });
    }
    renderSessions(mockSessions);
    logoutOthersBtn?.addEventListener('click', () => {
        triggerSecurityVerification('logoutOthers', () => {
            const kept = mockSessions.filter(s => /This device/i.test(s.status));
            renderSessions(kept);
            alert('Other devices have been logged out.');
        });
    });

    // Preferences
    function loadPrefs() {
        try {
            const s = JSON.parse(localStorage.getItem('admin_prefs') || '{}');
            themeToggle.checked = !!s.darkMode;
            dateFormatEl.value = s.dateFmt || 'DD/MM/YYYY';
            timeFormatEl.value = s.timeFmt || '24-hour';
            notifEmailEl.checked = s.notifEmail ?? true;
            notifSMSEl.checked = s.notifSMS ?? true;
            notifPopupEl.checked = s.notifPopup ?? true;
            languageEl.value = s.lang || 'English (Philippines)';
            document.documentElement.dataset.theme = s.darkMode ? 'dark' : 'light';
        } catch {}
    }
    function savePrefs() {
        const s = {
            darkMode: !!themeToggle.checked,
            dateFmt: dateFormatEl.value || 'DD/MM/YYYY',
            timeFmt: timeFormatEl.value || '24-hour',
            notifEmail: !!notifEmailEl.checked,
            notifSMS: !!notifSMSEl.checked,
            notifPopup: !!notifPopupEl.checked,
            lang: languageEl.value || 'English (Philippines)'
        };
        localStorage.setItem('admin_prefs', JSON.stringify(s));
        document.documentElement.dataset.theme = s.darkMode ? 'dark' : 'light';
    }
    loadPrefs();
    applyPrefsBtn?.addEventListener('click', () => {
        triggerSecurityVerification('applyPrefs', () => {
            savePrefs();
            alert('Preferences applied and synced.');
        });
    });
    restoreDefaultsBtn?.addEventListener('click', () => {
        themeToggle.checked = false;
        dateFormatEl.value = 'DD/MM/YYYY';
        timeFormatEl.value = '24-hour';
        notifEmailEl.checked = true;
        notifSMSEl.checked = true;
        notifPopupEl.checked = true;
        languageEl.value = 'English (Philippines)';
    });

    // Activity export
    function exportTableToCSV(table, filename) {
        const rows = Array.from(table.querySelectorAll('tr')).map(tr => Array.from(tr.children).map(td => '"' + td.textContent.replace(/"/g, '""') + '"').join(','));
        const csv = rows.join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click();
        URL.revokeObjectURL(url);
    }
    exportCsvBtn?.addEventListener('click', () => exportTableToCSV(activityTable, 'admin-activity.csv'));
    exportPdfBtn?.addEventListener('click', () => {
        // Fallback to print as PDF
        const w = window.open('', '_blank');
        if (!w) return;
        w.document.write('<title>Admin Activity</title>');
        w.document.write('<link rel="stylesheet" href="styles.css">');
        w.document.write('<div style="padding:16px;">');
        w.document.write('<h3>Admin Activity Summary</h3>');
        w.document.write(activityTable.parentElement.innerHTML);
        w.document.write('</div>');
        w.document.close();
        w.focus();
        w.print();
    });

    // Footer actions
    saveAllBtn?.addEventListener('click', () => {
        triggerSecurityVerification('saveAll', () => {
            alert('All changes saved successfully.');
        });
    });
    deactivateBtn?.addEventListener('click', () => {
        triggerSecurityVerification('deactivate', () => {
            const confirmTxt = 'Your account will be deactivated. Continue?';
            if (confirm(confirmTxt)) {
                alert('Account deactivated. Contact system owner to reactivate.');
            }
        });
    });

    // ============================================
    // Review HR Decisions Functionality
    // ============================================
    
    // Tab switching for Review HR Decisions
    const reviewTabs = document.querySelectorAll('.tab[data-tab]');
    const reviewTabPanels = document.querySelectorAll('.tab-content');
    
    reviewTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            const targetPanelId = `tab${targetTab}`;
            
            // Update tab active state
            reviewTabs.forEach(t => t.classList.remove('is-active'));
            tab.classList.add('is-active');
            
            // Show/hide tab panels
            reviewTabPanels.forEach(panel => {
                if (panel.id === targetPanelId) {
                    panel.removeAttribute('hidden');
                    panel.classList.add('is-active');
                } else {
                    panel.setAttribute('hidden', '');
                    panel.classList.remove('is-active');
                }
            });
        });
    });

    // Handle Escalated Requests actions
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');
        const reviewItem = btn.closest('.review-item');
        
        if (!id || !reviewItem) return;

        // Escalated Requests actions
        if (action === 'approve-escalated') {
            triggerSecurityVerification('approveEscalated', () => {
                const response = prompt('Enter your response/notes for HR:');
                if (response !== null) {
                    reviewItem.style.opacity = '0.6';
                    reviewItem.querySelector('.review-item__header').innerHTML += '<span class="badge" style="background:#10b981; color:#065f46; margin-left:8px;">✅ Approved</span>';
                    alert(`Escalated request ${id} approved and response sent to HR.`);
                    // In production: Send response to HR via API
                }
            });
        }
        
        if (action === 'view-escalated') {
            alert(`Viewing full details for escalated request ${id}.\n\nIn production: This would open a detailed modal with complete information.`);
        }
        
        if (action === 'dismiss-escalated') {
            if (confirm('Return this request to HR without admin action?')) {
                reviewItem.style.opacity = '0.6';
                reviewItem.querySelector('.review-item__header').innerHTML += '<span class="badge" style="background:#6b7280; color:#fff; margin-left:8px;">📋 Returned</span>';
                alert(`Request ${id} returned to HR for further review.`);
                // In production: Notify HR via API
            }
        }

        // High-Value Requests actions
        if (action === 'approve-hv') {
            triggerSecurityVerification('approveHighValue', () => {
                const notes = prompt('Enter approval notes (optional):');
                reviewItem.style.opacity = '0.6';
                reviewItem.querySelector('.review-item__header').innerHTML += '<span class="badge" style="background:#10b981; color:#065f46; margin-left:8px;">✅ Final Approved</span>';
                alert(`High-value request ${id} has been final approved. Employee and HR have been notified.`);
                // In production: Update status in database, notify employee and HR
            });
        }
        
        if (action === 'reject-hv') {
            const reason = prompt('Enter rejection reason (required):');
            if (reason && reason.trim()) {
                triggerSecurityVerification('rejectHighValue', () => {
                    reviewItem.style.opacity = '0.6';
                    reviewItem.querySelector('.review-item__header').innerHTML += '<span class="badge" style="background:#ef4444; color:#7f1d1d; margin-left:8px;">❌ Rejected</span>';
                    alert(`High-value request ${id} has been rejected. Reason: ${reason}`);
                    // In production: Update status, notify employee and HR with reason
                });
            }
        }
        
        if (action === 'override-hr') {
            if (confirm('Override HR decision? This action will be logged.')) {
                triggerSecurityVerification('overrideHR', () => {
                    const actionType = confirm('Override with: OK = Approve, Cancel = Reject');
                    const newDecision = actionType ? 'Approved' : 'Rejected';
                    reviewItem.style.opacity = '0.6';
                    reviewItem.querySelector('.review-item__header').innerHTML += `<span class="badge" style="background:#7c3aed; color:#fff; margin-left:8px;">🔧 Override: ${newDecision}</span>`;
                    alert(`HR decision overridden. New decision: ${newDecision}. Action logged for audit.`);
                    // In production: Log override action, update status, notify HR and employee
                });
            }
        }
        
        if (action === 'request-info') {
            const infoRequest = prompt('What additional information do you need?');
            if (infoRequest && infoRequest.trim()) {
                alert(`Information request sent to HR for request ${id}.\n\nRequest: ${infoRequest}`);
                // In production: Send info request to HR via API
            }
        }

        // Override Decisions actions
        if (action === 'override-approve') {
            if (confirm('Override HR rejection and approve this request? This will be logged as a policy exception.')) {
                triggerSecurityVerification('overrideApprove', () => {
                    const exceptionReason = prompt('Enter policy exception reason (required for audit):');
                    if (exceptionReason && exceptionReason.trim()) {
                        reviewItem.style.opacity = '0.6';
                        reviewItem.querySelector('.review-item__header').innerHTML += '<span class="badge" style="background:#10b981; color:#065f46; margin-left:8px;">✅ Override Approved</span>';
                        alert(`HR rejection overridden. Request ${id} approved with policy exception.\n\nReason: ${exceptionReason}\n\nThis action has been logged for audit purposes.`);
                        // In production: Log exception, update status, notify employee and HR
                    }
                });
            }
        }
        
        if (action === 'maintain-rejection') {
            if (confirm('Maintain HR rejection? Employee will be notified of the final decision.')) {
                reviewItem.style.opacity = '0.6';
                reviewItem.querySelector('.review-item__header').innerHTML += '<span class="badge" style="background:#6b7280; color:#fff; margin-left:8px;">❌ Final Rejection Maintained</span>';
                alert(`HR rejection maintained for request ${id}. Employee has been notified.`);
                // In production: Notify employee of final rejection
            }
        }
        
        if (action === 'view-docs') {
            alert(`Viewing documentation for request ${id}.\n\nIn production: This would open a modal or new page displaying all related documentation.`);
        }
    });

    // Refresh Review button
    const refreshReviewBtn = document.getElementById('refreshReviewBtn');
    refreshReviewBtn?.addEventListener('click', () => {
        alert('Refreshing review requests...\n\nIn production: This would fetch latest requests from the server.');
        // In production: Reload data from API
    });

    // Mark All as Reviewed button
    const markAllReviewedBtn = document.getElementById('markAllReviewedBtn');
    markAllReviewedBtn?.addEventListener('click', () => {
        if (confirm('Mark all visible requests as reviewed? This will clear them from your pending review list.')) {
            document.querySelectorAll('.review-item').forEach(item => {
                item.style.opacity = '0.5';
            });
            alert('All requests marked as reviewed.');
            // In production: Update review status in database
        }
    });
});


