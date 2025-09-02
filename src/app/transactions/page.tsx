"use client";
import React, { useState, useMemo } from "react";
import {
  HandCoins,
  CheckCheck,
  Clock,
  Ban,
} from "lucide-react";

// Transaction Data Example
const allTransactions = [
  {
    id: "TXN001",
    amount: "$1,250.00",
    merchant: "Amazon Pay",
    paymentProvider: "Amazon Pay",
    paymentMethod: "Credit Card",
    status: "Matched",
    date: "2025-07-13T14:30:00",
  },
  {
    id: "TXN002",
    amount: "$850.50",
    merchant: "PayPal",
    paymentProvider: "PayPal",
    paymentMethod: "PayPal",
    status: "Pending",
    date: "2025-07-13T14:25:00",
  },
  {
    id: "TXN003",
    amount: "$2,100.00",
    merchant: "Stripe",
    paymentProvider: "Stripe",
    paymentMethod: "Credit Card",
    status: "Unmatched",
    date: "2025-07-13T14:22:00",
  },
  {
    id: "TXN004",
    amount: "$675.25",
    merchant: "Apple Pay",
    paymentProvider: "Apple Pay",
    paymentMethod: "Apple Pay",
    status: "Matched",
    date: "2025-07-13T14:18:00",
  },
  {
    id: "TXN005",
    amount: "$1,890.75",
    merchant: "Google Pay",
    paymentProvider: "Google Pay",
    paymentMethod: "Google Pay",
    status: "Pending",
    date: "2025-07-13T14:15:00",
  },
];

// Filter options
const dateRanges = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "This month", days: null },
];

export default function TransactionsPage() {
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [providerFilter, setProviderFilter] = useState("All");
  const [dateRangeFilter, setDateRangeFilter] = useState(dateRanges[0].label);

  // Helper for date filtering logic
  const filterByDate = (dateStr) => {
    const transactionDate = new Date(dateStr);
    const now = new Date();
    if (dateRangeFilter === "All") return true;
    if (dateRangeFilter === "This month") {
      return (
        transactionDate.getMonth() === now.getMonth() &&
        transactionDate.getFullYear() === now.getFullYear()
      );
    }
    const range = dateRanges.find((r) => r.label === dateRangeFilter)?.days;
    if (!range) return true;
    const diffDays = (now - transactionDate) / (1000 * 60 * 60 * 24);
    return diffDays <= range;
  };

  // Filtered transactions list
  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((t) => {
      return (
        (statusFilter === "All" || t.status === statusFilter) &&
        (providerFilter === "All" || t.paymentProvider === providerFilter) &&
        filterByDate(t.date)
      );
    });
  }, [statusFilter, providerFilter, dateRangeFilter]);

  // KPI config for cards
  const kpiData = [
    {
      title: "Total Transactions",
      value: allTransactions.length.toString(),
      icon: <HandCoins size={22} className="text-blue-500" />,
      iconBg: "bg-blue-100",
    },
    {
      title: "Matched Transactions",
      value: allTransactions.filter((t) => t.status === "Matched").length.toString(),
      icon: <CheckCheck size={22} className="text-green-500" />,
      iconBg: "bg-green-100",
    },
    {
      title: "Pending Transactions",
      value: allTransactions.filter((t) => t.status === "Pending").length.toString(),
      icon: <Clock size={22} className="text-yellow-500" />,
      iconBg: "bg-yellow-100",
    },
    {
      title: "Unmatched Transactions",
      value: allTransactions.filter((t) => t.status === "Unmatched").length.toString(),
      icon: <Ban size={22} className="text-red-500" />,
      iconBg: "bg-red-100",
    },
  ];

  const uniqueProviders = ["All", ...new Set(allTransactions.map((t) => t.paymentProvider))];
  const statusOptions = ["All", "Matched", "Pending", "Unmatched"];

  return (
    <div className="p-6 space-y-6 bg-background">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <p className="text-sm text-muted-foreground">Manage and review payment transactions</p>
      </div>

      {/* KPI Cards */}
      <section className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {kpiData.map((k, i) => (
          <div
            key={i}
            className="rounded-xl bg-white shadow-sm border border-gray-200 flex flex-row items-center gap-4 p-6 transition-all hover:shadow-md hover:bg-gray-50 cursor-pointer"
          >
            <div className={`flex items-center justify-center rounded-full w-12 h-12 ${k.iconBg}`}>
              {k.icon}
            </div>
            <div>
              <div className="text-sm text-gray-500 font-medium">{k.title}</div>
              <div className="mt-1 text-2xl font-bold text-gray-700">{k.value}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Filters Toggle */}
      <section className="flex items-center gap-2 mt-2 mb-2">
        <button
          className="px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm text-gray-700 hover:bg-gray-100 transition"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
          aria-controls="filters-section"
        >
          {showFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </section>

      {/* Filters Area */}
      {showFilters && (
        <section
          id="filters-section"
          className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-4"
        >
          <div>
            <label className="block mb-1 text-xs font-medium text-gray-500">Status</label>
            <select
              className="w-full p-2 border rounded-md bg-gray-50 focus:outline-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1 text-xs font-medium text-gray-500">Payment Provider</label>
            <select
              className="w-full p-2 border rounded-md bg-gray-50 focus:outline-none"
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
            >
              {uniqueProviders.map((provider) => (
                <option key={provider} value={provider}>
                  {provider}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1 text-xs font-medium text-gray-500">Date Range</label>
            <select
              className="w-full p-2 border rounded-md bg-gray-50 focus:outline-none"
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
            >
              {dateRanges.map(({ label }) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
              <option value="All">All</option>
            </select>
          </div>
          <div>
            <label className="block mb-1 text-xs font-medium text-gray-500">Amount Range</label>
            <input
              type="text"
              disabled
              className="w-full p-2 border rounded-md bg-gray-50 cursor-not-allowed"
              placeholder="Min - Max"
            />
          </div>
        </section>
      )}

      {/* Transaction Table */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <div className="font-semibold">Transaction List</div>
          <div className="text-sm text-muted-foreground">Detailed view of payment transactions</div>
        </div>
        <div className="min-w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                {[
                  "Transaction ID",
                  "Amount",
                  "Merchant",
                  "Payment Provider",
                  "Payment Method",
                  "Status",
                  "Date",
                ].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center p-6 text-gray-400 italic"
                  >
                    No transactions match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3 font-medium">{t.id}</td>
                    <td className="px-4 py-3">{t.amount}</td>
                    <td className="px-4 py-3">{t.merchant}</td>
                    <td className="px-4 py-3">{t.paymentProvider}</td>
                    <td className="px-4 py-3">{t.paymentMethod}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 ${
                          t.status === "Matched"
                            ? "text-green-600 bg-green-100"
                            : t.status === "Pending"
                            ? "text-yellow-700 bg-yellow-100"
                            : "text-red-600 bg-red-100"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {new Date(t.date).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 text-xs text-muted-foreground">
          Showing {filteredTransactions.length} of {allTransactions.length} transactions
        </div>
      </section>
    </div>
  );
}
