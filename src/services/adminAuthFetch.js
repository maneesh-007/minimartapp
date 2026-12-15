import store from '../store/store';
import {clearAdmin,setAdminAccessToken} from '../features/adminSlice'

let adminRefreshPromise = null;


export async function refreshAdminToken(baseUrl = "") {
  if (!adminRefreshPromise) {
    adminRefreshPromise = (async () => {
          const res = await fetch(`${baseUrl}/admin/refresh`, {
            method: "POST",
            credentials: "include", // sends refresh token cookie if your backend uses cookies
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
    
          store.dispatch(setAdminAccessToken(nextToken));
          return nextToken;
        })().finally(() => {
          adminRefreshPromise = null;
        });
  return adminRefreshPromise;
}   
}

export async function  adminAuthFetch(url, options = {}, baseUrl = ""){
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
    response = await sendWithToken(freshToken);
  }

  return response;
}