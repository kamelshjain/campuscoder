'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

/**
 * ProtectedRoute component that wraps pages requiring authentication
 * Redirects to login if user is not authenticated
 * @param {string|string[]} requiredRole - Single role or array of allowed roles
 */
export default function ProtectedRoute({ children, requiredRole = null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') {
          router.push('/login');
        } else if (event === 'SIGNED_IN' && session) {
          await fetchUserProfile(session.user.id);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const checkAuth = async () => {
    try {
      // Check session first
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error || !session) {
        localStorage.removeItem('userProfile');
        setLoading(false);
        router.push('/login');
        return;
      }

      // Check cache for instant load
      const cachedUser = localStorage.getItem('userProfile');
      if (cachedUser) {
        try {
          const userData = JSON.parse(cachedUser);
          setUser(userData);
          
          // Verify role if required
          if (requiredRole) {
            const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
            if (!allowedRoles.includes(userData.role)) {
              setLoading(false);
              router.push('/dashboard');
              return;
            }
          }
          
          // Set loading false immediately with cached data
          setLoading(false);
          
          // Refresh in background without blocking
          fetchUserProfile(session.user.id, session);
          return;
        } catch (e) {
          console.error('Error parsing cached user:', e);
        }
      }

      // No cache - fetch from database or use session fallback
      await fetchUserProfile(session.user.id, session);
      setLoading(false);
    } catch (error) {
      console.error('Auth check error:', error);
      setLoading(false);
      
      // Try to get session as last resort
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const fallbackUser = {
            id: session.user.id,
            email: session.user.email,
            role: session.user.user_metadata?.role || 'student',
            college_id: session.user.user_metadata?.college_id || null
          };
          setUser(fallbackUser);
          localStorage.setItem('userProfile', JSON.stringify(fallbackUser));
        } else {
          router.push('/login');
        }
      } catch {
        router.push('/login');
      }
    }
  };

  const fetchUserProfile = async (userId, session) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, role, college_id')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        
        // Fallback to session data if database query fails
        if (!user && session) {
          const fallbackUser = {
            id: session.user.id,
            email: session.user.email,
            role: session.user.user_metadata?.role || 'student',
            college_id: session.user.user_metadata?.college_id || null
          };
          setUser(fallbackUser);
          localStorage.setItem('userProfile', JSON.stringify(fallbackUser));
        }
        return;
      }

      // Check if user has required role
      if (requiredRole) {
        const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        if (!allowedRoles.includes(data.role)) {
          console.error('User does not have required role');
          router.push('/dashboard');
          return;
        }
      }

      setUser(data);
      // Cache for faster subsequent loads
      localStorage.setItem('userProfile', JSON.stringify(data));
    } catch (error) {
      console.error('Error fetching user profile:', error);
      
      // Fallback to session data if database query fails
      if (!user && session) {
        const fallbackUser = {
          id: session.user.id,
          email: session.user.email,
          role: session.user.user_metadata?.role || 'student',
          college_id: session.user.user_metadata?.college_id || null
        };
        setUser(fallbackUser);
        localStorage.setItem('userProfile', JSON.stringify(fallbackUser));
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return children;
}
