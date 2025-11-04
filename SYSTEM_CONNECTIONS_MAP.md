# IGB PAYROLL SYSTEM - COMPREHENSIVE FILE CONNECTIONS MAP

## Overview
This document maps all file connections, request flows, and functional relationships across the IGB Payroll System. It covers navigation links, data flows, modal interactions, and user role connections.

---

## 1. ENTRY POINT & AUTHENTICATION

### `login.html`
**Purpose**: Entry point for all users
**Connections**:
- → `index.html` (Admin Dashboard) - "LOG IN as Admin" button
- → `index.HR.html` (HR Dashboard) - "LOG IN as HR" button  
- → `index_employee.html` (Employee Dashboard) - "LOG IN as Employee" button

---

## 2. ADMIN ROLE CONNECTIONS

### `index.html` (Admin Dashboard)
**Navigation Links**:
- → `employees.html` - Employee Management
- → `departments.html` - Department Configuration
- → `attendance.html` - Attendance Management
- → `payroll.html` - Payroll Management
- → `payslips.html` - Payslips & Remittances
- → `reports.html` - Reports & Analytics
- → `usermanagement.html` - User Management
- → `settings.html` - System Settings
- → `admin_notification.html` - Notifications & Announcements
- → `admin.profile.html` - Admin Profile
- → `login.html` - Logout

**Functionality**: Overview dashboard with quick stats, notifications, and shortcuts

---

### `admin.profile.html`
**Connections**:
- → `index.html` - Back to Dashboard
- → `admin_notification.html` - Notifications

**LocalStorage Keys**:
- `admin_prefs` - Admin preferences

**Functionality**:
- Personal information management
- Security settings (password, 2FA, sessions)
- **Escalated Requests Tab**: Review HR decisions that need admin override
- **High-Value Requests Tab**: Review high-value HR decisions
- **Override Decisions Tab**: Admin can override HR approvals/rejections

---

### `employees.html` (Admin Employee Management)
**Navigation**: Same as Admin Dashboard sidebar
**Modal Connections**:
- `empModal` - Add/Edit Employee (opens via "Add Employee" or "Edit" button)
- `docsListModal` - View Employee Documents (opens via "View Documents" button)
- `qrModal` - Generate QR Code for Employee (opens via "Generate QR" button)
- `credModal` - Edit Employee Credentials (opens via "Edit Credentials" button)

**LocalStorage Keys** (via `employees.js`):
- `employees` - Employee list

**Functionality**: CRUD operations for employees, document viewing, QR generation

---

### `departments.html` (System Configuration)
**Navigation**: Same as Admin Dashboard sidebar
**Modal Connections**:
- `depPosModal` - Manage Departments & Positions (opens via "Manage" button)
  - `depPosEditModal` - Add/Edit Department & Position (sub-modal)
- `shiftsModal` - Manage Shift Templates (opens via "Manage" button)
  - `shiftEditModal` - Add/Edit Shift Template (sub-modal)
- `payrollModal` - Payroll Setup Configuration
- `taxModal` - Tax & Government Tables Management
  - `taxEditModal` - Add/Edit Tax Rule (sub-modal)
- `benefitsModal` - Allowance & Deduction Management
  - `benefitEditModal` - Add/Edit Allowance/Deduction (sub-modal)

**LocalStorage Keys** (via `departments.js`):
- `configDepPos` - Departments & Positions
- `configShifts` - Shift Templates
- `configPayroll` - Payroll Configuration
- `configTaxTable` - Tax Rules
- `configBenefits` - Allowances & Deductions

**Functionality**: System-wide configuration for departments, positions, shifts, payroll rules, tax tables, and benefits

---

### `attendance.html` (Admin Attendance Management)
**Navigation**: Same as Admin Dashboard sidebar
**Modal Connections**:
- `manualModal` - Add Manual Attendance Record (opens via "Add Manual Record" button)
- `importModal` - Import Biometric Logs (opens via "Import Logs" button)
- `reportModal` - Generate Attendance Report (opens via "Generate Report" button)
- `approveModal` - Approve/Reject Leave/Overtime Requests

**LocalStorage Keys** (via `attendance.js`):
- `attGrace` - Grace period for late computation

