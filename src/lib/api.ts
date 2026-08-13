const API_BASE_URL = import.meta.env.PUBLIC_API_BASE_URL;

export async function fetchApi(path: string) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      console.error("API ERROR:", path, res.status);
      return [];
    }

    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch (err) {
    console.error("FETCH FAILED:", path, err);
    return [];
  }
}

export function storageUrl(path?: string, fallback = "") {
  if (!path) return fallback;
  if (path.startsWith("http")) return path;

  return `${API_BASE_URL}/storage/${path}`;
}
