import { createClient } from '@supabase/supabase-js';
import { Session } from '../types';

const rawUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

// Check if variables are missing or literally set to "undefined" string
const isValidString = (val: any) => typeof val === 'string' && val.length > 0 && val !== 'undefined';

export const isSupabaseConfigured = Boolean(
  isValidString(rawUrl) && 
  isValidString(supabaseAnonKey)
);

const supabaseUrl = isValidString(rawUrl) 
  ? rawUrl.split('/rest/v1')[0].replace(/\/$/, '')
  : 'https://placeholder-project.supabase.co';

// We use a placeholder client if not configured to avoid crashing on import.
// Always check isSupabaseConfigured before making real backend calls.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    })
  : createClient('https://placeholder-project.supabase.co', 'placeholder-key', {
      auth: {
        persistSession: false
      }
    });

export async function getRooms() {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .order('name');
    
  if (error) {
    console.error('Supabase error:', error);
    return null;
  }
  return data;
}

export async function getUserStats(userId: string) {
  const { data, error } = await supabase.rpc('get_user_stats', { p_uid: userId });
  if (error) throw error;
  return data;
}

export async function createSession(session: Omit<Session, 'id'>) {
  if (!isSupabaseConfigured) return { id: `s-${Date.now()}` };
  
  const { data, error } = await supabase
    .from('sessions')
    .insert([session])
    .select()
    .single();
    
  if (error) {
    console.error('Error creating session:', error);
    return { id: `s-${Date.now()}` };
  }
  
  // Also update room status
  await updateRoomStatus(session.room_id, 'occupied');
  
  return data;
}

export async function updateRoomStatus(roomId: string, status: 'available' | 'occupied' | 'maintenance') {
  if (!isSupabaseConfigured) return;
  
  const { error } = await supabase
    .from('rooms')
    .update({ status })
    .eq('id', roomId);
    
  if (error) console.error('Error updating room status:', error);
}

export async function endSession(sessionId: string, roomId: string) {
  if (!isSupabaseConfigured) return;
  
  const { error } = await supabase
    .from('sessions')
    .update({ status: 'completed', end_time: new Date().toISOString() })
    .eq('id', sessionId);
    
  if (error) console.error('Error ending session:', error);
  
  // Set room back to available
  await updateRoomStatus(roomId, 'available');
}