**Tabs**:
- **Leave Requests Tab**: Manage leave requests (approve/reject/revert)
- **Overtime Requests Tab**: Manage overtime requests (approve/reject/revert)

**Functionality**: 
- View/manage attendance logs
- Import attendance data
- Manual attendance entry
- Leave and overtime request management
- Generate attendance reports

---

### `payroll.html` (Admin Payroll Management)
**Navigation**: Same as Admin Dashboard sidebar
**Functionality**:
- Select cutoff period, department, payroll type
- Generate payroll
- View payroll details table
- Manage deductions/contributions
- Review and approve payroll

---

### `payslips.html` (Import/Export & Security)
**Navigation**: Same as Admin Dashboard sidebar
**Modal Connections**:
- `restoreModal` - Restore Backup

**Tabs**:
- **Employee Data Tab** (`panelEmp`): Import employee data
- **Attendance Logs Tab** (`panelLogs`): Import attendance logs
- **Payroll Data Tab** (`panelPayroll`): Import payroll history

**Functionality**:
- Import employees, attendance logs, payroll data
- Export payroll summaries, bank remittances, government reports, attendance logs
- Backup & restore system data
- Audit trail viewing
- Login history
- Session & timeout settings

---

### `reports.html` (Admin Reports)
**Navigation**: Same as Admin Dashboard sidebar
**Tabs**:
- **Payroll Summary Tab** (`pPayroll`)
- **Payslip Tab** (`pPayslip`)
- **Leave & Overtime Tab** (`pLeaveOT`)
- **Tax & Remittance Tab** (`pTax`)
- **Attendance Tab** (`pAttend`)
- **Cost Analysis Tab** (`pCost`)

**Functionality**: Generate and export various reports (PDF, Excel, CSV)

---

### `usermanagement.html`
**Navigation**: Same as Admin Dashboard sidebar
**Modal Connections**:
- `userModal` - Add/Edit User (opens via "Add User" button or "Edit" action)

**LocalStorage Keys** (via `usermanagement.js`):
- `users` - User list

**Functionality**: Add, edit, activate/deactivate users; assign roles; reset passwords; view activity log

---

### `settings.html` (System Settings)
**Navigation**: Same as Admin Dashboard sidebar
**Modal Connections**:
- `logsModal` - View System Error Logs (opens via "View Logs" button)

**Functionality**:
- Company profile & branding
- System preferences (date format, currency, timezone, theme)
- Notification settings
- System maintenance & updates

---

### `admin_notification.html`
**Navigation**: Same as Admin Dashboard sidebar
**Functionality**:
- Create and publish announcements (to all users or specific departments)
- Private chat interface with contacts (Admin, HR, Employees)
- Search users for chat

---

## 3. HR ROLE CONNECTIONS

### `index.HR.html` (HR Dashboard)
**Navigation Links**:
- → `HR_employees.html` - Employee Management
- → `HR_attendance.html` - Attendance Management
- → `HR_shift.html` - Shift & Schedule Management
- → `HR_leave.html` - Leave & Overtime Requests
- → `HR_payroll.html` - Payroll Processing
- → `HR_payslips.html` - Payslips & Remittances
- → `HR_reports.html` - Reports
- → `HR_coordination.html` - Coordination & Communication
- → `HR_settings.html` - Settings
- → `HR_notification.html` - Notifications
- → `HR_profile.html` - HR Profile
- → `login.html` - Logout

**Dynamic Data Updates** (via JavaScript):
- Polls `localStorage` for pending request counts:
- `profileUpdateRequests` - Pending profile update requests
- `employeeDocuments` - Pending document verification
- `leaveRequests` - Pending leave requests
- `overtimeRequests` - Pending overtime requests
- `timeAdjustments` - Pending time adjustment requests

**Updates every 30 seconds and on `storage` events**

---

### `HR_profile.html`
**Connections**:
- → `index.HR.html` - Back to Dashboard
- → `HR_notification.html` - Notifications

**Modal Connections**:
- `logModal` - View Full Activity Log (opens via "View Full Log" button)

**Functionality**:
- Personal information management
- Account security (password, 2FA, login devices)
- Preferences
- Mini activity log (with option to view full log)

---

