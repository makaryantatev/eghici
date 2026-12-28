const TOKEN_KEY = "eghici_token";

// Վերցնել պահված token-ը
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

// Պահել token-ը (մուտքից հետո)
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

// Ջնջել token-ը (ելք անելիս)
export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Մուտք գործա՞ծ է
export function isLoggedIn(): boolean {
  return !!getToken();
}