const API_BASE_URL = (
  import.meta.env.PUBLIC_API_BASE_URL ?? ""
).replace(/\/+$/, "");

export async function fetchApiClient(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  // Request unik pada setiap page load supaya selalu membaca data API terbaru.
  url.searchParams.set("_ts", Date.now().toString());

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    credentials: "omit",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status} ${response.statusText}`
    );
  }

  const json = await response.json();

  return Array.isArray(json?.data) ? json.data : [];
}

export function storageUrlClient(path, fallback = "") {
  if (!path) {
    return fallback;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${API_BASE_URL}/storage/${String(path).replace(/^\/+/, "")}`;
}

export function appUrl(path = "") {
  if (!path) {
    return API_BASE_URL;
  }

  return `${API_BASE_URL}/${String(path).replace(/^\/+/, "")}`;
}
