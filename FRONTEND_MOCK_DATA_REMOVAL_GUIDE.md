# 🎨 FRONTEND MOCK DATA REMOVAL GUIDE

**Status**: ⚠️ ACTION REQUIRED  
**Priority**: HIGH - Must be done before production

---

## 📋 STEP 1: DELETE MOCK DATA FILE

### **File to Delete**
```
src/data/mockData.ts
```

**Command**:
```bash
cd c:\Users\lonaat\lonaat-frontend
rm src\data\mockData.ts
```

**OR** manually delete the file in your IDE

---

## 📋 STEP 2: UPDATE COMPONENTS USING MOCK DATA

### **Components Affected** (11 files)

#### **1. src/app/admin/page.tsx** (15 mock references)
**Current**: Likely imports from `mockData.ts`  
**Action**: Replace with real API calls to backend

**Example Fix**:
```tsx
// BEFORE
import { mockNetworks, mockProducts } from '@/data/mockData';
const networks = mockNetworks;
const products = mockProducts;

// AFTER
import { useState, useEffect } from 'react';

const [networks, setNetworks] = useState([]);
const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  Promise.all([
    fetch('/api/affiliate/networks').then(r => r.json()),
    fetch('/api/products/real').then(r => r.json())
  ])
  .then(([networksData, productsData]) => {
    setNetworks(networksData.networks || []);
    setProducts(productsData.products || []);
  })
  .finally(() => setLoading(false));
}, []);

// Show empty state
{!loading && networks.length === 0 && (
  <div className="text-center py-8">
    <p className="text-gray-500">No networks connected</p>
  </div>
)}
```

---

#### **2. src/app/dashboard/messages/page.tsx** (5 mock references)
**Action**: Remove mock message data, use real API

---

#### **3. src/app/dashboard/affiliate/page.tsx** (2 mock references)
**Action**: Replace with real affiliate data API calls

---

#### **4. src/app/dashboard/generate/page.tsx** (2 mock references)
**Action**: Remove mock generation data

---

#### **5. src/components/AffiliateMarketplace.tsx** (2 mock references)
**Action**: Fetch real products from `/api/products/real`

**Example**:
```tsx
const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  fetch('/api/products/real?limit=50')
    .then(res => res.json())
    .then(data => setProducts(data.products || []))
    .catch(err => console.error('Failed to load products:', err))
    .finally(() => setLoading(false));
}, []);
```

---

#### **6. src/components/ChartMock.tsx** (2 mock references)
**Filename suggests mock**: Consider renaming to `Chart.tsx`  
**Action**: Use real analytics data

---

#### **7. src/layouts/DashboardLayout.tsx** (2 mock references)
**Action**: Remove mock user profile data

---

#### **8. src/app/dashboard/page.tsx** (1 mock reference)
**Action**: Replace with real dashboard metrics

**Example**:
```tsx
const [metrics, setMetrics] = useState(null);

useEffect(() => {
  fetch('/api/analytics/dashboard')
    .then(res => res.json())
    .then(data => setMetrics(data))
    .catch(err => console.error('Failed to load metrics:', err));
}, []);
```

---

#### **9. src/app/dashboard/payments/page.tsx** (1 mock reference)
**Action**: Use real payment data from backend

---

#### **10. src/components/UserProfile.tsx** (1 mock reference)
**Action**: Use real user data from AuthContext

---

## 📋 STEP 3: IMPLEMENT EMPTY STATES

For each component, add proper empty states when no data exists:

```tsx
{loading && (
  <div className="flex justify-center py-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
  </div>
)}

{!loading && items.length === 0 && (
  <div className="text-center py-12">
    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    </svg>
    <h3 className="mt-2 text-sm font-medium text-gray-900">No items found</h3>
    <p className="mt-1 text-sm text-gray-500">Get started by adding your first item.</p>
  </div>
)}
```

---

## 📋 STEP 4: UPDATE API ENDPOINTS

Ensure frontend calls these **real** endpoints:

### **Products**
- `GET /api/products/real` - Real products only
- `GET /api/products/real/stats` - Product statistics

### **Analytics**
- `GET /api/analytics/dashboard` - Dashboard metrics
- `GET /api/analytics` - Full analytics data

### **Affiliate**
- `GET /api/affiliate/networks` - Connected networks
- `GET /api/affiliate/clicks` - Click tracking data

### **Users**
- `GET /api/auth/me` - Current user profile
- `GET /api/users/profile` - User profile data

---

## 📋 STEP 5: REMOVE MOCK HELPER FUNCTIONS

Delete any helper functions that return mock data:

```tsx
// DELETE THESE
export const getMockNetworks = async () => { ... }
export const getMockProducts = async () => { ... }
export const getMockDashboardMetrics = async () => { ... }
export const getMockUserProfile = async () => { ... }
```

---

## 📋 STEP 6: UPDATE IMPORTS

After deleting `mockData.ts`, fix all import errors:

**Search for**:
```tsx
import { mockProducts, mockNetworks, mockDashboardMetrics } from '@/data/mockData'
```

**Replace with**:
```tsx
// Remove the import entirely
// Add useState and useEffect for API calls
import { useState, useEffect } from 'react';
```

---

## 📋 STEP 7: TEST EACH COMPONENT

For each updated component:

1. ✅ Remove mock data import
2. ✅ Add real API call
3. ✅ Add loading state
4. ✅ Add empty state
5. ✅ Test with real data
6. ✅ Test with no data (empty state)
7. ✅ Test error handling

---

## 📋 STEP 8: VERIFICATION CHECKLIST

- [ ] `src/data/mockData.ts` deleted
- [ ] All 11 components updated
- [ ] All imports fixed (no errors)
- [ ] Loading states implemented
- [ ] Empty states implemented
- [ ] Error handling added
- [ ] Real API endpoints called
- [ ] No hardcoded data in components
- [ ] Build succeeds without errors
- [ ] All pages load correctly

---

## 🚀 QUICK SEARCH & REPLACE

**Find files importing mock data**:
```bash
cd c:\Users\lonaat\lonaat-frontend
grep -r "mockData" src/
grep -r "mockProducts" src/
grep -r "mockNetworks" src/
grep -r "mockDashboard" src/
```

**Find all mock references**:
```bash
grep -r "mock" src/ --include="*.tsx" --include="*.ts"
```

---

## ⚠️ IMPORTANT NOTES

1. **Do NOT hardcode fallback data** - Show empty states instead
2. **Do NOT use demo/sample data** - Only real API data
3. **Always handle loading states** - Prevent UI flicker
4. **Always handle empty states** - Better UX than errors
5. **Always handle errors** - Show user-friendly messages

---

## ✅ EXPECTED BEHAVIOR AFTER CLEANUP

### **With Real Data**
- Components display real products/networks/metrics
- Data comes from backend API calls
- Updates reflect in real-time

### **Without Real Data**
- Components show empty states
- Clear messaging: "No products available"
- Call-to-action: "Sync products" or "Connect network"

### **Never**
- Never show mock/demo/sample data
- Never show hardcoded values
- Never show fake statistics

---

**Frontend mock data removal guide complete - follow steps in order**
