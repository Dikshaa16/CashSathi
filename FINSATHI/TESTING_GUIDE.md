# 🧪 FINSathi Testing Guide

## Quick Start

### 1. Start Backend
```bash
cd FINSATHI/backend
npm run dev
```
✅ Backend running on: `http://localhost:3001`

### 2. Start Frontend
```bash
cd FINSATHI
npm run dev
```
✅ Frontend running on: `http://localhost:5173`

### 3. Login
- **Email**: `demo@finsathi.com`
- **Password**: `demo123`

---

## 🎯 Feature Testing Checklist

### 💰 Wallet (`/wallet`)

**Test Cases**:
1. ✅ View wallet balance (should show green gradient card)
2. ✅ View UPI ID (should be displayed)
3. ✅ Click "Send" button
   - Enter UPI ID: `test@finsathi`
   - Enter amount: `100`
   - Select category: `Food`
   - Add note: `Test payment`
   - Click "Send Money"
   - Should show success toast
4. ✅ Click "Add" button
   - Enter amount: `500`
   - Click "Add Money"
   - Should show success toast
5. ✅ Click "QR" button
   - Should show QR code with green color
   - Should display UPI ID below QR
6. ✅ View transaction history
   - Should show list of transactions
   - Should show category icons
   - Should show amounts with colors (red for send, green for receive)

**Expected Results**:
- Balance updates after transactions
- Toast notifications appear
- QR code generates correctly
- Transaction history updates in real-time

---

### 📈 Loot Mode (`/loot-mode`)

**Test Cases**:
1. ✅ View portfolio summary
   - Total value card (green gradient)
   - Total gain card
   - Round-up toggle card
2. ✅ View investment streak
   - Should show fire icon with days
3. ✅ Toggle round-up investing
   - Click toggle switch
   - Should animate and show toast
4. ✅ Click "Invest Now" button
   - Select a fund from dropdown
   - Enter amount: `1000`
   - Click "Invest Now"
   - Should show success toast
5. ✅ View holdings
   - Should show list of investments
   - Should show gains/losses with colors
   - Should show SIP status if active
6. ✅ View available funds
   - Should show grid of funds
   - Should show fund names and prices

**Expected Results**:
- Portfolio updates after investment
- Round-up toggle works smoothly
- Holdings show correct gains/losses
- Streak increments daily

---

### 👥 Squad Goals (`/squad-goals`)

**Test Cases**:
1. ✅ Click "Create Squad" button
   - Enter goal name: `Trip to Goa`
   - Enter target amount: `50000`
   - Select deadline: (future date)
   - Enter members: `friend1@example.com, friend2@example.com`
   - Click "Create Squad"
   - Should show success toast
2. ✅ View squad cards
   - Should show progress bars
   - Should show days remaining
   - Should show member contributions
3. ✅ Click "Contribute" button on a squad
   - Enter amount: `5000`
   - Click "Contribute Now"
   - Should show success toast
4. ✅ View completed squads
   - Should show "Completed! 🎉" badge
   - Should have green border
5. ✅ View empty state
   - If no squads, should show "Create Your First Squad" button

**Expected Results**:
- Squad created successfully
- Progress bars animate
- Contributions update in real-time
- Completed squads show badge

---

### 🏆 FINSathi Score (`/finsathi-score`)

**Test Cases**:
1. ✅ View score display
   - Large circular score (0-850)
   - Circular progress indicator
   - Score label (Excellent/Good/Fair/Needs Improvement)
   - Dynamic gradient based on score
2. ✅ View score breakdown
   - Payment History (35%)
   - Investment Behavior (25%)
   - Loan Repayment (20%)
   - Savings Consistency (10%)
   - Account Age (10%)
   - Each with animated progress bar
3. ✅ Click "Refresh" button
   - Should show loading animation
   - Should update score
   - Should show success toast
4. ✅ View improvement tips
   - Should show list of tips with checkmarks
   - Tips should be relevant to score

