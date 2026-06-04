
# 🏥 NurseWear Connect

Full-stack mobile app for nursing uniform ordering at UEAB and beyond.

- **Frontend:** React Native 0.73 (Android + iOS)
- **Backend:** Node.js + Express + PostgreSQL
- **Auth:** JWT
- **Payments:** M-Pesa STK Push (Safaricom Daraja API)

---

## 📁 Project Structure

```
nursewear-app/
├── backend/               Node.js API server
│   ├── src/
│   │   ├── index.js       Entry point
│   │   ├── db/pool.js     PostgreSQL connection
│   │   ├── middleware/auth.js
│   │   └── routes/
│   │       ├── auth.js    Register, login, profile
│   │       ├── products.js Catalog + reviews
│   │       ├── orders.js  Order placement + tracking
│   │       └── misc.js    Messages, notifications, payments, favorites
│   ├── schema.sql         Full PostgreSQL schema + seed data
│   └── .env.example       Environment template
│
└── mobile/                React Native app
    ├── App.js             Root: splash → onboarding → navigator
    ├── src/
    │   ├── screens/       All screens (Home, Catalog, Cart, Orders, Profile…)
    │   ├── components/    ProductCard, ProductDetailSheet
    │   ├── navigation/    Stack + tab navigator (role-based)
    │   ├── store/         Zustand global state
    │   ├── services/api.js Axios client for backend
    │   └── theme/         Colors, spacing, typography
    └── android/           Android build files
```

---

## ⚙️ BACKEND SETUP

### 1. Install PostgreSQL
```bash
# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# macOS (Homebrew)
brew install postgresql@15
brew services start postgresql@15
```

### 2. Create database
```bash
sudo -u postgres psql
CREATE DATABASE nursewear;
CREATE USER nursewear_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE nursewear TO nursewear_user;
\q
```

### 3. Run schema
```bash
psql -U nursewear_user -d nursewear -f backend/schema.sql
```

### 4. Configure environment
```bash
cd backend
cp .env.example .env
# Edit .env:
#   DATABASE_URL=postgresql://nursewear_user:yourpassword@localhost:5432/nursewear
#   JWT_SECRET=any_long_random_string
```

### 5. Install & start
```bash
npm install
npm run dev        # development (nodemon)
npm start          # production
```

API runs at: `http://localhost:3000`
Health check: `http://localhost:3000/api/health`

---

## 📱 MOBILE SETUP

### Prerequisites
- Node.js 18+
- JDK 17 (`sudo apt install openjdk-17-jdk` or from https://adoptium.net)
- Android Studio with Android SDK (API 33+)
- Set `ANDROID_HOME` environment variable

### 1. Set your API URL
Edit `mobile/src/services/api.js`:
```js
// Android Emulator  → 10.0.2.2:3000
// Physical Device   → Your computer's local IP, e.g. 192.168.1.5:3000
// Production        → https://your-server.com/api
export const BASE_URL = 'http://10.0.2.2:3000/api';
```

### 2. Install dependencies
```bash
cd mobile
npm install
```

### 3. Run on Android emulator
```bash
# Start an AVD from Android Studio first, then:
npx react-native run-android
```

---

## 📦 BUILD RELEASE APK

### One-command build (after setup above)
```bash
cd mobile/android
./gradlew assembleRelease
```

APK output: `mobile/android/app/build/outputs/apk/release/app-release.apk`

### Or debug APK (no keystore needed)
```bash
cd mobile/android
./gradlew assembleDebug
```

APK output: `mobile/android/app/build/outputs/apk/debug/app-debug.apk`

### Install directly to connected device
```bash
npx react-native run-android --mode=release
```

---

## 🔑 API ENDPOINTS

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Create account |
| POST | /api/auth/login | — | Login, get JWT |
| GET | /api/auth/me | ✅ | My profile |
| PATCH | /api/auth/me | ✅ | Update profile |
| GET | /api/products | — | List products |
| GET | /api/products/:id | — | Product detail |
| POST | /api/products | vendor | Create product |
| GET | /api/products/categories | — | All categories |
| POST | /api/products/:id/reviews | ✅ | Add review |
| POST | /api/orders | ✅ | Place order |
| GET | /api/orders | ✅ | My orders |
| PATCH | /api/orders/:id/status | vendor | Update status |
| POST | /api/payments/initiate | ✅ | M-Pesa STK push |
| GET | /api/messages | ✅ | My messages |
| POST | /api/messages | ✅ | Send message |
| GET | /api/notifications | ✅ | My notifications |
| GET | /api/favorites | ✅ | My favorites |
| POST | /api/favorites | ✅ | Add favorite |
| DELETE | /api/favorites/:id | ✅ | Remove favorite |

---

## 🎭 ROLES

| Role | Access |
|------|--------|
| `student` | Browse, cart, checkout (20% discount), orders, messages |
| `nurse` | Same as student (10% discount) |
| `vendor` | Manage products, view all orders, messages |
| `admin` | Full access, approve vendors, manage users |

**Demo admin login:**
- Email: `admin@nursewear.co.ke`
- Password: `Admin@123` (reset in DB after first login)

---

## 💳 M-PESA SETUP (Production)

1. Register at [Safaricom Developer Portal](https://developer.safaricom.co.ke)
2. Create an app and get Consumer Key + Secret
3. Set `MPESA_CALLBACK_URL` to a public HTTPS URL (use ngrok for dev)
4. Update `.env` with all M-Pesa values

---

## 🚀 DEPLOY BACKEND (Render / Railway)

```bash
# Set environment variables in your hosting dashboard:
DATABASE_URL=postgresql://...
JWT_SECRET=...
NODE_ENV=production
PORT=3000
```

Then update `BASE_URL` in `mobile/src/services/api.js` to your live server URL and rebuild the APK.

---

## 🎨 FEATURES

- ✅ Splash screen with animated progress
- ✅ 4-page onboarding (shown once)
- ✅ Multi-step registration (Student Nurse / Nurse / Vendor)
- ✅ Role-based navigation and tab bar
- ✅ Product catalog with search, category, gender filters, sort
- ✅ Product detail sheet with size/color selection
- ✅ Favorites (heart toggle, persisted to backend)
- ✅ Cart with quantity controls
- ✅ 4-step checkout: review → address → M-Pesa payment → success
- ✅ Role discounts (student 20%, nurse 10%)
- ✅ Order tracking with timeline
- ✅ Real-time messages (chat UI)
- ✅ Push notifications
- ✅ Profile editing + body measurements
- ✅ Sky-blue UEAB scrub branding
- ✅ Lab Coats category

---

*NurseWear Connect — Built for University of Eastern Africa, Baraton nursing students and practicing nurses.*
