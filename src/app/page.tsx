import { 
  HandCoins, 
  Settings2, 
  CheckCheck,
  GaugeCircle, 
  AlertCircle, 
  Clock 
} from "lucide-react";

export default function Home() {
  // Choose relevant icons for each KPI card
  const kpiData = [
    {
      title: "Total Transactions",
      value: "1,234,567",
      sub: "+12% from last month",
      icon: <HandCoins size={15} className="text-blue-600" />,
      accent: "text-gray-700",
      iconBg: "bg-blue-100"
    },
    {
      title: "Match Rate (Rule Engine)",
      value: "93.2%",
      sub: "+1.5% from last week",
      icon: <Settings2 size={15} className="text-green-600" />,
      accent: "text-green-600",
      iconBg: "bg-green-100"
    },
    {
      title: "Match Rate (AI Engine)",
      value: "97.4%",
      sub: "+3% from last week",
      icon: <GaugeCircle size={15} className="text-purple-600" />,
      accent: "text-purple-600",
      iconBg: "bg-purple-100"
    },
    {
      title: "Pending Review",
      value: "3,221",
      sub: "-8% from yesterday",
      icon: <Clock size={15} className="text-yellow-600" />,
      accent: "text-yellow-600",
      iconBg: "bg-yellow-100"
    },
    {
      title: "Active Alerts",
      value: "3",
      sub: "high priority",
      icon: <AlertCircle size={15} className="text-red-600" />,
      accent: "text-red-600",
      iconBg: "bg-red-100"
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your payment reconciliation system
        </p>
      </div>

      {/* Minimalist KPI Cards Section with Hover & Icons */}
      <section className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-5">
        {kpiData.map((kpi, i) => (
          <div
            key={i}
            className={`rounded-xl p-6 bg-white border border-gray-200 shadow-sm flex flex-row gap-4 items-center transition-all hover:shadow-md hover:border-gray-300 hover:bg-gray-50 cursor-pointer`}
          >
            <span className={`p-2 rounded-lg ${kpi.iconBg} flex items-center justify-center`}>
              {kpi.icon}
            </span>
            <div className="flex flex-col gap-1">
              <div className="text-xs font-medium text-gray-500">{kpi.title}</div>
              <div className={`mt-1 text-2xl font-semibold ${kpi.accent}`}>{kpi.value}</div>
              <div className="mt-1 text-xs text-gray-400">{kpi.sub}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Recent Transactions Section */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <div className="font-semibold">Recent Transactions</div>
          <div className="text-sm text-muted-foreground">
            Latest payment reconciliation activities
          </div>
        </div>
        <ul className="divide-y divide-gray-100">
          {[
            {
              id: "TXN001",
              merchant: "Amazon Pay",
              amount: "$1,250.00",
              status: "Matched",
              tone: "text-green-600 bg-green-50",
            },
            {
              id: "TXN002",
              merchant: "PayPal",
              amount: "$850.50",
              status: "Pending",
              tone: "text-yellow-800 bg-yellow-50",
            },
            {
              id: "TXN003",
              merchant: "Stripe",
              amount: "$2,100.00",
              status: "Unmatched",
              tone: "text-red-700 bg-red-50",
            },
            {
              id: "TXN004",
              merchant: "Apple Pay",
              amount: "$675.25",
              status: "Matched",
              tone: "text-green-600 bg-green-50",
            },
            {
              id: "TXN005",
              merchant: "Google Pay",
              amount: "$1,890.75",
              status: "Pending",
              tone: "text-yellow-800 bg-yellow-50",
            },
          ].map((t) => (
            <li key={t.id} className="flex items-center justify-between p-4">
              <div>
                <div className="font-medium">{t.id}</div>
                <div className="text-sm text-gray-500">{t.merchant}</div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm font-medium">{t.amount}</div>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${t.tone}`}>
                  {t.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
