export function validPosition(point) {
  return !!point && Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 90 &&
    Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180;
}

export function distanceMeters(from, to) {
  if (!validPosition(from) || !validPosition(to)) return null;
  const radians = degrees => degrees * Math.PI / 180;
  const lat = radians(to.latitude - from.latitude);
  const lon = radians(to.longitude - from.longitude);
  const a = Math.sin(lat / 2) ** 2 + Math.cos(radians(from.latitude)) *
    Math.cos(radians(to.latitude)) * Math.sin(lon / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

export function targetStatus(position, target) {
  const distance = distanceMeters(position, target);
  if (distance === null || !Number.isFinite(target.radiusMeters) || target.radiusMeters <= 0) return null;
  return { distance, near: distance <= target.radiusMeters };
}
