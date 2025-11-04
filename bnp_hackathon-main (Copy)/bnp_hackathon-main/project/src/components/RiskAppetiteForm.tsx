import { useState, useEffect } from 'react';
import { Shield, Info, CheckCircle, AlertCircle } from 'lucide-react';
import { useRiskProfile } from '../contexts/RiskProfileContext';
import { RiskProfile } from '../lib/types';

interface RiskAppetiteFormProps {
  onComplete?: () => void;
  isUpdate?: boolean;
}

export default function RiskAppetiteForm({ onComplete, isUpdate = false }: RiskAppetiteFormProps) {
  const { riskProfile, saveRiskProfile, updateRiskProfile, calculateRiskScore, getRiskBand, getPortfolioAllocation } = useRiskProfile();
  
  const [formData, setFormData] = useState<Partial<RiskProfile>>({
    age: 30,
    income: 50000,
    emi_burden: 0,
    dependents: 0,
    employment_type: 'Salaried',
    emergency_fund_months: 3,
    investment_horizon: 5,
    growth_preference: 'Moderate',
  });

  const [saving, setSaving] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (riskProfile && isUpdate) {
      setFormData(riskProfile);
    } else if (!isUpdate && riskProfile) {
      // If it's a new user but somehow has a profile, redirect to dashboard
      if (onComplete) {
        onComplete();
      }
    }
  }, [riskProfile, isUpdate, onComplete]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (isUpdate && riskProfile) {
        await updateRiskProfile(formData);
      } else {
        await saveRiskProfile(formData);
      }
      setShowResults(true);
      if (onComplete) {
        setTimeout(() => onComplete(), 2000);
      }
    } catch (error) {
      console.error('Error saving risk profile:', error);
      const msg = (error && (error as any).message) ? (error as any).message : 'Error saving risk profile. Please try again.';
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  const riskScore = calculateRiskScore(formData);
  const riskBand = getRiskBand(riskScore);
  const portfolioAllocation = getPortfolioAllocation(riskScore);

  if (showResults) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center mb-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {isUpdate ? 'Risk Profile Updated!' : 'Welcome to FINMATE!'}
          </h2>
          <p className="text-gray-600">
            {isUpdate 
              ? 'Your risk profile has been updated with new recommendations.'
              : 'Your risk profile has been created successfully. You can now access your personalized dashboard.'
            }
          </p>
          {!isUpdate && (
            <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: '#E0F2F1' }}>
              <p className="text-sm" style={{ color: '#004C3F' }}>
                <strong>Next Steps:</strong> You can now upload your transaction data and get personalized advisory reports.
              </p>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: '#004C3F' }}>
              <Shield className="w-6 h-6" style={{ color: '#007C5C' }} />
              Your Risk Profile
            </h3>

            <div className="flex items-center justify-center mb-6">
              <div className="relative w-32 h-32">
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke={riskBand.color}
                    strokeWidth="8"
                    strokeDasharray={`${(riskScore / 100) * 251.2} 251.2`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <div className="text-3xl font-bold" style={{ color: riskBand.color }}>
                    {riskScore}
                  </div>
                  <div className="text-sm text-gray-600">out of 100</div>
                </div>
              </div>
            </div>

            <div className="text-center">
              <div
                className="inline-block px-6 py-2 rounded-full text-lg font-bold"
                style={{ backgroundColor: riskBand.bg, color: riskBand.color }}
              >
                {riskBand.label}
              </div>
            </div>

            <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: riskBand.bg }}>
              <div className="flex items-start gap-2">
                <Info className="w-5 h-5 mt-0.5" style={{ color: riskBand.color }} />
                <div>
                  <h4 className="font-semibold mb-1" style={{ color: riskBand.color }}>
                    Risk Level: {riskBand.label}
                  </h4>
                  <p className="text-sm" style={{ color: riskBand.color }}>
                    {riskBand.label === 'Conservative' && 'Low risk, stable returns. Maximum drawdown typically 5-10%.'}
                    {riskBand.label === 'Moderate' && 'Balanced risk-return. Maximum drawdown typically 10-20%.'}
                    {riskBand.label === 'Aggressive' && 'Higher risk for higher returns. Maximum drawdown 20-35%+ possible.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <h3 className="text-xl font-bold mb-4" style={{ color: '#004C3F' }}>
              Recommended Portfolio
            </h3>

            <div className="space-y-3">
              {portfolioAllocation.map((item, index) => {
                if (item.percentage === 0) return null;
                return (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg" style={{ color: '#007C5C' }}>
                        {item.percentage}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <Shield className="w-16 h-16 mx-auto mb-4" style={{ color: '#007C5C' }} />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          {isUpdate ? 'Update Your Risk Profile' : 'Complete Your Risk Assessment'}
        </h2>
        <p className="text-gray-600">
          {isUpdate 
            ? 'Update your risk preferences to get updated investment recommendations.'
            : 'Welcome to FINMATE! Help us understand your risk tolerance to provide personalized investment advice.'
          }
        </p>
        {!isUpdate && (
          <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: '#E0F2F1' }}>
            <p className="text-sm" style={{ color: '#004C3F' }}>
              <strong>New User:</strong> This is your first time setting up your risk profile. 
              Complete this assessment to get personalized investment recommendations.
            </p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              Age *
            </label>
            <input
              type="number"
              min="18"
              max="100"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              Monthly Income (₹) *
            </label>
            <input
              type="number"
              min="0"
              value={formData.income}
              onChange={(e) => setFormData({ ...formData, income: Number(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              EMI Burden (₹)
            </label>
            <input
              type="number"
              min="0"
              value={formData.emi_burden}
              onChange={(e) => setFormData({ ...formData, emi_burden: Number(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
            />
            <p className="text-xs text-gray-500 mt-1">Monthly EMI payments (loans, credit cards)</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              Number of Dependents
            </label>
            <input
              type="number"
              min="0"
              max="10"
              value={formData.dependents}
              onChange={(e) => setFormData({ ...formData, dependents: Number(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              Employment Type *
            </label>
            <select
              value={formData.employment_type}
              onChange={(e) => setFormData({ ...formData, employment_type: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
              required
            >
              <option value="Salaried">Salaried</option>
              <option value="Self-employed">Self-employed</option>
              <option value="Business Owner">Business Owner</option>
              <option value="Freelancer">Freelancer</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              Emergency Fund (months)
            </label>
            <input
              type="number"
              min="0"
              max="24"
              value={formData.emergency_fund_months}
              onChange={(e) => setFormData({ ...formData, emergency_fund_months: Number(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
            />
            <p className="text-xs text-gray-500 mt-1">How many months of expenses do you have saved?</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              Investment Horizon (years) *
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={formData.investment_horizon}
              onChange={(e) => setFormData({ ...formData, investment_horizon: Number(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
              required
            />
            <p className="text-xs text-gray-500 mt-1">How long do you plan to invest?</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#1C1C1C' }}>
              Growth Preference *
            </label>
            <select
              value={formData.growth_preference}
              onChange={(e) => setFormData({ ...formData, growth_preference: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': '#00A388' } as any}
              required
            >
              <option value="Conservative">Conservative - Slow & Steady</option>
              <option value="Moderate">Moderate - Balanced</option>
              <option value="Aggressive">Aggressive - High Growth</option>
            </select>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-lg text-white font-semibold transition-all hover:shadow-lg disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #007C5C 0%, #00A388 100%)' }}
          >
            {saving ? 'Saving...' : (isUpdate ? 'Update Profile' : 'Complete Assessment')}
          </button>
        </div>
      </form>
    </div>
  );
}
