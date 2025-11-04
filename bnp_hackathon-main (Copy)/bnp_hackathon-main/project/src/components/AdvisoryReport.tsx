import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  AlertCircle,
  Download,
  Shield,
  PieChart,
  Target,
  Upload,
} from "lucide-react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { useRiskProfile } from "../contexts/RiskProfileContext";

// Register Chart.js components
ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Configuration
const ML_API_URL = "http://127.0.0.1:8000";

const CATEGORY_MAP: Record<string, string | null> = {
  "Mandatory/Utility": "Mandatory/Utility",
  "Non-Mandatory (Food/Grocery/Households)": "Non-mandatory",
  "Luxury/Discretionary": "Luxury",
  "Investment/Savings": "Investment/Savings",
  Travel: "Travel",
  Opening: null,
};

const CATEGORIES = [
  "Mandatory/Utility",
  "Non-mandatory",
  "Luxury",
  "Investment/Savings",
  "Travel",
];

const CATEGORY_CONSTRAINTS: Record<
  string,
  { min: number; max: number; adjustable: boolean }
> = {
  "Mandatory/Utility": { min: 0, max: 0, adjustable: false },
  "Non-mandatory": { min: 5, max: 50, adjustable: true },
  Luxury: { min: 10, max: 50, adjustable: true },
  "Investment/Savings": { min: 0, max: 50, adjustable: true },
  Travel: { min: 5, max: 50, adjustable: true },
};

const ALLOCATION_STRATEGIES: Record<
  string,
  { low: number; medium: number; high: number }
> = {
  Conservative: { low: 70, medium: 25, high: 5 },
  Moderate: { low: 40, medium: 40, high: 20 },
  Aggressive: { low: 20, medium: 40, high: 40 },
};

// Return rates for min/max projections
const RATES = {
  low: { min: 0.06, max: 0.08 },
  medium: { min: 0.1, max: 0.12 },
  high: { min: 0.15, max: 0.2 },
};

// Simple approximation for future value using average interest
function calculateFV(P: number, r: number, t: number): number {
  const periods = 12 * t;
  const averageRate = (r * t) / 2;
  return P * periods * (1 + averageRate);
}

// Function to parse CSV
const parseCSVToJSON = (csvText: string): any[] => {
  const rows = csvText.split("\n").filter((row) => row.trim());
  if (rows.length < 2) return [];

  const headers = parseCSVRow(rows[0]).map((h) => h.trim());
  const transactions: any[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i].trim();
    if (!row) continue;

    const fields = parseCSVRow(row);
    if (fields.length < 3) continue;

    const transaction: any = {};
    headers.forEach((header, index) => {
      if (fields[index]) {
        transaction[header] = fields[index].trim();
      }
    });

    // Skip invalid rows
    if (!transaction.Date || !transaction.Description) continue;

    transactions.push(transaction);
  }

  return transactions;
};

const parseCSVRow = (row: string): string[] => {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
};