**Expected Results**:
- Score displays correctly
- Breakdown shows all factors
- Refresh updates score
- Tips are helpful

---

### 🎯 Achievements (`/achievements`)

**Test Cases**:
1. ✅ View stats cards
   - Achievements unlocked count (orange gradient)
   - Investment streak (red gradient)
   - Total rewards (green gradient)
2. ✅ View achievement cards
   - Unlocked achievements should have:
     - Star badge in top-right
     - Colored icon
     - Unlock date
     - Reward amount
   - Locked achievements should have:
     - Lock icon
     - Grayed out appearance
     - No unlock date
3. ✅ View progress info
   - Should show remaining achievements
   - Should show current streak
4. ✅ View empty state
   - If no achievements, should show "No achievements yet"

**Expected Results**:
- Stats display correctly
- Unlocked achievements are highlighted
- Locked achievements are grayed out
- Rewards are calculated correctly

---

## 🎨 UI/UX Testing

### Dark Mode
- ✅ Background: `#0B0B0F`
- ✅ Cards: `#181820`
- ✅ Text: White and gray shades
- ✅ Primary color: `#00D68F` (green)

### Animations
- ✅ Smooth transitions on hover
- ✅ Scale animations on button clicks
- ✅ Progress bar animations
- ✅ Modal open/close animations

### Responsive Design
- ✅ Desktop: Sidebar navigation
- ✅ Mobile: Bottom navigation
- ✅ Cards adapt to screen size
- ✅ Modals are mobile-friendly

---

## 🔧 API Testing

### Test API Endpoints Directly

**Wallet**:
```bash
# Get balance
curl http://localhost:3001/api/wallet/balance -H "Authorization: Bearer YOUR_TOKEN"

# Get transactions
curl http://localhost:3001/api/wallet/transactions -H "Authorization: Bearer YOUR_TOKEN"
```

**Investments**:
```bash
# Get portfolio
curl http://localhost:3001/api/invest/portfolio -H "Authorization: Bearer YOUR_TOKEN"

# Get funds
curl http://localhost:3001/api/invest/funds -H "Authorization: Bearer YOUR_TOKEN"
```

**Squad**:
```bash
# Get squads
curl http://localhost:3001/api/squad/my-squads -H "Authorization: Bearer YOUR_TOKEN"
```

**Score**:
```bash
# Get score
curl http://localhost:3001/api/score -H "Authorization: Bearer YOUR_TOKEN"
```

**Achievements**:
```bash
# Get achievements
curl http://localhost:3001/api/gamification/achievements -H "Authorization: Bearer YOUR_TOKEN"

# Get stats
curl http://localhost:3001/api/gamification/stats -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🐛 Common Issues & Solutions

### Issue: "Access token required"
**Solution**: Make sure you're logged in and the token is stored in localStorage

### Issue: "Cannot connect to backend"
**Solution**: Check if backend is running on port 3001

### Issue: "Module not found"
**Solution**: Run `npm install` in both frontend and backend directories

### Issue: "Database error"
**Solution**: Delete `backend/database.sqlite` and restart backend to recreate

### Issue: "Port already in use"
**Solution**: Kill the process using the port:
```bash
# Windows
npx kill-port 3001
npx kill-port 5173

# Or use the provided scripts
cd backend
./kill-port-3001.bat
```

---

## ✅ Success Criteria

All features should:
- ✅ Load without errors
- ✅ Display data correctly
- ✅ Update in real-time
- ✅ Show toast notifications
- ✅ Have smooth animations
- ✅ Work on mobile and desktop
- ✅ Handle errors gracefully
- ✅ Have proper loading states

---

## 📊 Performance Checklist

- ✅ Pages load in < 2 seconds
- ✅ Animations are smooth (60fps)
- ✅ No console errors
- ✅ API calls are optimized
- ✅ Images load quickly
- ✅ No memory leaks

---

## 🎉 Testing Complete!

If all test cases pass, the application is ready for production! 🚀

**Happy Testing!** 🧪✨
