'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User as AppUser } from '@/lib/types';
import { supabase } from '@/lib/supabaseClient';
import { Session, User as AuthUser } from '@supabase/supabase-js';

interface AuthContextType {
  user: AppUser | null;
  login: (email: string, password: string) => Promise<{ error: any }>;
  logout: () => Promise<void>;
  loading: boolean;
  auth: AuthUser | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
            setAuthUser(session.user);
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();
            
            setUser({
                id: profile?.id,
                name: profile?.display_name || 'New User',
                email: session.user.email || '',
                college: profile?.college || '',
                phone: profile?.phone_number || '',
                avatar: profile?.avatar || 'avatar1',
                isAdmin: profile?.role === 'admin',
                reviews: [], // This is a limitation
                avgRating: 0, // This is a limitation
            });
        }
        setLoading(false);
    };

    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setAuthUser(session?.user ?? null);
        if (session?.user) {
             const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();
            
            setUser({
                id: profile?.id,
                name: profile?.display_name || 'New User',
                email: session.user.email || '',
                college: profile?.college || '',
                phone: profile?.phone_number || '',
                avatar: profile?.avatar || 'avatar1',
                isAdmin: profile?.role === 'admin',
                reviews: [], // This is a limitation
                avgRating: 0, // This is a limitation
            });
        } else {
            setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    return { error };
  };

  const logout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, auth: authUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
