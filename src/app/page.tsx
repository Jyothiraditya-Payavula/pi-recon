export default function Home() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your payment reconciliation system</p>
      </div>

      <section className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {[{
          title: "Total Transactions",
          value: "1,234,567",
          sub: "+12% from last month"
        },{
          title: "Match Rate",
          value: "95.2%",
          sub: "+2.1% from last week"
        },{
          title: "Pending Review",
          value: "3,221",
          sub: "-8% from yesterday"
        },{
          title: "Active Alerts",
          value: "3",
          sub: "high priority"
        }].map((kpi, i) => (
          <div key={i} className="rounded-lg border bg-card p-4">
            <div className="text-sm text-muted-foreground">{kpi.title}</div>
            <div className="mt-2 text-2xl font-semibold">{kpi.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{kpi.sub}</div>
          </div>
        ))}
      </section>

      <section className="rounded-lg border bg-card">
        <div className="p-4 border-b">
          <div className="font-semibold">Recent Transactions</div>
          <div className="text-sm text-muted-foreground">Latest payment reconciliation activities</div>
        </div>
        <ul className="divide-y">
          {[
            { id: "TXN001", merchant: "Amazon Pay", amount: "$1,250.00", status: "Matched", tone: "text-green-600 bg-green-100" },
            { id: "TXN002", merchant: "PayPal", amount: "$850.50", status: "Pending", tone: "text-amber-700 bg-amber-100" },
            { id: "TXN003", merchant: "Stripe", amount: "$2,100.00", status: "Unmatched", tone: "text-red-700 bg-red-100" },
            { id: "TXN004", merchant: "Apple Pay", amount: "$675.25", status: "Matched", tone: "text-green-600 bg-green-100" },
            { id: "TXN005", merchant: "Google Pay", amount: "$1,890.75", status: "Pending", tone: "text-amber-700 bg-amber-100" }
          ].map((t) => (
            <li key={t.id} className="flex items-center justify-between p-4">
              <div>
                <div className="font-medium">{t.id}</div>
                <div className="text-sm text-muted-foreground">{t.merchant}</div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm font-medium">{t.amount}</div>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${t.tone}`}>{t.status}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
