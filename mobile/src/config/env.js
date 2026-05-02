export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000/api/v1';
export const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
export const HAS_GOOGLE_MAPS = GOOGLE_MAPS_API_KEY.trim().length > 0 && !GOOGLE_MAPS_API_KEY.includes('replace-with');

export const DEFAULT_LOCATION = {
  latitude: 15.8267,
  longitude: 78.0373,
  latitudeDelta: 0.045,
  longitudeDelta: 0.045
};
