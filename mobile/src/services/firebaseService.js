import messaging from '@react-native-firebase/messaging';

let firebaseReady = false;

export async function initializeFirebaseMessaging() {
  try {
    const permission = await messaging().requestPermission();
    const enabled =
      permission === messaging.AuthorizationStatus.AUTHORIZED ||
      permission === messaging.AuthorizationStatus.PROVISIONAL;

    if (!enabled) {
      return { enabled: false, token: null };
    }

    const token = await messaging().getToken();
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
