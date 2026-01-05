# Backend to Frontend Mapping Analysis

## ✅ Complete Frontend Implementation

### 1. Authentication Routes (`/api/auth`)
- ✅ `POST /auth/register` → `Register.jsx`
- ✅ `POST /auth/verify-otp` → `VerifyOTP.jsx`
- ✅ `POST /auth/resend-otp` → `VerifyOTP.jsx` (integrated)
- ✅ `POST /auth/login` → `Login.jsx`
- ⚠️ `GET /auth/ping` → Test endpoint (no frontend needed)

### 2. Customer Routes (`/api/customer`)
- ✅ `GET /customer/profile` → `CustomerProfile.jsx`
- ✅ `POST /customer/requests` → `SendRequest.jsx`

### 3. Association Routes (`/api/association`)
- ✅ `GET /association/profile` → `AssociationProfile.jsx`
- ✅ `POST /association/send-notification` → `SendNotification.jsx`

### 4. City Admin Routes (`/api/city`)
- ✅ `GET /city/dashboard` → `CityDashboard.jsx`
- ✅ `GET /city/subcities` → `SubCitiesOverview.jsx`
- ✅ `GET /city/subcity/:id/summary` → `SubCitySummary.jsx`
- ✅ `GET /city/resource-requests` → `ResourceRequests.jsx`
- ✅ `PATCH /city/resource-requests/:id` → `ResourceRequests.jsx` (has update function)
- ✅ `GET /city/policies` → `Policies.jsx`

---

## ❌ Missing Frontend Implementation

### 1. Waste Management Routes (`/api/waste`)
**Status: NO FRONTEND PAGES**

- ❌ `POST /waste/create` - Create waste pickup request
  - **Needed:** Form page for citizens to submit waste collection requests with image upload
  - **Location:** Should be at `/waste/create` or linked from Customer Dashboard

- ❌ `GET /waste/list` - List waste requests
  - **Needed:** Page to view all waste requests (for citizens: own requests, for admins: all requests)
  - **Location:** Should be at `/waste/list` or `/customer/requests`

- ❌ `PATCH /waste/update-status/:id` - Update waste request status
  - **Needed:** Admin interface to approve/reject/update status of waste requests
  - **Location:** Should be at `/admin/waste-requests` or `/subcity/waste-requests`

### 2. City Admin Routes - Policy Management (`/api/city/policies`)
**Status: PARTIAL IMPLEMENTATION**

- ✅ `GET /city/policies` → `Policies.jsx` (READ ONLY - just displays)
- ❌ `POST /city/policies` - Create new policy
  - **Needed:** Form to create new policies
  - **Location:** Add to `Policies.jsx` or create `/city/policies/create`

- ❌ `PATCH /city/policies/:id` - Update policy
  - **Needed:** Edit form for existing policies
  - **Location:** Add edit functionality to `Policies.jsx`

- ❌ `DELETE /city/policies/:id` - Delete policy
  - **Needed:** Delete button/confirmation in `Policies.jsx`

### 3. Admin Routes (`/api/admin`)
**Status: NO FRONTEND PAGES**

- ❌ `GET /admin/dashboard` - Admin dashboard
  - **Needed:** Admin dashboard page with overview
  - **Location:** `/admin/dashboard`

- ❌ `GET /admin/association-leaders/pending` - List pending Association leaders
  - **Needed:** Page to view pending Association leaders awaiting approval
  - **Location:** `/admin/association-leaders/pending`

- ❌ `GET /admin/association-leaders` - List all Association leaders
  - **Needed:** Page to view all Association leaders (with status filter)
  - **Location:** `/admin/association-leaders`

- ❌ `POST /admin/association-leaders/approve` - Approve Association leader
  - **Needed:** Form/modal to approve leaders and create associations
  - **Location:** Should be integrated into Association Leaders management page

- ❌ `POST /admin/association-leaders/reject` - Reject Association leader
  - **Needed:** Button/action to reject leaders
  - **Location:** Should be integrated into Association Leaders management page

### 4. Sub-City Admin Routes
**Status: NO IMPLEMENTATION**

- ⚠️ `GET /subcity/dashboard` → `SubCityAdminDashboard.jsx` (exists but empty - "coming soon")
  - **Needed:** Full Sub-City Admin dashboard implementation
  - **Backend:** No specific Sub-City Admin routes found (may use waste routes)

---

## 📊 Summary Statistics

| Category | Total Endpoints | With Frontend | Missing Frontend | Percentage |
|----------|----------------|---------------|------------------|------------|
| **Auth** | 4 | 4 | 0 | 100% ✅ |
| **Customer** | 2 | 2 | 0 | 100% ✅ |
| **Association** | 2 | 2 | 0 | 100% ✅ |
| **City Admin** | 9 | 6 | 3 | 67% ⚠️ |
| **Waste** | 3 | 0 | 3 | 0% ❌ |
| **Admin** | 5 | 0 | 5 | 0% ❌ |
| **Sub-City Admin** | 1 | 0 | 1 | 0% ❌ |
| **TOTAL** | **26** | **14** | **12** | **54%** |

---

## 🎯 Priority Missing Frontend Pages

### High Priority (Core Functionality)
1. **Waste Request Management** (3 pages)
   - Create waste request page
   - List waste requests page
   - Admin waste request management page

2. **Admin Association Leader Approval** (2 pages)
   - Pending leaders approval page
   - All leaders management page

### Medium Priority (Enhancement)
3. **Policy Management** (enhance existing Policies.jsx)
   - Add create policy form
   - Add edit policy functionality
   - Add delete policy functionality

4. **Admin Dashboard**
   - Overview dashboard for admins

### Low Priority
5. **Sub-City Admin Dashboard**
   - Full implementation (currently placeholder)

---

## 📝 Notes

- **Customer Dashboard** has a link to "My Requests" but no page exists for `/customer/requests` or `/waste/list`
- **Policies.jsx** only displays policies but doesn't allow create/edit/delete
- **ResourceRequests.jsx** has update functionality ✅
- **Admin routes** are completely missing frontend implementation
- **Waste routes** are completely missing frontend implementation

