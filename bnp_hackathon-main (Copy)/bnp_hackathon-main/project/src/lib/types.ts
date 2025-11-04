export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          description: string;
          amount: number;
          category: string;
          is_ai_classified: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          description: string;
          amount: number;
          category: string;
          is_ai_classified?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          description?: string;
          amount?: number;
          category?: string;
          is_ai_classified?: boolean;
          created_at?: string;
        };
      };
      risk_profiles: {
        Row: {
          id: string;
          user_id: string;
          age: number;
          income: number;
          emi_burden: number;
          dependents: number;
          employment_type: string;
          emergency_fund_months: number;
          investment_horizon: number;
          growth_preference: string;
          risk_score: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          age: number;
          income: number;
          emi_burden?: number;
          dependents?: number;
          employment_type: string;
          emergency_fund_months?: number;
          investment_horizon: number;
          growth_preference: string;
          risk_score?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          age?: number;
          income?: number;
          emi_burden?: number;
          dependents?: number;
          employment_type?: string;
          emergency_fund_months?: number;
          investment_horizon?: number;
          growth_preference?: string;
          risk_score?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      advisory_adjustments: {
        Row: {
          id: string;
          user_id: string;
          category: string;
          trim_percentage: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category: string;
          trim_percentage?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          category?: string;
          trim_percentage?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type Transaction = Database['public']['Tables']['transactions']['Row'];
export type RiskProfile = Database['public']['Tables']['risk_profiles']['Row'];
export type AdvisoryAdjustment = Database['public']['Tables']['advisory_adjustments']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];

export const CATEGORIES = [
  'Mandatory/Utility',
  'Non-mandatory',
  'Luxury',
  'Investment/Savings',
  'Travel'
] as const;

export type Category = typeof CATEGORIES[number];