### `HR_employees.html`
**Navigation**: Same as HR Dashboard sidebar
**Tabs**:
- **Employee List Tab**: View/edit employee list
  - `empModal` - Add/Edit Employee (opens via "Add Employee" or "Edit" button)
- **Profile Update Requests Tab**: Manage profile update requests from employees
  - `viewUpdateModal` - View Update Request Details (opens via "View" button)
  - `requestMoreInfoModal` - Request More Info from Employee (opens via "Request More Info" button)
  - Actions: Approve, Reject, Request More Info
- **Document Verification Tab**: Verify employee documents
  - `docVerificationModal` - View Document Details (opens via "View" button)
  - Actions: Verify, Reject, Request Replacement

**LocalStorage Keys**:
- `profileUpdateRequests` - Profile update requests from employees
- `employeeDocuments` - Employee documents pending verification

**Functionality**: 
- Employee CRUD operations
- Review and approve/reject profile update requests
- Verify employee documents

---

### `HR_attendance.html`
**Navigation**: Same as HR Dashboard sidebar
**Modal Connections**:
- `timeAdjModal` - View Time Adjustment Request (opens via "View" button in Time Adjustments tab)

**Tabs**:
- **DTR Summary Tab**: View attendance summary
- **Time Adjustments Tab**: Manage time adjustment requests from employees
  - Actions: View, Approve, Reject, Request More Info
- **Reports Tab**: Generate attendance reports

**LocalStorage Keys**:
- `timeAdjustments` - Time adjustment requests from employees

**Functionality**:
- QR attendance scanner (simulation)
- View attendance logs
- Manage time adjustment requests
- Generate attendance reports

---

### `HR_shift.html`
**Navigation**: Same as HR Dashboard sidebar
**Modal Connections**:
- `tmplModal` - Add New Shift Template (opens via "Add New Shift Template" button)

**Functionality**:
- Shift Template Manager (create/edit/delete shift templates)
- Employee Schedule Assignment (weekly schedule planner)
- Shift Calendar (visual calendar)
- Shift swap requests management
- Schedule rotations configuration
- Import/export schedules
- Generate schedule reports

---

### `HR_leave.html`
**Navigation**: Same as HR Dashboard sidebar
**Modal Connections**:
- `requestModal` - View Leave/Overtime Request Details (opens via "View" button)

**Tabs**:
- **Leave Requests Tab**: Manage leave requests
- **Overtime Requests Tab**: Manage overtime requests

**Filters**:
- Employee
- Department
- Date range
- Request type
- Status

**Actions per Request**:
- View - Opens `requestModal` with request details and HR remarks field
- Approve - Approve the request
- Reject - Reject the request
- Return - Return request to employee (for revisions)

**LocalStorage Keys**:
- `leaveRequests` - Leave requests from employees
- `overtimeRequests` - Overtime requests from employees

**Functionality**: Review and approve/reject leave and overtime requests

---

### `HR_payroll.html`
**Navigation**: Same as HR Dashboard sidebar
**Functionality**:
- Select payroll period, department, type, mode
- Compute payroll
- View summary and review table
- Manual deductions/contributions
- 13th month/bonuses
- Approve payroll
- Release to bank

---

### `HR_payslips.html`
**Navigation**: Same as HR Dashboard sidebar
**Modal Connections**:
- Settings dropdown menu (remittance templates, form settings)

**Functionality**:
- Generate batch payslips
- View individual payslip
- Government contributions reports (SSS, PhilHealth, Pag-IBIG, BIR)
- Salary loans & advances management
- Payslip preview
- Remittance summary
- Export to PDF/Excel

---

### `HR_reports.html`
**Navigation**: Same as HR Dashboard sidebar
**Functionality**:
- Generate various reports:
  - Payroll Register/Summary
  - DTR Summary Report
  - Overtime Report
  - Leave Balance Report
  - Contribution Reports (SSS, PhilHealth, Pag-IBIG)
- Filter by date range, department, report type
- Export to PDF/Excel/CSV
- View summary charts and data tables

---

### `HR_coordination.html`
**Navigation**: Same as HR Dashboard sidebar
**Functionality**:
- Send feedback/requests to Administrator
- HR Notes/Memos management (add/edit/delete/pin)
- View system announcements (filter by type, date, department)
- View notifications and reminders
- Activity history/message log

