// src/services/customerAuthFetch.js
import store from "../store/store";
import { setAccessToken, logout } from "../features/authSlice";

let refreshPromise = null;

export async function refreshCustomerToken(baseUrl = "") {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await fetch(`${baseUrl}/customer/refresh`, {
        method: "POST",
        credentials: "include", // sends refresh token cookie if your backend uses cookies
      });

      if (!res.ok) {
        store.dispatch(logout());
        throw new Error("Session expired. Please log in again.");
      }

      const data = await res.json();
      const nextToken = data.access_token || data.accessToken || "";

      if (!nextToken) {
        store.dispatch(logout());
        throw new Error("Refresh response did not include an access token.");
      }

      store.dispatch(setAccessToken(nextToken));
      return nextToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function customerAuthFetch(url, options = {}, baseUrl = "") {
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

  const currentToken = store.getState().auth.access_token;
  let response = await sendWithToken(currentToken);

  if (response.status === 401 && !options._retried) {
    const freshToken = await refreshCustomerToken(baseUrl);
    response = await sendWithToken(freshToken);
  }

  return response;
}