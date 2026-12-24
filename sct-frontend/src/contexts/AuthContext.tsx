import {useCallback, useEffect,useState, type ReactNode} from 'react';
import type {User} from "../api/user"
import {AUTH_EXPIRED_EVENT} from "../api/config"
import {isExpired,tokenExpiry} from "../lib/jwt"
import { AuthContext } from "./useAuth";

/** The saved token, but only if it hasn't expired. */
function readSavedToken(): string | null {
  const token = localStorage.getItem("token");
  return token !== null && !isExpired(token) ? token : null;
}



function readSavedUser(): User | null {
  const saved = localStorage.getItem("user");
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function AuthProvider({children}: {children: ReactNode}){
    const[user, setUser] = useState<User | null>(() => (readSavedToken() ? readSavedUser() : null));
    const[token,setToken] = useState<string | null>(readSavedToken);
  // True when a token was saved but had already expired when the app opened
  const [sessionExpired, setSessionExpired] = useState(
    () => localStorage.getItem("token") !== null && readSavedToken() === null,
  );

  const endSession = useCallback((expired: boolean) => {
    setUser(null);
    setToken(null);
    setSessionExpired(expired);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);


    function login(newUser: User, newToken: string){
        setUser(newUser);
        setToken(newToken);
          setSessionExpired(false);
        localStorage.setItem("token", newToken);
         localStorage.setItem("user", JSON.stringify(newUser));
    }

    // The server rejected our token: apiFetch saw a 401
  useEffect(() => {
    const onExpired = () => endSession(true);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [endSession]);


   // The token runs out while the app is open: sign out at that exact moment
  useEffect(() => {
    if (!token) return;
    const expiry = tokenExpiry(token);
    if (expiry === null) return;
    const timer = setTimeout(() => endSession(true), Math.max(0, expiry - Date.now()));
    return () => clearTimeout(timer);
  }, [token, endSession]);

    
    return (
    <AuthContext.Provider
      value={{ user, token, isLoggedIn: token !== null, sessionExpired, login, logout: () => endSession(false) }}
    >
      {children}
    </AuthContext.Provider>
  );
}