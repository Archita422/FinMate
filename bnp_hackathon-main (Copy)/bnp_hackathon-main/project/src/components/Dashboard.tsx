import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useRiskProfile } from "../contexts/RiskProfileContext";
import {
  LogOut,
  Wallet,
  TrendingUp,
  FileText,
  Shield,
  BookOpen,
  Settings,
} from "lucide-react";
import Transactions from "./Transactions";
import AdvisoryReport from "./AdvisoryReport";
import RiskProfile from "./RiskProfile";
import KnowledgeCenter from "./KnowledgeCenter";
import NextButton from "./NextButton";
import RiskAppetiteForm from "./RiskAppetiteForm";

type Tab = "transactions" | "advisory" | "risk" | "knowledge" | "update-risk";

export default function Dashboard() {
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("transactions");

  const tabs = [
    { id: "transactions" as Tab, name: "Transactions", icon: TrendingUp },
    { id: "advisory" as Tab, name: "Advisory Report", icon: FileText },
    { id: "risk" as Tab, name: "Risk Profile", icon: Shield },
    { id: "knowledge" as Tab, name: "Knowledge Center", icon: BookOpen },
  ];

  const goNext = () => {
    const order: Tab[] = ["transactions", "advisory", "risk", "knowledge"];
    const idx = order.indexOf(activeTab);
    const next = order[(idx + 1) % order.length];
    setActiveTab(next);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F5F5F5" }}>
      <nav className="shadow-sm" style={{ backgroundColor: "#007C5C" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                <Wallet className="w-6 h-6" style={{ color: "#007C5C" }} />
              </div>
              <h1 className="text-2xl font-bold ml-3 text-white">FINMATE</h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab("update-risk")}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white hover:bg-white/10 transition-colors border border-white/20"
                title="Update your risk preferences and get new recommendations"
              >
                <Settings className="w-5 h-5" />
                <span>Update Risk Profile</span>
              </button>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white hover:bg-white/10 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "text-white shadow-lg"
                    : "bg-white text-gray-700 hover:shadow-md"
                }`}
                style={
                  activeTab === tab.id
                    ? {
                        background:
                          "linear-gradient(135deg, #007C5C 0%, #00A388 100%)",
                      }
                    : {}
                }
              >
                <Icon className="w-5 h-5" />
                {tab.name}
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          {activeTab === "transactions" && <Transactions onNext={goNext} />}
          {activeTab === "advisory" && <AdvisoryReport onNext={goNext} />}
          {activeTab === "risk" && <RiskProfile onNext={goNext} />}
          {activeTab === "knowledge" && <KnowledgeCenter onNext={goNext} />}
          {activeTab === "update-risk" && (
            <RiskAppetiteForm
              isUpdate={true}
              onComplete={() => setActiveTab("risk")}
            />
          )}
        </div>
      </div>
    </div>
  );
}
