# 🔐 Backend Firebase Setup - Final Step

## ✅ Frontend is Ready!
Your frontend is now fully configured with Firebase credentials and Google Sign-In will work for the UI part.

## 🔧 Backend Setup Required

To complete the integration, you need to configure the backend with Firebase Admin credentials.

### Step 1: Download Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **campucconnect**
3. Click the **⚙️ gear icon** → **Project settings**
4. Go to the **Service accounts** tab
5. Click **"Generate new private key"**
6. Click **"Generate key"** in the confirmation dialog
7. A JSON file will download automatically

### Step 2: Configure Backend

**Option A: Environment Variable (Recommended)**

1. Open the downloaded JSON file in a text editor
2. Copy the entire contents (it should be one line of JSON)
3. Open `backend/.env` file
4. Add this line:
```env
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"campucconnect",...paste entire JSON here...}
```

**Option B: File-based (Alternative)**

1. Rename the downloaded file to `firebase-service-account.json`
2. Move it to: `backend/src/config/firebase-service-account.json`
3. Make sure it's in `.gitignore` (already added)

### Step 3: Restart Backend Server

After adding the credentials:

```bash
# Stop the backend server (Ctrl+C in the backend terminal)
# Then restart:
cd d:\project_mini\campusminiproject\backend
npm run dev
```

---

## 🧪 Testing

Once backend is configured:

1. Open: `http://localhost:5173/login`
2. Click **"Sign in with Google"**
3. Select your Google account
4. You should be redirected to the student dashboard
5. Check your database - a new user should be created

---

## ⚠️ Important Notes

- **Don't commit** the service account JSON to git (it's already in .gitignore)
- The service account gives **admin access** to your Firebase project - keep it secure
- If you skip this step, Google Sign-In button will show an error when clicked

---

## 🎉 You're Almost Done!

Just download the service account key and add it to your backend `.env` file, then restart the backend server!
