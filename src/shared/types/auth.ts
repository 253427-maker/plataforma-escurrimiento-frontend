export type UserRole = 'admin' | 'tecnico' | 'analista' | 'productor' | 'consulta';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at?: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
