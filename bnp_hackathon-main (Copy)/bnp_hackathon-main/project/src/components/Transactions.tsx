import { useState } from "react";
import { Upload, Sparkles, AlertCircle } from "lucide-react";
import NextButton from "./NextButton";

interface TransactionsProps {
  onNext?: () => void;
}

interface MLTransaction {
  Date: string;
  Description: string;
  Withdrawal: number;
  Deposit: number;
  Balance: number;
  Category: string;
}

interface MLResponse {
  status: string;
  total_predictions: number;
  transactions: MLTransaction[];
}

export default function Transactions({ onNext }: TransactionsProps) {
  const [uploading, setUploading] = useState(false);
  const [mlProcessing, setMlProcessing] = useState(false);
  const [mlError, setMlError] = useState<string | null>(null);
  const [mlResults, setMlResults] = useState<MLTransaction[] | null>(null);
  const [showMLResults, setShowMLResults] = useState(false);

  const ML_API_URL = "http://127.0.0.1:8000"; // Use localhost instead of 29.91.2.35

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

  const sendToMLModel = async (transactions: any[]): Promise<MLResponse> => {
    try {
      console.log("Sending to ML API:", `${ML_API_URL}/predict`);
      console.log("Transactions count:", transactions.length);

      const response = await fetch(`${ML_API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
      console.log("ML Response:", data);
      return data;
    } catch (error: any) {
      console.error("ML API Error:", error);
      if (error.message.includes("fetch")) {
        throw new Error(
          "Cannot connect to ML server. Make sure Flask is running on http://29.91.2.35:8000"
        );
      }
      throw error;
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMlError(null);

    try {
      let csvTransactions: any[] = [];

      // Check file type
      const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");
      const isCSV = file.name.endsWith(".csv");

      if (!isExcel && !isCSV) {
        throw new Error(
          "Please upload a CSV or Excel file (.csv, .xlsx, .xls)"
        );
      }

      if (isExcel) {
        // Handle Excel files
        const arrayBuffer = await file.arrayBuffer();
        const data = new Uint8Array(arrayBuffer);

        // Import xlsx dynamically (using CDN)
        const XLSX = await import(
          "https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs"
        );

        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });
        csvTransactions = jsonData;
      } else {
        // Handle CSV files
        const text = await file.text();
        csvTransactions = parseCSVToJSON(text);
      }

      if (csvTransactions.length === 0) {
        alert(
          "No valid transactions found in the file. Please check the format."
        );
        setUploading(false);
        return;
      }

      // Send to ML model for classification
      setMlProcessing(true);
      const mlResponse = await sendToMLModel(csvTransactions);
      setMlProcessing(false);

      if (mlResponse.status === "success" && mlResponse.transactions) {
        // Display ML results
        setMlResults(mlResponse.transactions);
        setShowMLResults(true);
      } else {
        throw new Error("Invalid ML response format");
      }
    } catch (error: any) {
      console.error("Upload error:", error);
      setMlError(error.message || "Failed to process transactions");
      alert(`Error: ${error.message || "Failed to process transactions"}`);
    } finally {
      setUploading(false);
      setMlProcessing(false);
    }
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold" style={{ color: "#004C3F" }}>
          Transaction Management
        </h2>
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
              ? "Classifying with ML..."
              : uploading
              ? "Uploading..."
              : "Upload CSV"}
          </span>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileUpload}
            disabled={uploading || mlProcessing}
            className="hidden"
          />
        </label>
      </div>

      {mlError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-red-800 mb-1">
              ML Processing Error
            </h3>
            <p className="text-sm text-red-700 mb-2">{mlError}</p>
            <div className="text-xs text-red-600 space-y-1">
              <p className="font-semibold">Troubleshooting Steps:</p>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>
                  Make sure Flask server is running:{" "}
                  <code className="bg-red-100 px-1 rounded">
                    python app.py --port 8000
                  </code>
                </li>
                <li>
                  Check Flask is accessible at:{" "}
                  <a
                    href={ML_API_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    {ML_API_URL}
                  </a>
                </li>
                <li>
                  Enable CORS in Flask app (add{" "}
                  <code className="bg-red-100 px-1 rounded">flask-cors</code>)
                </li>
                <li>Check browser console for detailed errors</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-800 mb-2">
              ML-Powered Transaction Classification
            </h3>
            <p className="text-sm text-blue-700 mb-2">
              Upload a CSV or Excel file and our ML model will automatically
              classify your transactions!
            </p>
            <div className="text-sm text-blue-600 space-y-1">
              <p>
                <strong>Supported formats:</strong> .csv, .xlsx, .xls
              </p>
              <p>
                <strong>Required columns:</strong> Date, Description, Amount (or
                Withdrawal/Deposit)
              </p>
              <p>
                <strong>Date formats:</strong> YYYY-MM-DD, MM/DD/YYYY,
                DD-MM-YYYY
              </p>
              <p>
                <strong>Example:</strong>
              </p>
              <pre className="bg-blue-100 p-2 rounded text-xs mt-2 overflow-x-auto">
                Date,Description,Withdrawal,Deposit,Balance 2024-01-15,UPI
                payment to grocery store,1200,0,14375 2024-01-16,Salary
                credited,0,40000,54375
              </pre>
            </div>
          </div>
        </div>
      </div>

      {showMLResults && mlResults && (
        <div
          className="bg-white border-2 rounded-lg overflow-hidden"
          style={{ borderColor: "#00A388" }}
        >
          <div
            className="px-6 py-4 flex items-center justify-between"
            style={{ backgroundColor: "#E0F2F1" }}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6" style={{ color: "#00A388" }} />
              <h3 className="text-xl font-bold" style={{ color: "#004C3F" }}>
                ML Classification Results
              </h3>
            </div>
            <button
              onClick={() => setShowMLResults(false)}
              className="text-sm px-3 py-1 rounded hover:bg-white transition-colors"
              style={{ color: "#007C5C" }}
            >
              Close
            </button>
          </div>

          <div className="p-6">
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Total transactions classified:{" "}
                <span className="font-semibold text-gray-900">
                  {mlResults.length}
                </span>
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2" style={{ borderColor: "#007C5C" }}>
                    <th
                      className="text-left py-3 px-4 font-semibold"
                      style={{ color: "#004C3F" }}
                    >
                      Date
                    </th>
                    <th
                      className="text-left py-3 px-4 font-semibold"
                      style={{ color: "#004C3F" }}
                    >
                      Description
                    </th>
                    <th
                      className="text-right py-3 px-4 font-semibold"
                      style={{ color: "#004C3F" }}
                    >
                      Withdrawal
                    </th>
                    <th
                      className="text-right py-3 px-4 font-semibold"
                      style={{ color: "#004C3F" }}
                    >
                      Deposit
                    </th>
                    <th
                      className="text-right py-3 px-4 font-semibold"
                      style={{ color: "#004C3F" }}
                    >
                      Balance
                    </th>
                    <th
                      className="text-left py-3 px-4 font-semibold"
                      style={{ color: "#004C3F" }}
                    >
                      Category
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mlResults.map((tx, idx) => (
                    <tr
                      key={idx}
                      className="border-b hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        {new Date(tx.Date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">{tx.Description}</td>
                      <td className="py-3 px-4 text-right font-semibold text-red-600">
                        {tx.Withdrawal > 0
                          ? `₹${tx.Withdrawal.toLocaleString()}`
                          : "-"}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-green-600">
                        {tx.Deposit > 0
                          ? `₹${tx.Deposit.toLocaleString()}`
                          : "-"}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">
                        ₹{tx.Balance.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-1"
                          style={{
                            backgroundColor: "#E0F2F1",
                            color: "#004C3F",
                          }}
                        >
                          <Sparkles
                            className="w-3 h-3"
                            style={{ color: "#00A388" }}
                          />
                          {tx.Category}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!showMLResults && (
        <div className="text-center py-12">
          <Upload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 mb-2">
            Upload a CSV or Excel file to classify transactions with ML.
          </p>
          <p className="text-sm text-gray-500">
            Supported formats: .csv, .xlsx, .xls
          </p>
        </div>
      )}
      {onNext && <NextButton onClick={onNext} />}
    </div>
  );
}
