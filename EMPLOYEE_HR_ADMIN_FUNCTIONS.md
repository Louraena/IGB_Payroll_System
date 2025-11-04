# Employee Functions Connected to HR/Admin Approvals

This document lists all functions in employee files that require HR or Admin approval or interaction.

---

## 1. **Leave Management** (`employee_leave.html`)

### Functions:
- **`btnSubmitLeave`** - Submit Leave Request
  - **Location**: Line 550
  - **Purpose**: Submits a new leave request for HR/supervisor approval
  - **Status Tracking**: "Pending" → "Approved" or "Rejected"
  - **HR Interaction**: 
    - Requests go to pending status awaiting HR approval
    - Shows supervisor notes for approved/rejected requests
    - Displays message: "Request was rejected. Please contact HR for more details."

- **`btnSaveEdit`** - Save Edited Leave Request
  - **Location**: Line 696
  - **Purpose**: Updates an existing pending leave request
  - **HR Interaction**: Updated requests require re-approval

- **`btnConfirmCancel`** - Cancel Leave Request
  - **Location**: Line 765
  - **Purpose**: Cancels a pending leave request
  - **Note**: Can only cancel pending requests (not approved/rejected)

### Status Badges:
- 🟢 **Approved** - `badge--approved` (line 458)
- 🟡 **Pending** - `badge--pending` (line 459) - Awaiting HR approval
- 🔴 **Rejected** - `badge--rejected` (line 460)

### Validation Rules:
- Requires at least 2 days notice before start date
- Balance check (cannot exceed available leave balance)
- Overlap check with approved leaves

---

## 2. **Overtime Management** (`employee_overtime.html`)

### Functions:
- **`submitOT`** - Submit Overtime Request
  - **Location**: Line 532
  - **Purpose**: Submits a new overtime request for supervisor/HR approval
  - **Status Tracking**: "Pending" → "Approved" or "Rejected"
  - **HR Interaction**: 
    - Alert: "Overtime request submitted for approval."
    - Shows supervisor notes: "Request was rejected. Please contact HR for more details."
    - Validation note: "requires supervisor approval"

- **`btnSaveEditOt`** - Save Edited Overtime Request
  - **Location**: Line 686
  - **Purpose**: Updates an existing pending overtime request
  - **HR Interaction**: Updated requests require re-approval

- **`btnConfirmCancelOt`** - Cancel Overtime Request
  - **Location**: Line 764
  - **Purpose**: Cancels a pending overtime request

### Status Badges:
- 🟢 **Approved** - `badge--approved` (line 81)
- 🟡 **Pending** - `badge--pending` (line 82) - Awaiting HR/supervisor approval
- 🔴 **Rejected** - `badge--rejected` (line 83)

### Metrics Display:
- Total Overtime Filed
- Approved Hours (approved by HR)
- Pending Requests (awaiting approval)
- Rejected Hours

---

## 3. **Profile Management** (`employee_profile.html`)

### Functions:
- **`submitUpdate`** - Request Profile Update
  - **Location**: Line 476
  - **Purpose**: Submits a request to update profile information
  - **Categories**:
    - Personal Info (Name, Contact, Address, Birthday)
    - Government IDs (SSS, PhilHealth, Pag-IBIG, TIN)
    - Bank Account Information
  - **HR Interaction**: 
    - Alert: "Update request submitted. Pending HR approval."
    - Note in UI: "Submitted requests are marked as Pending HR Approval."
    - Button: `requestUpdateBtn`, `updateIdBtn`, `reqBankUpdate`

- **`submitUpload`** - Upload Document
  - **Location**: Line 492
  - **Purpose**: Uploads documents (Contract, ID, Form, Certificate, etc.)
  - **HR Interaction**: 
    - Alert: "Document '[name]' uploaded successfully! It will be reviewed by HR."
    - Document status: "Pending" until HR verification
    - Note: "Uploaded documents will be reviewed by HR and marked as Pending until verification is complete."

### Document Status:
- ✅ **Verified** - `badge--ok` (approved by HR)
- 🕓 **Pending** - `badge--pending` (awaiting HR review)

---

## 4. **Attendance Management** (`employee_attendance.html`)

### Potential HR Functions:
- **Time Adjustment Requests** - (Referenced in HR dashboard as "Time Adjustments awaiting HR validation")
- **Attendance Correction Requests** - May require HR approval for discrepancies

### Note:
The employee attendance page shows attendance records but the actual approval functions are likely in the HR/Admin side.

---

## 5. **Common Patterns Across All Files**

### Status Workflow:
1. **Submitted** → Employee submits request
2. **Pending** → Awaiting HR/Admin approval
3. **Approved** → Approved by HR/Admin
4. **Rejected** → Rejected by HR/Admin (with notes)

### HR Contact Messages:
- "Request was rejected. Please contact HR for more details."
- "Update request submitted. Pending HR approval."
- "Document uploaded successfully! It will be reviewed by HR."

### Approval Indicators:
- Badge colors: Green (Approved), Yellow (Pending), Red (Rejected)
- Status text: "Pending HR Approval", "Awaiting HR validation"
- Supervisor notes section for approved/rejected items

---

## 6. **Summary by Request Type**

| Request Type | Function ID | File | Status Tracking |
|-------------|------------|------|----------------|
| Leave Request | `btnSubmitLeave` | `employee_leave.html` | Pending → Approved/Rejected |
| Overtime Request | `submitOT` | `employee_overtime.html` | Pending → Approved/Rejected |
| Profile Update | `submitUpdate` | `employee_profile.html` | Pending HR Approval |
| Document Upload | `submitUpload` | `employee_profile.html` | Pending → Verified |
| Government ID Update | `updateIdBtn` | `employee_profile.html` | Pending HR Approval |
| Bank Info Update | `reqBankUpdate` | `employee_profile.html` | Pending HR Approval |

---

## 7. **JavaScript Event Handlers Summary**

```javascript
// Leave Requests
document.getElementById('btnSubmitLeave').addEventListener('click', ...) // Submit
document.getElementById('btnSaveEdit').addEventListener('click', ...) // Edit
document.getElementById('btnConfirmCancel').addEventListener('click', ...) // Cancel

// Overtime Requests
document.getElementById('submitOT').addEventListener('click', ...) // Submit
document.getElementById('btnSaveEditOt').addEventListener('click', ...) // Edit
document.getElementById('btnConfirmCancelOt').addEventListener('click', ...) // Cancel

// Profile Updates
document.getElementById('submitUpdate').addEventListener('click', ...) // Request Update
document.getElementById('submitUpload').addEventListener('click', ...) // Upload Document
```

---

## 8. **Notes for Integration**

- All approval workflows should route to HR/Admin dashboards
- Status changes should trigger notifications to employees
- Rejected requests include supervisor/HR notes explaining the reason
- Pending items should be visible in HR pending requests sections
- Document verification is a separate HR process after upload

