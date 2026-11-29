import { useState } from "react";
import Navbar from "./components/navbar/Navbar";
import HomePage from "./pages/HomePage";
import TransactionPage from "./pages/TransactionPage";
import TargetPage from "./pages/TargetPage";
import ReportPage from "./pages/ReportPage";

export default function App() {
  const [activeTab, setActiveTab] = useState("beranda");

  function handleOpenTransactionModal() {
    setActiveTab("transaksi");
  }
  return (
    <div className="min-h-screen bg-brand-bg text-brand-dark">
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />
      {activeTab === "beranda" && (
        <HomePage onNavigateTab={setActiveTab} onOpenTransactionModal={handleOpenTransactionModal} />
      )}

      {activeTab === "transaksi" && <TransactionPage onOpenTransactionModal={() => {}} />}

      {activeTab === "target" && (
        <TargetPage onOpenTransactionModal={handleOpenTransactionModal} onOpenCreateTargetModal={() => {}} />
      )}

      {activeTab === "laporan" && <ReportPage onOpenTransactionModal={handleOpenTransactionModal} />}
    </div>
  );
}
