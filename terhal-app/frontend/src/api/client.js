const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export async function getDestinations(filters = {}) {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => Boolean(value))
  );
  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_URL}/destinations${query}`);
  return handle(res);
}

export async function getFilterOptions() {
  const res = await fetch(`${API_URL}/destinations/filters`);
  return handle(res);
}

export async function sendChatMessage(message, history) {
  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history })
  });
  return handle(res);
}
