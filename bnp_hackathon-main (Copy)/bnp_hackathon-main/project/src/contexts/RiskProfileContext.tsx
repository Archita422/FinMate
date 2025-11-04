import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { RiskProfile } from '../lib/types';

interface RiskProfileContextType {
  riskProfile: RiskProfile | null;
  loading: boolean;
  hasRiskProfile: boolean;
  saveRiskProfile: (profile: Partial<RiskProfile>) => Promise<void>;
  updateRiskProfile: (profile: Partial<RiskProfile>) => Promise<void>;
  calculateRiskScore: (profile: Partial<RiskProfile>) => number;
  getRiskBand: (score: number) => { label: string; color: string; bg: string };
  getPortfolioAllocation: (score: number) => Array<{
    name: string;
    percentage: number;
    color: string;
    description: string;
  }>;
}

const RiskProfileContext = createContext<RiskProfileContextType | undefined>(undefined);

export function RiskProfileProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [riskProfile, setRiskProfile] = useState<RiskProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Ensure a profile row exists for the given user id (to satisfy FK constraints)
  const ensureProfileExists = async (userId: string) => {
    try {
      const pf: any = (supabase.from('profiles') as any);
      const { data: existing, error: selErr } = await pf.select('id').eq('id', userId).maybeSingle();
      if (selErr) {
        // If selecting fails, throw so caller can handle (likely RLS/permission issue)
        console.error('profiles select error', selErr);
        throw new Error(selErr.message || JSON.stringify(selErr));
      }
      if (!existing) {
        // try to obtain username from auth session
        let username = user?.email?.split('@')[0];
        try {
          const sessionResp = await supabase.auth.getSession();
          const email = sessionResp.data?.session?.user?.email;
          if (!username && email) username = email.split('@')[0];
        } catch (e) {
          // ignore
        }
        const base = (username ?? `user_${userId.slice(0, 6)}`).replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 24);

        // Try inserting with a unique username; if username already taken, try alternatives
        let inserted = false;
        let lastErr: any = null;
        for (let i = 0; i < 5 && !inserted; i++) {
          const candidate = i === 0 ? base : `${base}_${userId.slice(0, 4)}${Math.floor(Math.random() * 9000) + 1000}`;
          try {
            const { error: insErr } = await pf.insert({ id: userId, username: candidate } as any).select().maybeSingle();
            if (insErr) {
              lastErr = insErr;
              const msg = (insErr && insErr.message) ? insErr.message.toLowerCase() : '';
              // if duplicate username, try next candidate; otherwise fail
              if (/duplicate|unique|profiles_username_key|already exists/.test(msg)) {
                continue;
              }
              console.error('profiles insert error', insErr);
              throw new Error(insErr.message || JSON.stringify(insErr));
            }
            inserted = true;
          } catch (e) {
            lastErr = e;
            // if it's a duplicate we continue; otherwise rethrow
            const msg = (e && (e as any).message) ? (e as any).message.toLowerCase() : '';
            if (/duplicate|unique|profiles_username_key|already exists/.test(msg)) {
              continue;
            }
            throw e;
          }
        }

        if (!inserted) {
          console.error('profiles insert ultimately failed', lastErr);
          throw new Error(lastErr?.message || JSON.stringify(lastErr) || 'Failed to create profile row');
        }
      }
    } catch (e) {
      console.error('ensureProfileExists error', e);
      throw e;
    }
  };

  useEffect(() => {
    if (user) {
      loadRiskProfile();
    } else {
      setRiskProfile(null);
      setLoading(false);
    }
  }, [user]);

  const loadRiskProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('risk_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error loading risk profile:', error);
      } else {
        setRiskProfile(data);
      }
    } catch (error) {
      console.error('Error loading risk profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateRiskScore = (profile: Partial<RiskProfile>): number => {
    let score = 0;

    // Age scoring
    if (profile.age! <= 25) score += 20;
    else if (profile.age! <= 35) score += 15;
    else if (profile.age! <= 45) score += 10;
    else if (profile.age! <= 60) score += 5;
    else score += 0;

    // Income scoring
    if (profile.income! >= 200000) score += 20;
    else if (profile.income! >= 100000) score += 15;
    else if (profile.income! >= 60000) score += 10;
    else if (profile.income! >= 30000) score += 5;
    else score += 0;

    // Dependents scoring
    if (profile.dependents === 0) score += 20;
    else if (profile.dependents === 1) score += 15;
    else if (profile.dependents === 2) score += 10;
    else if (profile.dependents === 3) score += 5;
    else score += 0;

    // EMI burden scoring
    const emiRatio = (profile.emi_burden! / profile.income!) * 100;
    if (emiRatio < 15) score += 15;
    else if (emiRatio < 30) score += 10;
    else if (emiRatio < 50) score += 5;
    else score += 0;

    // Employment type scoring
    if (profile.employment_type === 'Salaried') score += 10;
    else if (profile.employment_type === 'Self-employed') score += 5;
    else score -= 5;

    // Emergency fund scoring
    if (profile.emergency_fund_months! >= 6) score += 15;
    else if (profile.emergency_fund_months! >= 3) score += 10;
    else score -= 10;

    // Investment horizon scoring
    if (profile.investment_horizon! >= 10) score += 15;
    else if (profile.investment_horizon! >= 5) score += 10;
    else score -= 5;

    // Growth preference scoring
    if (profile.growth_preference === 'Aggressive') score += 20;
    else if (profile.growth_preference === 'Moderate') score += 10;
    else score -= 10;

    return Math.max(0, Math.min(100, score));
  };

  const getRiskBand = (score: number) => {
    if (score < 35) return { label: 'Conservative', color: '#004C3F', bg: '#E0F2F1' };
    if (score < 66) return { label: 'Moderate', color: '#007C5C', bg: '#B2DFDB' };
    return { label: 'Aggressive', color: '#00A388', bg: '#80CBC4' };
  };

  const getPortfolioAllocation = (score: number) => {
    if (score < 35) {
      return [
        { name: 'FD/RD', percentage: 40, color: '#004C3F', description: 'Safe fixed returns' },
        { name: 'Debt Funds', percentage: 30, color: '#007C5C', description: 'Low-risk bonds' },
        { name: 'Index Funds', percentage: 20, color: '#00A388', description: 'Market tracking' },
        { name: 'Equity SIP', percentage: 10, color: '#1C1C1C', description: 'Growth potential' },
        { name: 'Smallcases', percentage: 0, color: '#D8A47F', description: 'Thematic investing' },
        { name: 'Crypto', percentage: 0, color: '#B0BEC5', description: 'High risk/reward' },
      ];
    } else if (score < 66) {
      return [
        { name: 'FD/RD', percentage: 20, color: '#004C3F', description: 'Safe fixed returns' },
        { name: 'Debt Funds', percentage: 20, color: '#007C5C', description: 'Low-risk bonds' },
        { name: 'Index Funds', percentage: 30, color: '#00A388', description: 'Market tracking' },
        { name: 'Equity SIP', percentage: 20, color: '#1C1C1C', description: 'Growth potential' },
        { name: 'Smallcases', percentage: 10, color: '#D8A47F', description: 'Thematic investing' },
        { name: 'Crypto', percentage: 0, color: '#B0BEC5', description: 'High risk/reward' },
      ];
    } else {
      return [
        { name: 'FD/RD', percentage: 10, color: '#004C3F', description: 'Safe fixed returns' },
        { name: 'Debt Funds', percentage: 10, color: '#007C5C', description: 'Low-risk bonds' },
        { name: 'Index Funds', percentage: 25, color: '#00A388', description: 'Market tracking' },
        { name: 'Equity SIP', percentage: 30, color: '#1C1C1C', description: 'Growth potential' },
        { name: 'Smallcases', percentage: 20, color: '#D8A47F', description: 'Thematic investing' },
        { name: 'Crypto', percentage: 5, color: '#B0BEC5', description: 'High risk/reward' },
      ];
    }
  };

  const saveRiskProfile = async (profile: Partial<RiskProfile>) => {
    // Ensure we have a user id; fall back to Supabase session if context hasn't populated yet
    let userId = user?.id;
    if (!userId) {
      try {
        const sessionResp = await supabase.auth.getSession();
        userId = sessionResp.data?.session?.user?.id ?? undefined;
        if (!userId) {
          const { data } = await supabase.auth.getUser();
          userId = data.user?.id ?? undefined;
        }
      } catch (e) {
        // will throw below
      }
    }

    if (!userId) throw new Error('User not authenticated');

    const riskScore = calculateRiskScore(profile);
    // normalize payload: ensure required fields are present and typed
    const profileData = {
      age: Number(profile.age ?? 0),
      income: Number(profile.income ?? 0),
      emi_burden: Number(profile.emi_burden ?? 0),
      dependents: Number(profile.dependents ?? 0),
      employment_type: profile.employment_type ?? 'Salaried',
      emergency_fund_months: Number(profile.emergency_fund_months ?? 0),
      investment_horizon: Number(profile.investment_horizon ?? 1),
      growth_preference: profile.growth_preference ?? 'Moderate',
      user_id: userId,
      risk_score: riskScore,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any;

    try {
      // Use an untyped reference to avoid strict supabase TS overload issues
      const rp: any = (supabase.from('risk_profiles') as any);
      // Check if a profile already exists for this user
      const { data: existing, error: selectErr } = await rp
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (selectErr) throw selectErr;

      if (existing) {
        const { data: updated, error: updateErr } = await rp
          .update(profileData as any)
          .eq('user_id', userId)
          .select()
          .maybeSingle();

        if (updateErr) throw updateErr;
        if (updated) setRiskProfile(updated as RiskProfile);
        else setRiskProfile({ ...(existing as any), ...(profileData as any) } as RiskProfile);
      } else {
        // ensure profiles entry exists to satisfy FK
        await ensureProfileExists(userId);
        let { data: inserted, error: insertErr } = await rp
          .insert(profileData as any)
          .select()
          .maybeSingle();

        if (insertErr) {
          const msg = insertErr.message || JSON.stringify(insertErr);
          // If it's a foreign key violation, try to ensure profile exists and retry once
          if (/foreign key|violat/i.test(msg)) {
            try {
              await ensureProfileExists(userId);
              const resp = await rp.insert(profileData as any).select().maybeSingle();
              inserted = resp.data;
              insertErr = resp.error;
            } catch (retryErr: any) {
              throw new Error(retryErr?.message || JSON.stringify(retryErr));
            }
          }
        }

        if (insertErr) throw insertErr;
        if (inserted) setRiskProfile(inserted as RiskProfile);
        else setRiskProfile(profileData as RiskProfile);
      }
    } catch (e: any) {
      console.error('saveRiskProfile error detail:', e);
      const msg = e?.message || (e?.error_description ?? JSON.stringify(e));
      throw new Error(msg || 'Failed to save risk profile');
    }
  };

  const updateRiskProfile = async (profile: Partial<RiskProfile>) => {
    // Ensure user id exists; fall back to session if needed
    let userId = user?.id;
    if (!userId) {
      try {
        const { data } = await supabase.auth.getUser();
        userId = data.user?.id ?? undefined;
      } catch (e) {
        // ignore
      }
    }

    if (!userId) throw new Error('User not authenticated');

    const riskScore = calculateRiskScore(profile);
    const payload = {
      age: profile.age !== undefined ? Number(profile.age) : undefined,
      income: profile.income !== undefined ? Number(profile.income) : undefined,
      emi_burden: profile.emi_burden !== undefined ? Number(profile.emi_burden) : undefined,
      dependents: profile.dependents !== undefined ? Number(profile.dependents) : undefined,
      employment_type: profile.employment_type,
      emergency_fund_months: profile.emergency_fund_months !== undefined ? Number(profile.emergency_fund_months) : undefined,
      investment_horizon: profile.investment_horizon !== undefined ? Number(profile.investment_horizon) : undefined,
      growth_preference: profile.growth_preference,
      risk_score: riskScore,
      updated_at: new Date().toISOString(),
    } as any;

    try {
      const rp: any = (supabase.from('risk_profiles') as any);
      await ensureProfileExists(userId);
      const { data, error } = await rp
        .update(payload as any)
        .eq('user_id', userId)
        .select()
        .maybeSingle();

      if (error) throw error;

      if (data) setRiskProfile(data as RiskProfile);
      else setRiskProfile(prev => prev ? { ...prev, ...payload } : null);
    } catch (e: any) {
      console.error('updateRiskProfile error detail:', e);
      const msg = e?.message || (e?.error_description ?? JSON.stringify(e));
      throw new Error(msg || 'Failed to update risk profile');
    }
  };

  const hasRiskProfile = riskProfile !== null;

  return (
    <RiskProfileContext.Provider
      value={{
        riskProfile,
        loading,
        hasRiskProfile,
        saveRiskProfile,
        updateRiskProfile,
        calculateRiskScore,
        getRiskBand,
        getPortfolioAllocation,
      }}
    >
      {children}
    </RiskProfileContext.Provider>
  );
}

export function useRiskProfile() {
  const context = useContext(RiskProfileContext);
  if (context === undefined) {
    throw new Error('useRiskProfile must be used within a RiskProfileProvider');
  }
  return context;
}
