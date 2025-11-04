import { useState } from 'react';
import NextButton from './NextButton';

interface KnowledgeCenterProps {
  onNext?: () => void;
}
import { X, ChevronRight } from 'lucide-react';

interface InvestmentType {
  id: string;
  name: string;
  icon: string;
  shortDesc: string;
  definition: string;
  benefits: string[];
  risks: string[];
  color: string;
}

const investments: InvestmentType[] = [
  {
    id: 'fd',
    name: 'Fixed Deposit (FD)',
    icon: '🏦',
    shortDesc: 'Safe, guaranteed returns with fixed tenure',
    definition: 'A Fixed Deposit is a financial instrument provided by banks which provides investors with a higher rate of interest than a regular savings account, until the given maturity date.',
    benefits: [
      'Guaranteed returns with no market risk',
      'Higher interest rates than savings accounts',
      'Flexible tenure options from 7 days to 10 years',
      'Loan facility against FD available',
      'Tax-saving options available (5-year lock-in)',
    ],
    risks: [
      'Returns may not beat inflation',
      'Premature withdrawal penalties apply',
      'Interest income is taxable',
      'Limited liquidity during lock-in period',
    ],
    color: '#004C3F',
  },
  {
    id: 'sip',
    name: 'Systematic Investment Plan (SIP)',
    icon: '📈',
    shortDesc: 'Regular mutual fund investments for wealth creation',
    definition: 'SIP is a method of investing in mutual funds where you invest a fixed amount at regular intervals (monthly/quarterly). It helps in rupee cost averaging and disciplined investing.',
    benefits: [
      'Power of compounding over long term',
      'Rupee cost averaging reduces timing risk',
      'Start with as little as ₹500 per month',
      'Professional fund management',
      'Flexibility to increase, pause, or stop',
      'Tax benefits under ELSS funds',
    ],
    risks: [
      'Market volatility affects returns',
      'No guaranteed returns',
      'Exit load charges may apply',
      'Fund manager risk',
      'Short-term losses possible',
    ],
    color: '#007C5C',
  },
  {
    id: 'index',
    name: 'Index Funds',
    icon: '📊',
    shortDesc: 'Track market indices with low costs',
    definition: 'Index funds are mutual funds that track a specific market index like Nifty 50 or Sensex. They aim to replicate the performance of the index they track.',
    benefits: [
      'Lower expense ratios than active funds',
      'Diversification across index constituents',
      'Transparent portfolio composition',
      'Consistent with market returns',
      'No fund manager bias',
      'Tax efficient investment option',
    ],
    risks: [
      'Cannot outperform the market',
      'Sector concentration risk',
      'Market downturns affect portfolio',
      'No downside protection',
      'Tracking error possible',
    ],
    color: '#00A388',
  },
  {
    id: 'debt',
    name: 'Debt Funds',
    icon: '💰',
    shortDesc: 'Fixed income instruments for stable returns',
    definition: 'Debt funds invest in fixed-income securities like corporate bonds, government securities, treasury bills, and money market instruments. They provide more stable returns than equity.',
    benefits: [
      'Lower risk than equity investments',
      'Regular income generation',
      'Better returns than savings account',
      'High liquidity for most funds',
      'Taxation benefits after 3 years',
      'Portfolio diversification',
    ],
    risks: [
      'Interest rate risk affects NAV',
      'Credit risk in corporate bonds',
      'Lower returns than equity long-term',
      'Exit load on early redemption',
      'Inflation may erode real returns',
    ],
    color: '#1C1C1C',
  },
  {
    id: 'smallcase',
    name: 'Smallcases',
    icon: '🎯',
    shortDesc: 'Thematic portfolios of stocks and ETFs',
    definition: 'Smallcases are ready-made portfolios of stocks/ETFs that are based on a theme, strategy, or objective. They are managed by SEBI-registered experts and allow you to invest in a diversified basket.',
    benefits: [
      'Thematic and sector-specific investing',
      'Professional portfolio management',
      'Full ownership of stocks',
      'Transparency in holdings',
      'Rebalancing recommendations',
      'Lower cost than mutual funds',
    ],
    risks: [
      'Theme or sector may underperform',
      'Requires demat account',
      'Market volatility exposure',
      'Concentration risk in themes',
      'Rebalancing fees may apply',
    ],
    color: '#D8A47F',
  },
  {
    id: 'crypto',
    name: 'Cryptocurrency',
    icon: '₿',
    shortDesc: 'Digital assets with high risk and reward',
    definition: 'Cryptocurrencies are digital or virtual currencies that use cryptography for security. Bitcoin, Ethereum are popular examples. They operate on blockchain technology.',
    benefits: [
      'High return potential',
      'Portfolio diversification',
      'Decentralized and transparent',
      '24/7 trading availability',
      'Growing institutional adoption',
      'Potential hedge against inflation',
    ],
    risks: [
      'Extremely high volatility',
      'Regulatory uncertainty in India',
      'Security and hacking risks',
      'No investor protection',
      'Tax implications unclear',
      'Potential for total loss',
      '30% tax + 1% TDS in India',
    ],
    color: '#B0BEC5',
  },
];

export default function KnowledgeCenter({ onNext }: KnowledgeCenterProps) {
  const [selectedInvestment, setSelectedInvestment] = useState<InvestmentType | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#004C3F' }}>
          Investment Knowledge Center
        </h2>
        <p className="text-gray-600">
          Learn about different investment instruments to make informed decisions
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {investments.map((investment) => (
          <div
            key={investment.id}
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all cursor-pointer border-2 border-transparent hover:border-opacity-50"
            style={{ '--hover-border-color': investment.color } as any}
            onClick={() => setSelectedInvestment(investment)}
          >
            <div className="text-4xl mb-3">{investment.icon}</div>
            <h3 className="text-lg font-bold mb-2" style={{ color: '#004C3F' }}>
              {investment.name}
            </h3>
            <p className="text-sm text-gray-600 mb-4">{investment.shortDesc}</p>
            <button
              className="flex items-center gap-1 text-sm font-medium transition-colors"
              style={{ color: investment.color }}
            >
              Learn More
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {selectedInvestment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedInvestment.icon}</span>
                <h3 className="text-2xl font-bold" style={{ color: '#004C3F' }}>
                  {selectedInvestment.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedInvestment(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-lg font-bold mb-2" style={{ color: '#004C3F' }}>
                  What is it?
                </h4>
                <p className="text-gray-700 leading-relaxed">{selectedInvestment.definition}</p>
              </div>

              <div>
                <h4 className="text-lg font-bold mb-3 flex items-center gap-2" style={{ color: '#007C5C' }}>
                  <span className="text-xl">✓</span>
                  Benefits
                </h4>
                <ul className="space-y-2">
                  {selectedInvestment.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div
                        className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                        style={{ backgroundColor: selectedInvestment.color }}
                      />
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-lg font-bold mb-3 flex items-center gap-2 text-red-600">
                  <span className="text-xl">⚠</span>
                  Risks to Consider
                </h4>
                <ul className="space-y-2">
                  {selectedInvestment.risks.map((risk, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                      <span className="text-gray-700">{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="p-4 rounded-lg"
                style={{ backgroundColor: '#E0F2F1' }}
              >
                <p className="text-sm" style={{ color: '#004C3F' }}>
                  <strong>Disclaimer:</strong> This information is for educational purposes only and should not be considered as financial advice. Please consult with a certified financial advisor before making investment decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

  {onNext && <NextButton onClick={onNext} />}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
