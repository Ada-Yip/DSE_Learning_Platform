import { supabase } from '@/lib/supabase';

export type AppUser = {
  uid: string;       // Supabase Auth user id (UUID)
  email: string;
  username: string;  // from profiles.username
};

export async function signUp(email: string, password: string, username: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Sign up failed');

  const { error: profileError } = await supabase
    .from('profiles')
    .insert({ id: data.user.id, username });

  if (profileError) throw new Error(profileError.message);
  return data.user;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data.user;
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    console.error('profile fetch error:', error.message);
  }

  return {
    uid: user.id,
    email: user.email ?? '',
    username: profile?.username ?? user.email ?? 'User',
  };
}