---

### `HR_settings.html`
**Navigation**: Same as HR Dashboard sidebar
**Functionality**:
- Personal profile & access settings
- System preferences (date format, currency, timezone, theme)
- Notification preferences
- HR tools & utilities (export data, view activity history, logout all devices)
- Quick tools dropdown (reset password, test notifications, system info)

---

### `HR_notification.html`
**Navigation**: Same as HR Dashboard sidebar
**Functionality**:
- Private chat interface
- Search users (Admin, Employees)
- Select contact to chat with
- Send messages
- Clear chat history

---

## 4. EMPLOYEE ROLE CONNECTIONS

### `index_employee.html` (Employee Dashboard)
**Navigation Links**:
- → `employee_attendance.html` - My Attendance
- → `employee_leave.html` - Leave Management
- → `employee_overtime.html` - Overtime Management
- → `employee_payroll.html` - Payroll & Payslips
- → `employee_profile.html` - My Profile
- → `employee_announcements.html` - Announcements & Policies
- → `employee_settings.html` - Account Settings
- → `employee_notification.html` - Notifications
- → `login.html` - Logout

**Modal Connections**:
- `calendarModal` - View Calendar (opens via calendar icon)
- `passwordModal` - Change Password (opens via "Change Password" button)

**Functionality**: Personal overview, leave credits, latest payslip, attendance summary, recent notifications

---

### `employee_profile.html`
**Navigation**: Same as Employee Dashboard sidebar
**Modal Connections**:
- `updateModal` - Request Profile Update (opens via "Request Update" button or specific field update buttons)
  - Fields: Personal Info, Employment Info, Government IDs (SSS, PhilHealth, Pag-IBIG, TIN), Bank Account
- `qrCodeModal` - Generate QR Code for Attendance (opens via "Get QR Code" button)
- `uploadModal` - Upload Document (opens via "Upload Document" button)
- `viewDocModal` - View Document (opens via "View" button on document)
- `downloadDocModal` - Download Document Confirmation (opens via "Download" button on document)
- `deleteDocModal` - Delete Document Confirmation (opens via "Delete" button on document)

**LocalStorage Keys**:
- `profileUpdateRequests` - Profile update requests (employee submits, HR receives)
- `employeeDocuments` - Employee documents (employee uploads, HR verifies)

**Functionality**:
- View personal, employment, government ID, and bank account information
- Request profile updates (sent to HR for approval)
- Upload/view/download/delete documents
- Generate QR code for attendance

---

### `employee_attendance.html`
**Navigation**: Same as Employee Dashboard sidebar
**Modal Connections**:
- `reportModal` - View Full DTR Report (opens via "View Full DTR" button)

**Functionality**:
- View attendance summary
- Daily Time Record (DTR) in calendar and table views
- Request DTR corrections (form submission)
- View shift schedule

---

### `employee_leave.html`
**Navigation**: Same as Employee Dashboard sidebar
**Modal Connections**:
- `leaveModal` - File New Leave Request (opens via "File New Leave" button)
- `viewLeaveModal` - View Leave Request Details (opens via "View" button)
- `editLeaveModal` - Edit Leave Request (opens via "Edit" button - only for pending requests)
- `cancelLeaveModal` - Cancel Leave Request (opens via "Cancel" button - only for pending requests)

**LocalStorage Keys**:
- `leaveRequests` - Leave requests (employee submits, HR receives)

**Functionality**:
- View available leave credits
- View pending/approved/rejected leave requests
- File new leave requests
- Edit/cancel pending leave requests
- View leave history

---

### `employee_overtime.html`
**Navigation**: Same as Employee Dashboard sidebar
**Modal Connections**:
- `otModal` - File New Overtime Request (opens via "File New Overtime Request" button)
- `viewOtModal` - View Overtime Request Details (opens via "View" button)
- `editOtModal` - Edit Overtime Request (opens via "Edit" button - only for pending requests)
- `cancelOtModal` - Cancel Overtime Request (opens via "Cancel" button - only for pending requests)

**LocalStorage Keys**:
- `overtimeRequests` - Overtime requests (employee submits, HR receives)

