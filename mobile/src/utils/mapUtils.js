import { DEFAULT_LOCATION } from '../config/env';

export function pointToCoordinate(point, fallback = DEFAULT_LOCATION) {
  if (!point?.coordinates || point.coordinates.length < 2) {
    return {
      latitude: fallback.latitude,
      longitude: fallback.longitude
    };
  }

  return {
    latitude: point.coordinates[1],
    longitude: point.coordinates[0]
  };
}

export function addressToCoordinate(address, fallback = DEFAULT_LOCATION) {
  return pointToCoordinate(address?.location, fallback);
}

export function getRegionForCoordinates(coordinates) {
  const valid = coordinates.filter(Boolean);
  if (!valid.length) return DEFAULT_LOCATION;

  const latitudes = valid.map((coordinate) => coordinate.latitude);
  const longitudes = valid.map((coordinate) => coordinate.longitude);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.8, 0.025),
    longitudeDelta: Math.max((maxLng - minLng) * 1.8, 0.025)
  };
}

export function distanceKm(from, to) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function toRadians(value) {
  return (value * Math.PI) / 180;
}
