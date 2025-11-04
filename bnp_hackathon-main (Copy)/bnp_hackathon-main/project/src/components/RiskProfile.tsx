import { useState } from 'react';
import { Shield, Info, Edit3, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { useRiskProfile } from '../contexts/RiskProfileContext';
import RiskAppetiteForm from './RiskAppetiteForm';
import NextButton from './NextButton';
import { useEffect } from 'react';

interface RiskProfileProps {
  onNext?: () => void;
}

interface PortfolioAllocation {
  name: string;
  percentage: number;
  color: string;
  description: string;
}

export default function RiskProfile({ onNext }: RiskProfileProps) {
  const { riskProfile, loading, getRiskBand, getPortfolioAllocation } = useRiskProfile();
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  if (loading) {
    return <div className="text-center py-8">Loading risk profile...</div>;
  }

  if (!riskProfile) {
    return (
      <div className="text-center py-8">
        <Shield className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Risk Profile Found</h3>
        <p className="text-gray-500">Please complete your risk assessment to view your profile.</p>
      </div>
    );
  }

  const riskScore = riskProfile.risk_score || 0;
  const riskBand = getRiskBand(riskScore);
  const portfolioAllocation = getPortfolioAllocation(riskScore);
  const [showInvestmentRecommendations, setShowInvestmentRecommendations] = useState(false);

  useEffect(() => {
    const handler = () => setShowInvestmentRecommendations(true);
    window.addEventListener('finmate-compute-recommendations', handler as EventListener);
    // check localStorage in case compute was run before navigation
    try {
      const v = localStorage.getItem('finmate-show-recommendations');
      if (v === '1') setShowInvestmentRecommendations(true);
    } catch (e) {
      // ignore
    }
    return () => window.removeEventListener('finmate-compute-recommendations', handler as EventListener);
  }, []);

  if (showUpdateForm) {
    return (
      <RiskAppetiteForm 
        isUpdate={true} 
        onComplete={() => setShowUpdateForm(false)} 
      />
    );
  }

  const totalPercentage = portfolioAllocation.reduce((sum, item) => sum + item.percentage, 0);
  let currentAngle = -90;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: '#004C3F' }}>
          <Shield className="w-7 h-7" style={{ color: '#007C5C' }} />
          Your Risk Profile
        </h2>
        <button
          onClick={() => setShowUpdateForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-all hover:shadow-lg"
          style={{ background: 'linear-gradient(135deg, #007C5C 0%, #00A388 100%)' }}
        >
          <Edit3 className="w-4 h-4" />
          Update Profile
        </button>
      </div>

      {/* Profile Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#004C3F' }}>
            <TrendingUp className="w-5 h-5" style={{ color: '#007C5C' }} />
            Risk Score
          </h3>
          
          <div className="flex items-center justify-center mb-4">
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
              className="inline-block px-4 py-2 rounded-full text-sm font-bold"
              style={{ backgroundColor: riskBand.bg, color: riskBand.color }}
            >
              {riskBand.label}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#004C3F' }}>
            <AlertTriangle className="w-5 h-5" style={{ color: '#007C5C' }} />
            Risk Level
          </h3>
          
          <div className="space-y-3">
            <div className="p-4 rounded-lg" style={{ backgroundColor: riskBand.bg }}>
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 mt-0.5" style={{ color: riskBand.color }} />
                <div>
                  <h4 className="font-semibold mb-1" style={{ color: riskBand.color }}>
                    {riskBand.label} Risk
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
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#004C3F' }}>
            <CheckCircle className="w-5 h-5" style={{ color: '#007C5C' }} />
            Profile Details
          </h3>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Age:</span>
              <span className="font-medium">{riskProfile.age}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Income:</span>
              <span className="font-medium">₹{riskProfile.income?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dependents:</span>
              <span className="font-medium">{riskProfile.dependents}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Employment:</span>
              <span className="font-medium">{riskProfile.employment_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Horizon:</span>
              <span className="font-medium">{riskProfile.investment_horizon} years</span>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Allocation */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <h3 className="text-xl font-bold mb-6" style={{ color: '#004C3F' }}>
          Recommended Portfolio Allocation
        </h3>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="relative w-64 h-64 mx-auto">
            <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
              {portfolioAllocation.map((item, index) => {
                if (item.percentage === 0) return null;

                const startAngle = currentAngle;
                const endAngle = currentAngle + (item.percentage / totalPercentage) * 360;
                currentAngle = endAngle;

                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;

                const x1 = 100 + 80 * Math.cos(startRad);
                const y1 = 100 + 80 * Math.sin(startRad);
                const x2 = 100 + 80 * Math.cos(endRad);
                const y2 = 100 + 80 * Math.sin(endRad);

                const largeArc = item.percentage > 50 ? 1 : 0;

                return (
                  <path
                    key={index}
                    d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`}
                    fill={item.color}
                    className="transition-opacity hover:opacity-80"
                  />
                );
              })}
              <circle cx="100" cy="100" r="50" fill="white" />
            </svg>
          </div>

          <div className="space-y-3">
            {portfolioAllocation.map((item, index) => {
              if (item.percentage === 0) return null;
              return (
                <div key={index} className="group relative">
                  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <Info className="w-4 h-4 text-gray-400" />
                    </div>
                    <span className="font-bold text-lg" style={{ color: '#007C5C' }}>
                      {item.percentage}%
                    </span>
                  </div>
                  <div className="hidden group-hover:block absolute left-0 top-full mt-1 bg-gray-800 text-white text-xs p-2 rounded shadow-lg z-10 whitespace-nowrap">
                    {item.description}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Investment Recommendations (hidden until Compute is triggered) */}
      {showInvestmentRecommendations && (
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-xl font-bold mb-4" style={{ color: '#004C3F' }}>
            Investment Recommendations
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-4 rounded-lg border" style={{ backgroundColor: '#E0F2F1' }}>
              <h4 className="font-semibold mb-2" style={{ color: '#004C3F' }}>Low Risk (Safe)</h4>
              <p className="text-sm text-gray-600 mb-2">FD/RD, Debt Funds</p>
              <div className="text-2xl font-bold" style={{ color: '#007C5C' }}>
                {portfolioAllocation.filter(item => ['FD/RD', 'Debt Funds'].includes(item.name))
                  .reduce((sum, item) => sum + item.percentage, 0)}%
              </div>
            </div>
            
            <div className="p-4 rounded-lg border" style={{ backgroundColor: '#B2DFDB' }}>
              <h4 className="font-semibold mb-2" style={{ color: '#004C3F' }}>Medium Risk</h4>
              <p className="text-sm text-gray-600 mb-2">Index Funds, Equity SIP</p>
              <div className="text-2xl font-bold" style={{ color: '#007C5C' }}>
                {portfolioAllocation.filter(item => ['Index Funds', 'Equity SIP'].includes(item.name))
                  .reduce((sum, item) => sum + item.percentage, 0)}%
              </div>
            </div>
            
            <div className="p-4 rounded-lg border" style={{ backgroundColor: '#80CBC4' }}>
              <h4 className="font-semibold mb-2" style={{ color: '#004C3F' }}>High Risk</h4>
              <p className="text-sm text-gray-600 mb-2">Smallcaps, Crypto</p>
              <div className="text-2xl font-bold" style={{ color: '#007C5C' }}>
                {portfolioAllocation.filter(item => ['Smallcaps', 'Crypto'].includes(item.name))
                  .reduce((sum, item) => sum + item.percentage, 0)}%
              </div>
            </div>
          </div>
        </div>
      )}
      {onNext && <NextButton onClick={onNext} />}
    </div>
  );
}