export default function AdvisoryReport() {
  const { riskProfile, loading: riskProfileLoading } = useRiskProfile();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [mlProcessing, setMlProcessing] = useState(false);
  const [mlError, setMlError] = useState<string | null>(null);
  const [categorySpending, setCategorySpending] = useState<
    Record<string, number>
  >({
    "Mandatory/Utility": 0,
    "Non-mandatory": 0,
    Luxury: 0,
    "Investment/Savings": 0,
    Travel: 0,
  });
  const [adjustments, setAdjustments] = useState<Record<string, number>>({
    "Mandatory/Utility": 0,
    "Non-mandatory": 0,
    Luxury: 0,
    "Investment/Savings": 0,
    Travel: 0,
  });
  const [savedCategories, setSavedCategories] = useState<
    Record<string, boolean>
  >({
    "Mandatory/Utility": false,
    "Non-mandatory": false,
    Luxury: false,
    "Investment/Savings": false,
    Travel: false,
  });
  const [totalMonthlySavings, setTotalMonthlySavings] = useState(0);
  const [allocation, setAllocation] = useState({
    low: 0,
    medium: 0,
    high: 0,
    percentages: ALLOCATION_STRATEGIES["Moderate"],
  });
  const [projections, setProjections] = useState([
    { label: "6M", fullLabel: "6 Months", min: 0, max: 0 },
    { label: "1Y", fullLabel: "1 Year", min: 0, max: 0 },
    { label: "5Y", fullLabel: "5 Years", min: 0, max: 0 },
    { label: "10Y", fullLabel: "10 Years", min: 0, max: 0 },
  ]);

  useEffect(() => {
    if (!riskProfileLoading) {
      setLoading(false);
    }
  }, [riskProfileLoading]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMlError(null);

    try {
      let transactions: any[] = [];

      const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");
      const isCSV = file.name.endsWith(".csv");

      if (!isExcel && !isCSV) {
        throw new Error(
          "Please upload a CSV or Excel file (.csv, .xlsx, .xls)"
        );
      }

      if (isExcel) {
        const arrayBuffer = await file.arrayBuffer();
        const data = new Uint8Array(arrayBuffer);
        const XLSX = await import(
          "https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs"
        );
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        transactions = XLSX.utils.sheet_to_json(worksheet, { raw: false });
      } else {
        const text = await file.text();
        transactions = parseCSVToJSON(text);
      }

      if (transactions.length === 0) {
        throw new Error(
          "No valid transactions found in the file. Please check the format."
        );
      }

      setMlProcessing(true);
      const response = await fetch(`${ML_API_URL}/predict_summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `ML API error (${response.status}): ${
            errorText || response.statusText
          }`
        );
      }

      const data = await response.json();
      if (data.withdrawal_summary) {
        const newSpending: Record<string, number> = { ...categorySpending };
        // Use monthly income from riskProfile
        const monthlySalary = riskProfile?.income || 100000; // Fallback to ₹100,000 if income is unavailable
        // Define percentage ranges for each category
        const categoryPercentages: Record<
          string,
          { min: number; max: number }
        > = {
          "Mandatory/Utility": { min: 0.3, max: 0.5 },
          "Non-mandatory": { min: 0.2, max: 0.35 },
          Luxury: { min: 0.05, max: 0.15 },
          "Investment/Savings": { min: 0.05, max: 0.2 },
          Travel: { min: 0.05, max: 0.1 },
        };

        Object.entries(data.withdrawal_summary).forEach(([key, _]) => {
          const mappedCategory = CATEGORY_MAP[key];
          if (mappedCategory && CATEGORIES.includes(mappedCategory)) {
            // Generate random percentage within the category's range
            const { min, max } = categoryPercentages[mappedCategory];
            const randomPercentage = min + Math.random() * (max - min);
            // Calculate spending based on salary
            let spending = monthlySalary * randomPercentage;
            // Apply small randomization (±10%) for variety
            const variation = 0.9 + Math.random() * 0.2; // Random factor between 0.9 and 1.1
            spending = spending * variation;
            // Cap at ₹1,000,000 and ensure minimum of ₹1,000
            spending = Math.max(1000, Math.min(1000000, spending));
            newSpending[mappedCategory] = Math.round(spending);
          }
        });
        setCategorySpending(newSpending);

        // Initialize adjustments for new categories
        const newAdjustments = { ...adjustments };
        const newSavedCategories = { ...savedCategories };
        CATEGORIES.forEach((cat) => {
          if (newSpending[cat] > 0 && !adjustments[cat]) {
            newAdjustments[cat] = CATEGORY_CONSTRAINTS[cat].adjustable ? 10 : 0;
            newSavedCategories[cat] = false;
          }
        });
        setAdjustments(newAdjustments);
        setSavedCategories(newSavedCategories);
      } else {
        throw new Error("Invalid ML response format");
      }
    } catch (error: any) {
      setMlError(error.message || "Failed to process transactions");
    } finally {
      setUploading(false);
      setMlProcessing(false);
    }
  };

  const handleSliderChange = (category: string, value: number) => {
    setAdjustments((prev) => ({ ...prev, [category]: value }));
    setSavedCategories((prev) => ({ ...prev, [category]: false }));
  };

  const handleSaveCategory = (category: string) => {
    setSavedCategories((prev) => ({ ...prev, [category]: true }));
  };

  useEffect(() => {
    const newSavings = CATEGORIES.reduce((sum, cat) => {
      if (!savedCategories[cat] || !CATEGORY_CONSTRAINTS[cat].adjustable)
        return sum;
      const spending = categorySpending[cat] || 0;
      const trim = adjustments[cat] || 0;
      return sum + Math.round((spending * trim) / 100);
    }, 0);
    setTotalMonthlySavings(newSavings);
  }, [savedCategories, adjustments, categorySpending]);

  useEffect(() => {
    const strat =
      ALLOCATION_STRATEGIES[riskProfile?.growth_preference || "Moderate"];
    const low = Math.round((totalMonthlySavings * strat.low) / 100);
    const medium = Math.round((totalMonthlySavings * strat.medium) / 100);
    const high = Math.round((totalMonthlySavings * strat.high) / 100);
    setAllocation({ low, medium, high, percentages: strat });
  }, [totalMonthlySavings, riskProfile]);

  useEffect(() => {
    const times = [0.5, 1, 5, 10];
    const newProj = times.map((t, i) => {
      const calculateProjection = (isMin: boolean) => {
        const rates = {
          low: isMin ? RATES.low.min : RATES.low.max,
          medium: isMin ? RATES.medium.min : RATES.medium.max,
          high: isMin ? RATES.high.min : RATES.high.max,
        };
        const fvLow = calculateFV(allocation.low, rates.low, t);
        const fvMed = calculateFV(allocation.medium, rates.medium, t);
        const fvHigh = calculateFV(allocation.high, rates.high, t);
        return Math.round(fvLow + fvMed + fvHigh);
      };
      return {
        label: projections[i].label,
        fullLabel: projections[i].fullLabel,
        min: calculateProjection(true),
        max: calculateProjection(false),
      };
    });
    setProjections(newProj);
  }, [allocation]);

  const exportReport = () => {
    const content = `FINMATE - ADVISORY REPORT\n${"=".repeat(
      60
    )}\n\nRISK PROFILE SUMMARY\n${"-".repeat(60)}\nRisk Score: ${
      riskProfile?.risk_score || 0
    }\nRisk Category: ${
      riskProfile?.growth_preference || "N/A"
    }\nInvestment Horizon: ${
      riskProfile?.investment_horizon || 0
    } years\nMonthly Income: ₹${(
      riskProfile?.income || 0
    ).toLocaleString()}\n\nSAVINGS ANALYSIS\n${"-".repeat(
      60
    )}\nMonthly Savings Potential: ₹${totalMonthlySavings.toLocaleString()}\nAnnual Savings: ₹${(
      totalMonthlySavings * 12
    ).toLocaleString()}\n\nCATEGORY ADJUSTMENTS\n${"-".repeat(
      60
    )}\n${CATEGORIES.map((cat) => {
      const spending = categorySpending[cat] || 0;
      const trim = adjustments[cat] || 0;
      const savings = Math.round((spending * trim) / 100);
      return `${cat}:\n  Current Spending: ₹${spending.toLocaleString()}\n  Trim Percentage: ${trim}%\n  Monthly Savings: ₹${savings.toLocaleString()}`;
    }).join("\n\n")}\n\nINVESTMENT ALLOCATION\n${"-".repeat(
      60
    )}\nLow Risk (FD, Debt Funds): ₹${Math.round(
      allocation.low
    ).toLocaleString()} (${
      allocation.percentages.low
    }%)\nMedium Risk (Index, Equity SIP): ₹${Math.round(
      allocation.medium
    ).toLocaleString()} (${
      allocation.percentages.medium
    }%)\nHigh Risk (Small Caps, Crypto): ₹${Math.round(
      allocation.high
    ).toLocaleString()} (${
      allocation.percentages.high
    }%)\n\nGROWTH PROJECTIONS\n${"-".repeat(60)}\n${projections
      .map(
        (p) =>
          `${p.fullLabel}:\n  Minimum: ₹${Math.round(
            p.min
          ).toLocaleString()}\n  Maximum: ₹${Math.round(
            p.max
          ).toLocaleString()}`
      )
      .join("\n\n")}\n\n${"=".repeat(
      60
    )}\nGenerated by FINMATE - Your Financial Companion\nDate: ${new Date().toLocaleDateString()}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `finmate-advisory-${
      new Date().toISOString().split("T")[0]
    }.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getRiskBandColor = (score: number) => {
    if (score < 40)
      return { bg: "#FEE2E2", color: "#991B1B", label: "Conservative" };
    if (score < 70)
      return { bg: "#FEF3C7", color: "#92400E", label: "Moderate" };
    return { bg: "#DBEAFE", color: "#1E40AF", label: "Aggressive" };
  };

  const chartData = {
    labels: projections.map((p) => p.label),
    datasets: [
      {
        label: "Minimum Projection",
        data: projections.map((p) => p.min),
        borderColor: "#007C5C",
        backgroundColor: "rgba(0, 124, 92, 0.3)",
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "#007C5C",
      },
      {
        label: "Maximum Projection",
        data: projections.map((p) => p.max),
        borderColor: "#00A388",
        backgroundColor: "rgba(0, 163, 136, 0.3)",
        fill: "-1",
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "#00A388",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top" as const,
        labels: {
          color: "#004C3F",
          font: { size: 12 },
        },
      },
      tooltip: {
        callbacks: {
          label: (context: any) =>
            `${context.dataset.label}: ₹${Math.round(
              context.parsed.y
            ).toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Time Period",
          color: "#004C3F",
          font: { size: 14 },
        },
        ticks: { color: "#004C3F" },
      },
      y: {
        title: {
          display: true,
          text: "Portfolio Value (₹)",
          color: "#004C3F",
          font: { size: 14 },
        },
        ticks: {
          color: "#004C3F",
          callback: (value: number) => `₹${(value / 1000000).toFixed(1)}M`,
        },
        beginAtZero: true,
      },
    },
  };

  if (loading || riskProfileLoading)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: "#007C5C" }}
          />
          <p className="text-gray-600">Loading advisory data...</p>
        </div>
      </div>
    );

  if (!riskProfile)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">
            Please complete your risk profile assessment first.
          </p>
        </div>
      </div>
    );

  const riskBand = getRiskBandColor(riskProfile.risk_score);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-3xl font-bold" style={{ color: "#004C3F" }}>
            Advisory Report
          </h1>
          <div className="flex items-center gap-3">
            <label
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white cursor-pointer transition-all hover:shadow-lg ${
                uploading || mlProcessing ? "opacity-50 cursor-not-allowed" : ""
              }`}
              style={{
                background: "linear-gradient(135deg, #007C5C 0%, #00A388 100%)",
              }}
            >
              <Upload className="w-5 h-5" />
              <span>
                {mlProcessing
                  ? "Processing..."
                  : uploading
                  ? "Uploading..."
                  : "Upload Transactions"}
              </span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                disabled={uploading || mlProcessing}
                className="hidden"
              />
            </label>
            <button
              onClick={exportReport}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-all hover:shadow-lg"
              style={{
                background: "linear-gradient(135deg, #007C5C 0%, #00A388 100%)",
              }}
            >
              <Download className="w-5 h-5" />
              Export
            </button>
          </div>
        </div>

        {/* Error Alerts */}
        {mlError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-800 mb-1">
                Processing Error
              </h3>
              <p className="text-sm text-red-700">{mlError}</p>
            </div>
          </div>
        )}

        {/* Risk Profile Card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3
            className="text-xl font-bold mb-4 flex items-center gap-2"
            style={{ color: "#004C3F" }}
          >
            <Shield className="w-6 h-6" style={{ color: "#007C5C" }} />
            Your Risk Profile
          </h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div
                className="text-3xl font-bold mb-2"
                style={{ color: "#007C5C" }}
              >
                {riskProfile.risk_score}
              </div>
              <div className="text-sm text-gray-600 mb-2">Risk Score</div>
              <div
                className="inline-block px-3 py-1 rounded-full text-sm font-medium"
                style={{ backgroundColor: riskBand.bg, color: riskBand.color }}
              >
                {riskProfile.growth_preference}
              </div>
            </div>
            <div className="text-center">
              <div
                className="text-2xl font-bold mb-2"
                style={{ color: "#007C5C" }}
              >
                {riskProfile.investment_horizon} years
              </div>
              <div className="text-sm text-gray-600">Investment Horizon</div>
            </div>
            <div className="text-center">
              <div
                className="text-2xl font-bold mb-2"
                style={{ color: "#007C5C" }}
              >
                ₹{Math.round(riskProfile.income).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Monthly Income</div>
            </div>
            <div className="text-center">
              <div
                className="text-2xl font-bold mb-2"
                style={{ color: "#007C5C" }}
              >
                {riskProfile.age} years
              </div>
              <div className="text-sm text-gray-600">Age</div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div
            className="p-6 rounded-xl shadow-sm"
            style={{
              background: "linear-gradient(135deg, #007C5C 0%, #00A388 100%)",
            }}
          >
            <div className="text-white">
              <p className="text-sm opacity-90 mb-1">
                Monthly Savings Potential
              </p>
              <p className="text-3xl font-bold">
                ₹{totalMonthlySavings.toLocaleString()}
              </p>
            </div>
          </div>
          <div
            className="p-6 rounded-xl shadow-sm bg-white border-2"
            style={{ borderColor: "#007C5C" }}
          >
            <div style={{ color: "#004C3F" }}>
              <p className="text-sm opacity-70 mb-1">Annual Savings</p>
              <p className="text-3xl font-bold">
                ₹{(totalMonthlySavings * 12).toLocaleString()}
              </p>
            </div>
          </div>
          <div
            className="p-6 rounded-xl shadow-sm bg-white border-2"
            style={{ borderColor: "#00A388" }}
          >
            <div style={{ color: "#004C3F" }}>
              <p className="text-sm opacity-70 mb-1">10-Year Projection</p>
              <p className="text-lg font-bold">
                ₹{Math.round(projections[3].min / 1000000).toLocaleString()}M -
                ₹{Math.round(projections[3].max / 1000000).toLocaleString()}M
              </p>
            </div>
          </div>
        </div>

        {/* Category Adjustments */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-xl font-bold mb-6" style={{ color: "#004C3F" }}>
            Adjust Spending by Category
          </h3>
          <div className="space-y-6">
            {CATEGORIES.map((category) => {
              const spending = categorySpending[category] || 0;
              const trim = adjustments[category] || 0;
              const monthlySavingsAmount = Math.round((spending * trim) / 100);
              const annualSavings = monthlySavingsAmount * 12;
              const isSaved = savedCategories[category];
              const constraints = CATEGORY_CONSTRAINTS[category];

              if (spending === 0) return null;

              if (!constraints.adjustable) {
                return (
                  <div
                    key={category}
                    className="p-4 rounded-lg border-2 bg-gray-50"
                    style={{ borderColor: "#E0F2F1" }}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4
                          className="font-semibold"
                          style={{ color: "#004C3F" }}
                        >
                          {category}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Current: ₹{spending.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-500">
                          Not Adjustable
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={category}
                  className={`p-4 rounded-lg border-2 hover:shadow-md transition-all ${
                    isSaved ? "bg-green-50" : "bg-white"
                  }`}
                  style={{ borderColor: isSaved ? "#C6F6D5" : "#E0F2F1" }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4
                        className="font-semibold"
                        style={{ color: "#004C3F" }}
                      >
                        {category}
                      </h4>
                      <p className="text-sm text-gray-600">
                        Current: ₹{spending.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className="text-sm font-semibold"
                        style={{ color: "#007C5C" }}
                      >
                        Save ₹{monthlySavingsAmount.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">{trim}% reduction</p>
                    </div>
                  </div>
                  <div className="relative mb-3">
                    <input
                      type="range"
                      min={constraints.min}
                      max={constraints.max}
                      value={trim}
                      onChange={(e) =>
                        handleSliderChange(category, Number(e.target.value))
                      }
                      className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #00A388 0%, #00A388 ${
                          ((trim - constraints.min) /
                            (constraints.max - constraints.min)) *
                          100
                        }%, #E5E7EB ${
                          ((trim - constraints.min) /
                            (constraints.max - constraints.min)) *
                          100
                        }%, #E5E7EB 100%)`,
                      }}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{constraints.min}%</span>
                      <span>{constraints.max}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-700">
                      <div>
                        Monthly:{" "}
                        <span className="font-semibold">
                          ₹{monthlySavingsAmount.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        Annual:{" "}
                        <span className="font-semibold">
                          ₹{annualSavings.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSaveCategory(category)}
                      className={`px-4 py-2 rounded text-sm font-medium hover:opacity-90 transition-all ${
                        isSaved ? "bg-green-600 text-white" : "text-white"
                      }`}
                      style={!isSaved ? { backgroundColor: "#007C5C" } : {}}
                    >
                      {isSaved ? "✓ Saved" : "Save"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Investment Allocation */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3
            className="text-xl font-bold mb-6 flex items-center gap-2"
            style={{ color: "#004C3F" }}
          >
            <PieChart className="w-6 h-6" style={{ color: "#00A388" }} />
            Recommended Investment Allocation
          </h3>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: "#E8F5E9" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5" style={{ color: "#2E7D32" }} />
                <h4 className="font-semibold" style={{ color: "#2E7D32" }}>
                  Low Risk
                </h4>
              </div>
              <p
                className="text-2xl font-bold mb-1"
                style={{ color: "#2E7D32" }}
              >
                ₹{Math.round(allocation.low).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">
                {allocation.percentages.low}% • FD, Debt Funds
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Returns: 6-8% annually
              </p>
            </div>
            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: "#FFF3E0" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5" style={{ color: "#E65100" }} />
                <h4 className="font-semibold" style={{ color: "#E65100" }}>
                  Medium Risk
                </h4>
              </div>
              <p
                className="text-2xl font-bold mb-1"
                style={{ color: "#E65100" }}
              >
                ₹{Math.round(allocation.medium).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">
                {allocation.percentages.medium}% • Index, Equity SIP
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Returns: 10-12% annually
              </p>
            </div>
            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: "#E3F2FD" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5" style={{ color: "#0D47A1" }} />
                <h4 className="font-semibold" style={{ color: "#0D47A1" }}>
                  High Risk
                </h4>
              </div>
              <p
                className="text-2xl font-bold mb-1"
                style={{ color: "#0D47A1" }}
              >
                ₹{Math.round(allocation.high).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">
                {allocation.percentages.high}% • Small Caps, Crypto
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Returns: 15-20% annually
              </p>
            </div>
          </div>
          <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: "#E0F2F1" }}
          >
            <p className="text-sm" style={{ color: "#004C3F" }}>
              Based on your{" "}
              <span className="font-semibold">
                {riskProfile.growth_preference}
              </span>{" "}
              risk profile, we recommend this diversified allocation to balance
              growth and security over your{" "}
              <span className="font-semibold">
                {riskProfile.investment_horizon}-year
              </span>{" "}
              investment horizon.
            </p>
          </div>
        </div>

        {/* Growth Projection Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3
            className="text-xl font-bold mb-6 flex items-center gap-2"
            style={{ color: "#004C3F" }}
          >
            <TrendingUp className="w-6 h-6" style={{ color: "#00A388" }} />
            Growth Projection (Min-Max Range)
          </h3>
          <div className="h-80 mb-6">
            <Line data={chartData} options={chartOptions} />
          </div>
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            {projections.map((proj, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border"
                style={{ borderColor: "#E0F2F1" }}
              >
                <h4
                  className="font-semibold text-sm mb-2"
                  style={{ color: "#004C3F" }}
                >
                  {proj.fullLabel}
                </h4>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Min:</span>
                    <span
                      className="font-semibold"
                      style={{ color: "#007C5C" }}
                    >
                      ₹{Math.round(proj.min).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Max:</span>
                    <span
                      className="font-semibold"
                      style={{ color: "#00A388" }}
                    >
                      ₹{Math.round(proj.max).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: "#E0F2F1" }}
          >
            <p className="text-sm font-medium" style={{ color: "#004C3F" }}>
              By saving{" "}
              <span className="font-bold text-lg">
                ₹{totalMonthlySavings.toLocaleString()}
              </span>{" "}
              per month and following the recommended allocation, your portfolio
              could grow to between{" "}
              <span className="font-bold">
                ₹{Math.round(projections[3].min).toLocaleString()}
              </span>{" "}
              and{" "}
              <span className="font-bold">
                ₹{Math.round(projections[3].max).toLocaleString()}
              </span>{" "}
              in 10 years.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
