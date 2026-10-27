export async function searchLocations(query, { signal, apiKey = import.meta.env?.VITE_GEOAPIFY_API_KEY } = {}) {
  const text = query.trim();
  if (text.replace(/\s/g, '').length < 3) return [];
  if (!apiKey?.trim() || apiKey === 'your_geoapify_api_key') {
    throw new Error('Address search is not configured. You can still choose a map pin or use GPS.');
  }
  const params = new URLSearchParams({ text, format: 'json', limit: '5', apiKey: apiKey.trim() });
  let response;
  try {
    response = await fetch(`https://api.geoapify.com/v1/geocode/autocomplete?${params}`, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Address search could not connect. Check your internet connection or choose a map pin.');
  }
  if (response.status === 401 || response.status === 403) {
    throw new Error('Address search access was denied. Check the Geoapify key and allowed origins.');
  }
  if (response.status === 429) throw new Error('Address search limit reached. Try later or choose a map pin.');
  if (!response.ok) throw new Error('Address search is unavailable. Try again or choose a map pin.');
  let data;
  try { data = await response.json(); } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Address search returned an unreadable response. Please try again.');
  }
  if (!Array.isArray(data.results)) throw new Error('Address search returned an unexpected response.');
  return data.results.filter(place => place && Number.isFinite(place.lat) &&
    Number.isFinite(place.lon) && Math.abs(place.lat) <= 90 && Math.abs(place.lon) <= 180)
    .slice(0, 5).map(place => ({
      name: place.formatted || place.name || 'Search result',
      latitude: place.lat,
      longitude: place.lon,
    }));
}