**Functionality**:
- View overtime overview (total filed, approved, pending, rejected)
- File new overtime requests
- Edit/cancel pending overtime requests
- View overtime history
- Overtime summary charts

---

### `employee_payroll.html`
**Navigation**: Same as Employee Dashboard sidebar
**Modal Connections**:
- `payslipModal` - View Payslip (opens via "View" or "Download" button on payroll period)

**Functionality**:
- View current period summary
- View historical payroll periods with status
- Tax/government contribution summary
- Filter payroll periods
- View/download payslips

---

### `employee_announcements.html`
**Navigation**: Same as Employee Dashboard sidebar
**Modal Connections**:
- Announcement detail modal - View full announcement (opens via "Read More" button)
- Policy view modal - View policy content (opens via "View" button on policy)
- Download confirmation modal - Confirm policy download (opens via "Download" button on policy)

**Functionality**:
- View company announcements
- Pin/unpin announcements
- View HR policies & guidelines
- Download policy PDFs
- Calendar view of events
- Bulletin board

---

### `employee_settings.html`
**Navigation**: Same as Employee Dashboard sidebar
**Modal Connections**:
- `photoModal` - Change Profile Photo (opens via "Change Photo" button)
- `logoutModal` - Confirm Logout (opens via "Logout" button)

**Functionality**:
- Profile photo & basic info
- Change password (with password strength meter)
- Notification preferences (email, SMS, HR updates)
- Test notifications
- Logout

---

### `employee_notification.html`
**Navigation**: Same as Employee Dashboard sidebar
**Functionality**:
- Private chat interface
- View list of contacts
- Select contact to chat with
- Send messages
- Clear chat history

---

## 5. DATA FLOW & REQUEST FLOWS

### Profile Update Request Flow
1. **Employee** (`employee_profile.html`):
   - Clicks "Request Update" or field-specific update button
   - Fills `updateModal` form
   - Submits → Saved to `localStorage` key `profileUpdateRequests`
   
2. **HR** (`HR_employees.html` - Profile Update Requests tab):
   - Views pending requests in table
   - Can "View" → Opens `viewUpdateModal`
   - Can "Approve" → Updates request status to 'approved'
   - Can "Reject" → Updates request status to 'rejected'
   - Can "Request More Info" → Opens `requestMoreInfoModal` to ask employee for clarification
   
3. **Admin** (`admin.profile.html` - Escalated Requests tab):
   - Can review HR decisions
   - Can override HR approvals/rejections

---

### Document Verification Flow
1. **Employee** (`employee_profile.html`):
   - Clicks "Upload Document" → Opens `uploadModal`
   - Uploads document → Saved to `localStorage` key `employeeDocuments` with status 'pending'
   
2. **HR** (`HR_employees.html` - Document Verification tab):
   - Views pending documents in table
   - Can "View" → Opens `docVerificationModal`
   - Can "Verify" → Updates document status to 'verified'
   - Can "Reject" → Updates document status to 'rejected'
   - Can "Request Replacement" → Asks employee to upload new document

---

### Leave Request Flow
1. **Employee** (`employee_leave.html`):
   - Clicks "File New Leave" → Opens `leaveModal`
   - Fills form (dates, type, reason) → Saved to `localStorage` key `leaveRequests` with status 'pending'
   - Can "Edit" pending requests → Opens `editLeaveModal`
   - Can "Cancel" pending requests → Opens `cancelLeaveModal`
   
2. **HR** (`HR_leave.html` - Leave Requests tab):
   - Views requests in table (filtered by employee, department, date, type, status)
   - Can "View" → Opens `requestModal` with details and HR remarks field
   - Can "Approve" → Updates request status to 'approved'
   - Can "Reject" → Updates request status to 'rejected'
   - Can "Return" → Returns request to employee for revisions
   
3. **Admin** (`attendance.html` - Leave Requests tab):
   - Can also approve/reject/revert leave requests

---

### Overtime Request Flow
1. **Employee** (`employee_overtime.html`):
   - Clicks "File New Overtime Request" → Opens `otModal`
   - Fills form (date, time range, reason) → Saved to `localStorage` key `overtimeRequests` with status 'pending'
   - Can "Edit" pending requests → Opens `editOtModal`
   - Can "Cancel" pending requests → Opens `cancelOtModal`
   
