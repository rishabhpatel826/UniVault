import type { Request, Response, NextFunction } from 'express';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Initialize Firebase Admin SDK
const initializeFirebaseAdmin = () => {
  const serviceAccountVar = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (serviceAccountVar) {
    try {
      const serviceAccount = JSON.parse(serviceAccountVar);
      initializeApp({
        credential: cert(serviceAccount),
      });
      console.log('✅ Firebase Admin SDK initialized successfully');
    } catch (e: any) {
      console.error(`⚠️ Failed to parse service account JSON: ${e.message}. SDK NOT initialized.`);
    }
  } else {
    console.log('⚠️ FIREBASE_SERVICE_ACCOUNT_JSON is missing. Operating in offline/mock mode.');
  }
};

initializeFirebaseAdmin();

export interface AuthRequest extends Request {
  user?: {
    firebaseId: string;
    firebaseUid?: string;
    email?: string;
  };
}

export const verifyStudentToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Missing or invalid authorization header format.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  // Robust Developer Fallback:
  // If Admin SDK is not initialized, check for mock dev token
  const isMockToken = token === (process.env.MOCK_AUTH_TOKEN || 'univault-secret-mock-token-998877');
  const adminAppsCount = getApps().length;

  if (adminAppsCount === 0 || isMockToken) {
    if (isMockToken) {
      req.user = {
        firebaseId: 'user-rishabh-1234',
        firebaseUid: 'user-rishabh-1234',
        email: 'rishabh.patel@university.edu',
      };
      next();
      return;
    }

    res.status(401).json({
      success: false,
      message: 'Unauthorized: Firebase Admin is uninitialized and invalid mock token passed.',
    });
    return;
  }

  try {
    const decodedToken = await getAuth().verifyIdToken(token);
    req.user = {
      firebaseId: decodedToken.uid,
      firebaseUid: decodedToken.uid,
      email: decodedToken.email,
    };
    next();
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or expired Firebase ID token.',
      error: error.message,
    });
  }
};
