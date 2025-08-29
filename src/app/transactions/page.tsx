export default function TransactionsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
          <p className="text-sm text-muted-foreground">Manage and review payment transactions</p>
        </div>
      </div>

      <section className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {[{ title: "Total", value: "8,214" }, { title: "Matched", value: "6,712" }, { title: "Pending", value: "928" }, { title: "Unmatched", value: "574" }].map((k, i) => (
          <div key={i} className="rounded-lg border bg-card p-4">
            <div className="text-sm text-muted-foreground">{k.title}</div>
            <div className="mt-2 text-2xl font-semibold">{k.value}</div>
          </div>
        ))}
      </section>

      <section className="rounded-lg border bg-card overflow-hidden">
        <div className="p-4 border-b">
          <div className="font-semibold">Transaction List</div>
          <div className="text-sm text-muted-foreground">Detailed view of payment transactions</div>
        </div>
        <div className="min-w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-secondary-foreground">
              <tr>
                {["Transaction ID","Amount","Merchant","Payment Method","Status","Date"].map((h)=>(
                  <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {[
                ["TXN001","$1,250.00","Amazon Pay","Credit Card",{label:"Matched",tone:"text-green-600 bg-green-100"},"2025-07-13 14:30"],
                ["TXN002","$850.50","PayPal","PayPal",{label:"Pending",tone:"text-amber-700 bg-amber-100"},"2025-07-13 14:25"],
                ["TXN003","$2,100.00","Stripe","Credit Card",{label:"Unmatched",tone:"text-red-700 bg-red-100"},"2025-07-13 14:22"],
                ["TXN004","$675.25","Apple Pay","Apple Pay",{label:"Matched",tone:"text-green-600 bg-green-100"},"2025-07-13 14:18"],
                ["TXN005","$1,890.75","Google Pay","Google Pay",{label:"Pending",tone:"text-amber-700 bg-amber-100"},"2025-07-13 14:15"],
              ].map((row) => (
                <tr key={row[0]} className="hover:bg-accent/40">
                  <td className="px-4 py-3 font-medium">{row[0]}</td>
                  <td className="px-4 py-3">{row[1]}</td>
                  <td className="px-4 py-3">{row[2]}</td>
                  <td className="px-4 py-3">{row[3]}</td>
                  <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 ${row[4].tone}`}>{row[4].label}</span></td>
                  <td className="px-4 py-3 whitespace-nowrap">{row[5]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 text-xs text-muted-foreground">Showing 1-5 of 1,234,567 transactions</div>
      </section>
    </div>
  );
}


