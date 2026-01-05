import { supabase } from '@/lib/supabase';

/**
 * Get a fresh auth token, refreshing if necessary
 * @returns {Promise<string|null>} The access token or null if not authenticated
 */
export async function getFreshToken() {
  try {
    // Get current session
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }
    
    if (!session) {
      console.log('No active session');
      return null;
    }
    
    // Check if token is about to expire (within 5 minutes)
    const expiresAt = session.expires_at;
    const now = Math.floor(Date.now() / 1000);
    const timeUntilExpiry = expiresAt - now;
    
    // If token expires in less than 5 minutes, refresh it
    if (timeUntilExpiry < 300) {
      console.log('Token expiring soon, refreshing...');
      const { data: { session: newSession }, error: refreshError } = await supabase.auth.refreshSession();
      
      if (refreshError) {
        console.error('Error refreshing session:', refreshError);
        return null;
      }
      
      if (newSession) {
        console.log('Token refreshed successfully');
        return newSession.access_token;
      }
    }
    
    return session.access_token;
  } catch (error) {
    console.error('Error in getFreshToken:', error);
    return null;
  }
}

/**
 * Make an authenticated API request with automatic token refresh
 * @param {string} url - The API endpoint URL
 * @param {object} options - Fetch options
 * @returns {Promise<Response>} The fetch response
 */
export async function authenticatedFetch(url, options = {}) {
  const token = await getFreshToken();
  
  if (!token) {
    throw new Error('Not authenticated');
  }
  
  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
  
  return fetch(url, {
    ...options,
    headers
  });
}

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>}
 */
export async function isAuthenticated() {
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
}

/**
 * Redirect to login if not authenticated
 * @param {object} router - Next.js router instance
 */
export async function requireAuth(router) {
  const authenticated = await isAuthenticated();
  
  if (!authenticated) {
    router.push('/login');
    return false;
  }
  
  return true;
}

/**
 * Handle authentication errors
 * @param {Error} error - The error object
 * @param {object} router - Next.js router instance
 */
export function handleAuthError(error, router) {
  if (error.message.includes('JWT') || 
      error.message.includes('token') || 
      error.message.includes('expired') ||
      error.message.includes('invalid')) {
    console.log('Authentication error, redirecting to login...');
    router.push('/login');
  }
}