2. **HR** (`HR_leave.html` - Overtime Requests tab):
   - Views requests in table
   - Can "View" → Opens `requestModal`
   - Can "Approve" → Updates request status to 'approved'
   - Can "Reject" → Updates request status to 'rejected'
   - Can "Return" → Returns request to employee
   
3. **Admin** (`attendance.html` - Overtime Requests tab):
   - Can also approve/reject/revert overtime requests

---

### Time Adjustment Request Flow
1. **Employee** (`employee_attendance.html`):
   - Fills DTR correction form
   - Submits → Saved to `localStorage` key `timeAdjustments` with status 'pending'
   
2. **HR** (`HR_attendance.html` - Time Adjustments tab):
   - Views requests in table
   - Can "View" → Opens `timeAdjModal`
   - Can "Approve" → Updates request status to 'approved'
   - Can "Reject" → Updates request status to 'rejected'
   - Can "Request More Info" → Asks employee for clarification

---

### Payroll Flow
1. **HR** (`HR_payroll.html`):
   - Selects payroll period, department, type
   - Clicks "Compute Payroll" → Calculates payroll
   - Reviews payroll summary table
   - Adds manual deductions/contributions
   - Clicks "Approve Payroll" → Finalizes payroll
   - Clicks "Release to Bank" → Releases for payment
   
2. **Admin** (`payroll.html`):
   - Can generate payroll
   - Can review and approve payroll
   
3. **Employee** (`employee_payroll.html`):
   - Views payroll periods
   - Can view/download payslips

---

## 6. LOCALSTORAGE KEYS USED ACROSS SYSTEM

### Request-Related Keys
- `profileUpdateRequests` - Profile update requests (Employee → HR)
- `employeeDocuments` - Employee documents (Employee → HR)
- `leaveRequests` - Leave requests (Employee → HR)
- `overtimeRequests` - Overtime requests (Employee → HR)
- `timeAdjustments` - Time adjustment requests (Employee → HR)

### Configuration Keys
- `configDepPos` - Departments & Positions (Admin configuration)
- `configShifts` - Shift Templates (Admin configuration)
- `configPayroll` - Payroll Configuration (Admin configuration)
- `configTaxTable` - Tax Rules (Admin configuration)
- `configBenefits` - Allowances & Deductions (Admin configuration)
- `attGrace` - Attendance grace period (Admin configuration)

### Data Keys
- `employees` - Employee list
- `users` - User list

### Preference Keys
- `admin_prefs` - Admin preferences

---

## 7. CROSS-ROLE CONNECTIONS

### Announcement Flow
1. **Admin** (`admin_notification.html`):
   - Creates announcement with title, content, type, department, date, pin option
   - Publishes to all users or specific departments
   
2. **Employee** (`employee_announcements.html`):
   - Views announcements
   - Can pin announcements
   
3. **HR** (`HR_coordination.html`):
   - Views system announcements
   - Can filter by type, date, department

---

### Chat/Messaging Flow
1. **Admin** (`admin_notification.html`):
   - Private chat with contacts (HR, Employees)
   
2. **HR** (`HR_notification.html`):
   - Private chat with contacts (Admin, Employees)
   - Search users
   
3. **Employee** (`employee_notification.html`):
   - Private chat with contacts (HR, Admin)

---

### Coordination Flow
1. **HR** (`HR_coordination.html`):
   - Sends feedback/requests to Administrator
   - Manages HR notes/memos
   - Views system announcements
   - Views notifications and reminders
   - Activity history/message log

---

## 8. MODAL SUMMARY BY FILE

