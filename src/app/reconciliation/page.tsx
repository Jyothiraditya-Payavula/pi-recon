"use client";
import { CheckCircle, Eye, XCircle, AlertCircle, ArrowRight } from "lucide-react";

export default function ReconciliationPage() {
  // Example data for unmatched transactions with reasons
  const unmatchedTxns = [
    { id: "TXN009", merchant: "Shopify", amount: "$1,450.00", conf: "85%", reason: "Reference number mismatch" },
    { id: "TXN010", merchant: "WooCommerce", amount: "$2,200.00", conf: "72%", reason: "Amount discrepancy" },
    { id: "TXN011", merchant: "BigCommerce", amount: "$890.50", conf: "68%", reason: "Missing customer email" },
    { id: "TXN012", merchant: "Magento", amount: "$3,100.00", conf: "91%", reason: "Date outside allowed range" },
  ];

  const suggestions = [
    { txn: "TXN009 → BANK_001", conf: "95%" },
    { txn: "TXN010 → BANK_002", conf: "88%" },
    { txn: "TXN011 → BANK_003", conf: "82%" },
    { txn: "TXN012 → BANK_004", conf: "91%" },
  ];

  const kpiData = [
    {
      title: "Auto Matched",
      value: "1,175,234",
      sub: "95.2% success rate",
      iconBg: "bg-green-100",
      icon: <CheckCircle size={15} className="text-green-600" />,
      border: "border-green-200",
    },
    {
      title: "Manual Review",
      value: "4,832",
      sub: "Requires attention",
      iconBg: "bg-yellow-100",
      icon: <Eye size={15} className="text-yellow-600" />,
      border: "border-yellow-200",
    },
    {
      title: "Exceptions",
      value: "1,501",
      sub: "Failed to match",
      iconBg: "bg-red-100",
      icon: <AlertCircle size={15} className="text-red-600" />,
      border: "border-red-200",
    },
    {
      title: "Processing Time",
      value: "2.3s",
      sub: "Avg per transaction",
      iconBg: "bg-blue-100",
      icon: <ArrowRight size={15} className="text-blue-600" />,
      border: "border-blue-200",
    },
  ];

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <div className="mb-2">
        <h1 className="text-3xl font-bold tracking-tight mb-1">Reconciliation</h1>
        <p className="text-base text-gray-500">Automated matching and manual reconciliation workflows</p>
      </div>
      <br />

      {/* KPIs Section */}
      <section className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {kpiData.map((k, i) => (
          <div
            key={i}
            className={`flex flex-row items-center gap-5 bg-white ${k.border}  rounded-2xl p-6 h-full transition hover:shadow-md`}
          >
            <div className={`flex items-center justify-center rounded-full h-14 w-14 ${k.iconBg}`}>
              {k.icon}
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500 mb-1">{k.title}</div>
              <div className="text-2xl font-bold text-gray-800">{k.value}</div>
              <div className="text-xs text-gray-400 mt-1">{k.sub}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Main Content */}
      <div className="grid gap-8 grid-cols-1 xl:grid-cols-2">
        {/* Unmatched Transactions */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex-1 min-h-[380px]">
          <div className="mb-4">
            <div className="font-semibold text-lg text-gray-700 mb-1">Unmatched Transactions</div>
            <div className="text-sm text-gray-400">Transactions requiring manual review</div>
          </div>
          <ul className="space-y-4">
            {unmatchedTxns.map((t) => (
              <li key={t.id} className="flex justify-between items-center py-2 px-2 rounded-xl hover:bg-gray-50 transition">
                <div className="flex items-center gap-4">
                  <span className="flex items-center justify-center h-9 w-9 rounded-full bg-yellow-100">
                    <AlertCircle size={20} className="text-yellow-600" />
                  </span>
                  <div>
                    <span className="font-semibold text-gray-700">
                      {t.id} <span className="font-normal text-xs text-gray-500">{t.merchant}</span>
                    </span>
                    <div className="text-xs text-red-500 font-medium">{t.reason}</div>
                    <div className="text-xs text-gray-400 mt-1">Confidence: {t.conf}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-base font-semibold text-gray-700">{t.amount}</span>
                  <button className="h-9 w-9 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:bg-gray-100" title="Review">
                    <Eye size={12} className="text-gray-500" />
                  </button>
                  <button className="h-9 w-9 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:bg-green-50" title="Accept">
                    <CheckCircle size={12} className="text-green-600" />
                  </button>
                  <button className="h-9 w-9 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:bg-red-50" title="Reject">
                    <XCircle size={12} className="text-red-600" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Suggested Matches */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex-1 min-h-[380px]">
          <div className="mb-4">
            <div className="font-semibold text-lg text-gray-700 mb-1">Suggested Matches</div>
            <div className="text-sm text-gray-400">AI-powered matching suggestions</div>
          </div>
          <ul className="space-y-4">
            {suggestions.map((s, i) => (
              <li key={i} className="flex justify-between items-center py-2 px-2 rounded-xl hover:bg-gray-50 transition">
                <div className="flex items-center gap-4">
                  <span className="flex items-center justify-center h-9 w-9 rounded-full bg-blue-100">
                    <ArrowRight size={12} className="text-blue-600" />
                  </span>
                  <div>
                    <span className="font-semibold text-gray-700">{s.txn}</span>
                    <div className="text-xs text-gray-400 mt-1">Confidence: {s.conf}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="h-8 px-3 rounded-full border border-gray-200 text-sm bg-white font-medium hover:bg-blue-50">Review</button>
                  <button className="h-9 w-9 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:bg-green-50" title="Accept">
                    <CheckCircle size={12} className="text-green-600" />
                  </button>
                  <button className="h-9 w-9 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:bg-red-50" title="Reject">
                    <XCircle size={12} className="text-red-600" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
