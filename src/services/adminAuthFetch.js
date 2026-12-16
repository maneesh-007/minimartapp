import store from "../store/store";
import { clearAdmin, setAdmin, setAdminAccessToken } from "../features/adminSlice";
import { useDispatch } from "react-redux";

let adminRefreshPromise = null;

export async function refreshAdminToken(baseUrl = "") {
  if (!adminRefreshPromise) {
    adminRefreshPromise = (async () => {
      const normalizedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;

      const res = await fetch(`${normalizedBase}/admin/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) {
        store.dispatch(clearAdmin());
        throw new Error("Session expired. Please log in again.");
      }

      const data = await res.json();
      const nextToken = data.access_token || data.accessToken || "";

      if (!nextToken) {
        store.dispatch(clearAdmin());
        throw new Error("Refresh response did not include an access token.");
      }

      // Set token first so state has a valid token even if /details fails
      store.dispatch(setAdminAccessToken(nextToken));

      try {
        const detailsRes = await fetch(`${normalizedBase}/admin/details`, {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${nextToken}`,
          },
        });

        if (detailsRes.ok) {
          const details = await detailsRes.json();
          store.dispatch(
            setAdmin({
              access_token: nextToken,
              name: details.name ?? details.admin_name ?? "",
              email: details.email ?? "",
            })
          );
        }
      } catch (err) {
        console.error("Failed to load admin details after refresh:", err);
      }

      return nextToken;
    })().finally(() => {
      adminRefreshPromise = null;
    });
  }

  return adminRefreshPromise;
}

export async function adminAuthFetch(url, options = {}, baseUrl = "") {
  const sendWithToken = (token) => {
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return fetch(url, {
      ...options,
      headers,
    });
  };

  const currentToken = store.getState().admin.access_token;
  let response = await sendWithToken(currentToken);

  if (response.status === 401 && !options._retried) {
    const freshToken = await refreshAdminToken(baseUrl);
    response = await sendWithToken(freshToken, { ...options, _retried: true });
  }

  return response;
}