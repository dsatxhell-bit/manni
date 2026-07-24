import {redirect} from 'next/navigation'; import {createClient} from '@/lib/supabase/server'; import type {Profile} from '@/types/database';
export async function currentUser(){const s=await createClient();const {data:{user}}=await s.auth.getUser();return user}
export async function currentProfile(){const user=await currentUser();if(!user)return null;const s=await createClient();const {data}=await s.from('profiles').select('*').eq('id',user.id).single();return data as Profile|null}
export async function requireUser(next='/account'){const user=await currentUser();if(!user)redirect(`/login?redirect=${encodeURIComponent(next)}`);return user}
export async function requireAdmin(){const p=await currentProfile();if(!p?.is_admin)redirect('/');return p}
