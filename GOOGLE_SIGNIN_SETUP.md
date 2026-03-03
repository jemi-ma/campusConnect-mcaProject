# Google Sign-In Setup Guide

## 🎯 Overview

Google Sign-In has been successfully integrated into your CampusConnect login page! This guide will help you complete the Firebase configuration to make it fully functional.

---

## ✅ What's Already Done

### Frontend
- ✅ Firebase SDK installed
- ✅ Firebase configuration file created (`frontend/src/utils/firebase.js`)
- ✅ Google Sign-In button added to LoginPage
- ✅ Authentication handler implemented
- ✅ Environment variables template created

### Backend
- ✅ Firebase Admin SDK installed
- ✅ Firebase Admin configuration created (`backend/src/config/firebase.js`)
- ✅ Google Sign-In verification endpoint (`POST /auth/google`)
- ✅ User creation/login logic implemented

---

## 🔧 Required Configuration Steps

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** (or select existing project)
3. Enter project name: `CampusConnect` (or your preferred name)
4. Follow the setup wizard
5. Click **"Create project"**

### Step 2: Enable Google Authentication

1. In Firebase Console, navigate to **Build** → **Authentication**
2. Click **"Get started"** (if first time)
3. Go to **"Sign-in method"** tab
4. Find **"Google"** in the providers list
5. Click on **Google**
6. Toggle the **Enable** switch
7. Enter a support email (your email address)
8. Click **"Save"**

### Step 3: Get Web App Configuration

1. In Firebase Console, click the **⚙️ gear icon** → **"Project settings"**
2. Scroll to **"Your apps"** section
3. Click the **Web icon** (`</>`) to add a web app
4. Enter app nickname: `CampusConnect Web`
5. Click **"Register app"**
6. Copy the `firebaseConfig` object shown

### Step 4: Configure Frontend Environment Variables

1. Open `frontend/.env` file
2. Replace the placeholder values with your Firebase config:

```env
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

3. Save the file
4. **Restart your frontend dev server** for changes to take effect

### Step 5: Get Firebase Service Account (Backend)

1. In Firebase Console → **Project settings** → **"Service accounts"** tab
2. Click **"Generate new private key"**
3. Click **"Generate key"** in the confirmation dialog
4. A JSON file will download - **keep this secure!**
5. Save it as `firebase-service-account.json`

### Step 6: Configure Backend

**Option A: Using Environment Variable (Recommended for Production)**

1. Open the downloaded JSON file
2. Copy its entire contents
3. Add to `backend/.env`:

```env
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"your-project",...}
```

**Option B: Using File (Development)**

1. Place `firebase-service-account.json` in `backend/src/config/`
2. Update `backend/src/config/firebase.js` to load from file
3. **Important:** Add to `.gitignore`:

```
firebase-service-account.json
```

### Step 7: Restart Servers

After configuring environment variables, restart both servers:

```bash
# Stop current servers (Ctrl+C in each terminal)

# Restart backend
cd d:\project_mini\campusminiproject\backend
npm run dev

# Restart frontend
cd d:\project_mini\campusminiproject\frontend
npm run dev
```

---

## 🧪 Testing the Integration

### 1. Navigate to Login Page
- Open browser to `http://localhost:5173/login`

### 2. Test Google Sign-In
- Click the **"Sign in with Google"** button
- Select your Google account in the popup
- Grant permissions if prompted
- You should be redirected to the student dashboard

### 3. Verify in Database
- Check your MongoDB database
- A new user should be created with:
  - Email from Google account
  - Name from Google account
  - Role: `student` (default)
  - `isApproved: true`

### 4. Test Existing User Login
- Sign out
- Try signing in with Google again
- Should log you in without creating duplicate user

---

## 🎨 UI Features

The Google Sign-In button includes:
- ✨ Official Google logo with brand colors
- 🎯 Hover animations and smooth transitions
- 📱 Responsive design
- ⚡ Loading states and error handling
- 🔄 "OR" divider between email/password and Google sign-in

---

## 🔒 Security Notes

> [!WARNING]
> **Never commit sensitive credentials to version control!**

- ✅ `firebase-service-account.json` should be in `.gitignore`
- ✅ Use environment variables for production
- ✅ Keep Firebase API keys secure
- ✅ The service account file grants admin access - protect it!

---

## 🐛 Troubleshooting

### "Firebase Admin not initialized" Error
- **Cause:** Missing service account credentials
- **Fix:** Complete Step 5 & 6 above

### "Invalid or expired token" Error
- **Cause:** Frontend Firebase config not set
- **Fix:** Complete Step 4 and restart frontend server

### Popup Blocked
- **Cause:** Browser blocking popups
- **Fix:** Allow popups for localhost in browser settings

### "Email already in use" (Traditional Sign-Up)
- **Cause:** User already created via Google Sign-In
- **Fix:** Use Google Sign-In button to log in

---

## 📝 Default User Settings

When users sign in with Google for the first time:
- **Role:** `student` (auto-approved)
- **Department:** `General`
- **Roll Number:** `GOOGLE-{timestamp}`
- **Course:** `Not specified`

Users can update their profile after signing in.

---

## 🎯 Next Steps

After completing the configuration:

1. ✅ Test the Google Sign-In flow
2. ✅ Verify user creation in database
3. ✅ Test role-based redirects
4. 📱 Consider adding profile completion flow for Google users
5. 🔐 Set up Firebase security rules (optional)
6. 📊 Monitor authentication in Firebase Console

---

## 📚 File Reference

### Modified Files
- [`frontend/src/pages/LoginPage.jsx`](file:///d:/project_mini/campusminiproject/frontend/src/pages/LoginPage.jsx) - Login page with Google Sign-In button
- [`backend/src/routes/authRoutes.js`](file:///d:/project_mini/campusminiproject/backend/src/routes/authRoutes.js) - Auth routes with Google endpoint

### New Files
- [`frontend/src/utils/firebase.js`](file:///d:/project_mini/campusminiproject/frontend/src/utils/firebase.js) - Firebase configuration
- [`frontend/.env`](file:///d:/project_mini/campusminiproject/frontend/.env) - Environment variables (needs your config)
- [`backend/src/config/firebase.js`](file:///d:/project_mini/campusminiproject/backend/src/config/firebase.js) - Firebase Admin setup

---

## ❓ Need Help?

If you encounter issues:
1. Check browser console for errors
2. Check backend terminal for error messages
3. Verify all environment variables are set correctly
4. Ensure both servers are restarted after config changes
5. Check Firebase Console for authentication logs

---

**Happy coding! 🚀**
