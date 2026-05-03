import messaging, { getMessaging, requestPermission, getToken, AuthorizationStatus } from '@react-native-firebase/messaging';

let firebaseReady = false;

export async function initializeFirebaseMessaging() {
  try {
    // Modular API for v22+
    const authStatus = await requestPermission(getMessaging());

    const enabled =
      authStatus === AuthorizationStatus.AUTHORIZED ||
      authStatus === AuthorizationStatus.PROVISIONAL;

    if (!enabled) {
      return { enabled: false, token: null };
    }

    const token = await getToken(getMessaging());
    firebaseReady = true;
    return { enabled: true, token };
  } catch (error) {
    firebaseReady = false;
    if (__DEV__) {
      console.log('Firebase messaging is not configured yet:', error.message);
    }
    return { enabled: false, token: null };
  }
}

export function isFirebaseReady() {
  return firebaseReady;
}
