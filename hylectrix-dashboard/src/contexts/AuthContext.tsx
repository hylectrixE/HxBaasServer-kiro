/**
 * Authentication Context for React state management
 */

import { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { AuthState, AuthContextType, LoginCredentials, User } from '../types/auth';
import { authService } from '../services/authService';
import { tokenStorage } from '../utils/tokenStorage';

// Initial state
const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Action types
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string; refreshToken: string } }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'TOKEN_REFRESH_SUCCESS'; payload: string }
  | { type: 'TOKEN_REFRESH_FAILURE' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'INITIALIZE_AUTH'; payload: { user: User; token: string; refreshToken: string } | null };

// Reducer function
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };

    case 'TOKEN_REFRESH_SUCCESS':
      return {
        ...state,
        token: action.payload,
        error: null,
      };

    case 'TOKEN_REFRESH_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        error: 'Session expired. Please login again.',
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'INITIALIZE_AUTH':
      if (action.payload) {
        return {
          ...state,
          user: action.payload.user,
          token: action.payload.token,
          refreshToken: action.payload.refreshToken,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        };
      } else {
        return {
          ...state,
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        };
      }

    default:
      return state;
  }
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component props
interface AuthProviderProps {
  children: ReactNode;
}

// Provider component
export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize authentication state from storage
  useEffect(() => {
    let isMounted = true;
    
    const initializeAuth = async () => {
      try {
        const storedUser = tokenStorage.getUser();
        const storedToken = tokenStorage.getToken();
        const storedRefreshToken = tokenStorage.getRefreshToken();

        // Debug: Log stored user data
        console.log('AuthContext initialization - Stored user:', storedUser);
        console.log('AuthContext initialization - User customerId:', storedUser?.customerId);

        if (!isMounted) return; // Prevent state updates if component unmounted

        if (storedUser && storedToken) {
          // Check if token is valid
          const isValidToken = tokenStorage.hasValidToken();
          console.log('AuthContext initialization - Token valid:', isValidToken);
          
          if (isValidToken) {
            if (isMounted) {
              dispatch({
                type: 'INITIALIZE_AUTH',
                payload: {
                  user: storedUser,
                  token: storedToken,
                  refreshToken: storedRefreshToken || storedToken,
                },
              });
            }
          } else {
            // Try to refresh token if available
            if (storedRefreshToken) {
              try {
                console.log('AuthContext initialization - Attempting token refresh');
                const newToken = await authService.refreshToken();
                const updatedUser = tokenStorage.getUser(); // Get updated user data
                
                if (isMounted) {
                  dispatch({
                    type: 'INITIALIZE_AUTH',
                    payload: {
                      user: updatedUser || storedUser,
                      token: newToken,
                      refreshToken: storedRefreshToken,
                    },
                  });
                }
              } catch (refreshError) {
                console.log('AuthContext initialization - Token refresh failed:', refreshError);
                tokenStorage.clearAll();
                if (isMounted) {
                  dispatch({ type: 'INITIALIZE_AUTH', payload: null });
                }
              }
            } else {
              // No refresh token, clear storage
              tokenStorage.clearAll();
              if (isMounted) {
                dispatch({ type: 'INITIALIZE_AUTH', payload: null });
              }
            }
          }
        } else {
          // No stored credentials
          console.log('AuthContext initialization - No stored credentials');
          if (isMounted) {
            dispatch({ type: 'INITIALIZE_AUTH', payload: null });
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        tokenStorage.clearAll();
        if (isMounted) {
          dispatch({ type: 'INITIALIZE_AUTH', payload: null });
        }
      }
    };

    // Initialize immediately, no delay needed
    initializeAuth();
    
    return () => {
      isMounted = false;
    };
  }, []); // Empty dependency array - only run once on mount

  // Login function - memoized to prevent re-renders
  const login = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    dispatch({ type: 'LOGIN_START' });

    try {
      const authResponse = await authService.login(credentials);
      
      // Ensure the login success is dispatched synchronously
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: authResponse.user,
          token: authResponse.token,
          refreshToken: authResponse.refreshToken,
        },
      });
      
      // Add a small delay to ensure state is updated before navigation
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw error;
    }
  }, []);

  // Logout function - memoized to prevent re-renders
  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  // Refresh token function - memoized to prevent re-renders
  const refreshToken = useCallback(async (): Promise<string> => {
    try {
      const newToken = await authService.refreshToken();
      dispatch({ type: 'TOKEN_REFRESH_SUCCESS', payload: newToken });
      return newToken;
    } catch (error) {
      dispatch({ type: 'TOKEN_REFRESH_FAILURE' });
      throw error;
    }
  }, []);

  // Clear error function - memoized to prevent re-renders
  const clearError = useCallback((): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // Context value - memoized to prevent infinite re-renders
  const contextValue: AuthContextType = useMemo(() => ({
    state,
    login,
    logout,
    refreshToken,
    clearError,
  }), [state, login, logout, refreshToken, clearError]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

// Export context for testing purposes
export { AuthContext };