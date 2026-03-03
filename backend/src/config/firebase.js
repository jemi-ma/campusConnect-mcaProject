import admin from 'firebase-admin';

// Initialize Firebase Admin SDK
let firebaseAdmin;

try {
    if (!admin.apps.length) {
        // Check if we have service account credentials
        if (process.env.FIREBASE_SERVICE_ACCOUNT) {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
            firebaseAdmin = admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            });
            console.log('✅ Firebase Admin initialized with service account');
        } else {
            // Development mode - use project ID only
            // This allows basic token verification without full admin privileges
            firebaseAdmin = admin.initializeApp({
                projectId: 'campucconnect'
            });
            console.log('✅ Firebase Admin initialized with project ID (development mode)');
            console.log('ℹ️  For full features, add FIREBASE_SERVICE_ACCOUNT to .env');
        }
    } else {
        firebaseAdmin = admin.app();
    }
} catch (error) {
    console.error('❌ Firebase Admin initialization error:', error.message);
    console.warn('⚠️  Google Sign-In will not work until Firebase Admin is properly configured');
}

export const verifyIdToken = async (idToken) => {
    try {
        if (!firebaseAdmin) {
            throw new Error('Firebase Admin not initialized');
        }
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return decodedToken;
    } catch (error) {
        throw new Error(`Token verification failed: ${error.message}`);
    }
};

export default firebaseAdmin;
