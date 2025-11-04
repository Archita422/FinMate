import { useMemo } from 'react';
import { Transaction } from '../lib/types';

interface SpendingChartProps {
  transactions: Transaction[];
}

const COLORS: Record<string, string> = {
  'Mandatory/Utility': '#007C5C',
  'Non-mandatory': '#00A388',
  'Luxury': '#004C3F',
  'Investment/Savings': '#1C1C1C',
  'Travel': '#D8A47F',
};

export default function SpendingChart({ transactions }: SpendingChartProps) {
  const categoryData = useMemo(() => {
    const totals: Record<string, number> = {};

    transactions.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });

    const total = Object.values(totals).reduce((sum, val) => sum + val, 0);

    return Object.entries(totals).map(([category, amount]) => ({
      category,
      amount,
      percentage: (amount / total) * 100,
      color: COLORS[category] || '#6B7280',
    }));
  }, [transactions]);

  const totalAmount = categoryData.reduce((sum, item) => sum + item.amount, 0);

  let currentAngle = -90;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h3 className="text-xl font-bold mb-6" style={{ color: '#004C3F' }}>
        Spending Breakdown
      </h3>

      <div className="flex flex-col lg:flex-row items-center gap-8">
        <div className="relative w-64 h-64">
          <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
            {categoryData.map((item, index) => {
              const startAngle = currentAngle;
              const endAngle = currentAngle + (item.percentage * 3.6);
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
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <div className="text-2xl font-bold" style={{ color: '#004C3F' }}>
              ₹{totalAmount.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Spent</div>
          </div>
        </div>

        <div className="flex-1 w-full">
          <div className="space-y-3">
            {categoryData.map((item) => (
              <div key={item.category} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium" style={{ color: '#1C1C1C' }}>
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold" style={{ color: '#007C5C' }}>
                    {item.percentage.toFixed(1)}%
                  </span>
                  <span className="font-bold" style={{ color: '#1C1C1C' }}>
                    ₹{item.amount.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
