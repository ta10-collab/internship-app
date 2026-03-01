// ============================================================
// Supabase データベース型定義
// ============================================================

export type Role = 'admin' | 'company' | 'student'
export type WorkType = 'remote' | 'onsite' | 'hybrid'
export type ApplicationStatus =
  | 'pending'
  | 'reviewing'
  | 'interview'
  | 'offered'
  | 'rejected'
  | 'withdrawn'

export interface Profile {
  id: string
  role: Role
  full_name: string | null
  email: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Company {
  id: string
  profile_id: string
  name: string
  description: string | null
  website: string | null
  industry: string | null
  logo_url: string | null
  created_at: string
  updated_at: string
}

export interface Job {
  id: string
  company_id: string
  title: string
  description: string
  requirements: string | null
  location: string | null
  work_type: WorkType | null
  salary_min: number | null
  salary_max: number | null
  duration: string | null
  is_published: boolean
  deadline: string | null
  created_at: string
  updated_at: string
}

export interface Application {
  id: string
  job_id: string
  student_id: string
  status: ApplicationStatus
  message: string | null
  created_at: string
  updated_at: string
}

// JOINしたデータ用の拡張型
export interface JobWithCompany extends Job {
  companies: Pick<Company, 'id' | 'name' | 'logo_url' | 'industry'>
}

export interface ApplicationWithJob extends Application {
  jobs: Pick<Job, 'id' | 'title' | 'location' | 'work_type'> & {
    companies: Pick<Company, 'id' | 'name' | 'logo_url'>
  }
}

export interface ApplicationWithStudent extends Application {
  profiles: Pick<Profile, 'id' | 'full_name' | 'email' | 'avatar_url'>
}

// ================================================================
// Supabase Database 型 (createBrowserClient/createServerClient の型引数)
// Views・Enums・CompositeTypes は必須フィールド
// ================================================================
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at' | 'updated_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>
        Relationships: []
      }
      companies: {
        Row: Company
        Insert: Omit<Company, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Company, 'id' | 'profile_id' | 'created_at'>>
        Relationships: []
      }
      jobs: {
        Row: Job
        Insert: Omit<Job, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Job, 'id' | 'company_id' | 'created_at'>>
        Relationships: []
      }
      applications: {
        Row: Application
        Insert: Omit<Application, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Application, 'id' | 'job_id' | 'student_id' | 'created_at'>>
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_my_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_company_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