### Admin Modals:
- `empModal` (employees.html) - Add/Edit Employee
- `docsListModal` (employees.html) - View Employee Documents
- `qrModal` (employees.html) - Generate QR Code
- `credModal` (employees.html) - Edit Credentials
- `depPosModal`, `depPosEditModal` (departments.html) - Manage Departments & Positions
- `shiftsModal`, `shiftEditModal` (departments.html) - Manage Shifts
- `payrollModal` (departments.html) - Payroll Setup
- `taxModal`, `taxEditModal` (departments.html) - Tax Tables
- `benefitsModal`, `benefitEditModal` (departments.html) - Allowances & Deductions
- `manualModal` (attendance.html) - Manual Attendance
- `importModal` (attendance.html) - Import Logs
- `reportModal` (attendance.html) - Generate Report
- `approveModal` (attendance.html) - Approve/Reject Leave/OT
- `restoreModal` (payslips.html) - Restore Backup
- `logsModal` (settings.html) - System Error Logs
- `userModal` (usermanagement.html) - Add/Edit User

### HR Modals:
- `empModal` (HR_employees.html) - Add/Edit Employee
- `viewUpdateModal` (HR_employees.html) - View Profile Update Request
- `requestMoreInfoModal` (HR_employees.html) - Request More Info
- `docVerificationModal` (HR_employees.html) - View Document
- `timeAdjModal` (HR_attendance.html) - View Time Adjustment
- `requestModal` (HR_leave.html) - View Leave/OT Request
- `tmplModal` (HR_shift.html) - Add Shift Template
- `logModal` (HR_profile.html) - View Activity Log

### Employee Modals:
- `updateModal` (employee_profile.html) - Request Profile Update
- `qrCodeModal` (employee_profile.html) - Generate QR Code
- `uploadModal` (employee_profile.html) - Upload Document
- `viewDocModal` (employee_profile.html) - View Document
- `downloadDocModal` (employee_profile.html) - Download Document
- `deleteDocModal` (employee_profile.html) - Delete Document
- `reportModal` (employee_attendance.html) - View Full DTR
- `leaveModal` (employee_leave.html) - File Leave
- `viewLeaveModal` (employee_leave.html) - View Leave Request
- `editLeaveModal` (employee_leave.html) - Edit Leave Request
- `cancelLeaveModal` (employee_leave.html) - Cancel Leave Request
- `otModal` (employee_overtime.html) - File Overtime
- `viewOtModal` (employee_overtime.html) - View Overtime Request
- `editOtModal` (employee_overtime.html) - Edit Overtime Request
- `cancelOtModal` (employee_overtime.html) - Cancel Overtime Request
- `payslipModal` (employee_payroll.html) - View Payslip
- `calendarModal` (index_employee.html) - View Calendar
- `passwordModal` (index_employee.html) - Change Password
- `photoModal` (employee_settings.html) - Change Photo
- `logoutModal` (employee_settings.html) - Confirm Logout

---

## 9. BUTTON ACTIONS SUMMARY

### Common Actions:
- **View** - Opens modal/view to see details
- **Edit** - Opens modal/form to edit record
- **Delete** - Deletes record (often with confirmation)
- **Approve** - Approves request
- **Reject** - Rejects request
- **Cancel** - Cancels/closes modal or cancels pending request
- **Save** - Saves form data
- **Export** - Exports data (PDF, Excel, CSV)
- **Generate** - Generates report/payslip/etc.
- **Upload** - Uploads file
- **Download** - Downloads file

### Request Status Flow:
1. Employee submits → Status: `pending`
2. HR views → Status: `pending`
3. HR approves → Status: `approved`
4. HR rejects → Status: `rejected`
5. HR returns → Status: `pending` (back to employee)
6. Admin can override → Changes status to `approved`/`rejected`

---

## 10. FILE DEPENDENCIES

### JavaScript Files:
- `app.js` - Utility functions (`getStore`, `setStore`) used across system
- `shell.js` - Shell/navigation functionality
- `employees.js` - Employee management logic
- `departments.js` - Department/shift/tax configuration logic
- `attendance.js` - Attendance management logic
- `payslips.js` - Payslip import/export logic
- `usermanagement.js` - User management logic
- `reports.js` - Reports generation logic
- `settings.js` - Settings management logic
- `admin.profile.js` - Admin profile logic
- `payroll.js` - Payroll processing logic

### Stylesheets:
- `styles.css` - Main stylesheet (used by all pages)
- `usermanagement.css` - User management specific styles

---

## END OF CONNECTION MAP

This document provides a comprehensive view of all file connections, data flows, and functional relationships in the IGB Payroll System. Use this as a reference when making changes or adding new features.

