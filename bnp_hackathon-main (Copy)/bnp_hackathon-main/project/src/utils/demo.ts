// Demo script to showcase risk scoring and portfolio allocation
import { RiskProfile } from '../lib/types';

export const demoProfiles: Partial<RiskProfile>[] = [
  {
    age: 25,
    income: 60000,
    emi_burden: 5000,
    dependents: 0,
    employment_type: 'Salaried',
    emergency_fund_months: 3,
    investment_horizon: 10,
    growth_preference: 'Aggressive',
  },
  {
    age: 35,
    income: 100000,
    emi_burden: 20000,
    dependents: 2,
    employment_type: 'Salaried',
    emergency_fund_months: 6,
    investment_horizon: 5,
    growth_preference: 'Moderate',
  },
  {
    age: 50,
    income: 80000,
    emi_burden: 15000,
    dependents: 1,
    employment_type: 'Self-employed',
    emergency_fund_months: 12,
    investment_horizon: 3,
    growth_preference: 'Conservative',
  },
];

export function calculateRiskScore(profile: Partial<RiskProfile>): number {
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
}

export function getRiskBand(score: number) {
  if (score < 35) return { label: 'Conservative', color: '#004C3F', bg: '#E0F2F1' };
  if (score < 66) return { label: 'Moderate', color: '#007C5C', bg: '#B2DFDB' };
  return { label: 'Aggressive', color: '#00A388', bg: '#80CBC4' };
}

export function getPortfolioAllocation(score: number) {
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
}

export function runDemo() {
  console.log('🎯 FINMATE Risk Assessment Demo\n');
  
  demoProfiles.forEach((profile, index) => {
    const score = calculateRiskScore(profile);
    const riskBand = getRiskBand(score);
    const portfolio = getPortfolioAllocation(score);
    
    console.log(`👤 Profile ${index + 1}:`);
    console.log(`   Age: ${profile.age}, Income: ₹${profile.income?.toLocaleString()}`);
    console.log(`   Dependents: ${profile.dependents}, Employment: ${profile.employment_type}`);
    console.log(`   Growth Preference: ${profile.growth_preference}`);
    console.log(`   Risk Score: ${score}/100 (${riskBand.label})`);
    console.log(`   Portfolio Allocation:`);
    
    portfolio.forEach(item => {
      if (item.percentage > 0) {
        console.log(`     • ${item.name}: ${item.percentage}%`);
      }
    });
    console.log('');
  });
}
