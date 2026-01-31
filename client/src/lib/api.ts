import { auth } from "./firebase";

export async function apiRequest(method: string, path: string, body?: any) {
    const token = await auth.currentUser?.getIdToken();
    const res = await fetch(path, {
        method,
        headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({ message: "Unknown error" }));
        throw new Error(error.message || "API request failed");
    }

    if (res.status === 204) return null;
    return res.json();
}
