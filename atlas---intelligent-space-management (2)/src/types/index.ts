export type UserRole = 'student' | 'instructor' | 'admin';
export type RoomStatus = 'available' | 'occupied' | 'maintenance';
export type SessionStatus = 'active' | 'completed' | 'early-out';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  course?: string;
  year_level?: number;
  access_pass_id: string;
  pass_expires_at?: string;
  notifications_enabled: boolean;
  fcm_token?: string;
  total_sessions: number;
  avatar_url?: string;
}

export interface Room {
  id: string;
  name: string;
  floor: string;
  building: string;
  status: RoomStatus;
  current_session_id?: string;
  capacity: number;
  is_bookable: boolean;
  instructor_only: boolean;
  lat?: number;
  lng?: number;
  geofence_radius: number;
}

export interface Session {
  id: string;
  user_id: string;
  room_id: string;
  start_time: string;
  end_time: string;
  planned_duration_seconds: number;
  actual_duration_seconds?: number;
  status: SessionStatus;
  access_pass_id: string;
  program?: string;
  year_level?: number;
}

export interface UserStats {
  total_sessions: number;
  unique_rooms: number;
  total_hours: number;
}

export interface LogEntry {
  id: string;
  roomName: string;
  type: 'in' | 'out' | 'scan';
  time: string;
  date: string;
  detail: string;
}
