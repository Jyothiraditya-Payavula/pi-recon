export default function ReconciliationPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reconciliation</h1>
        <p className="text-sm text-muted-foreground">Automated matching and manual reconciliation workflows</p>
      </div>

      <section className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {[{ title: "Auto Matched", value: "1,175,234", sub: "95.2% success rate" },{ title: "Manual Review", value: "4,832", sub: "Requires attention" },{ title: "Exceptions", value: "1,501", sub: "Failed to match" },{ title: "Processing Time", value: "2.3s", sub: "Avg per transaction" }].map((k, i) => (
          <div key={i} className="rounded-lg border bg-card p-4">
            <div className="text-sm text-muted-foreground">{k.title}</div>
            <div className="mt-2 text-2xl font-semibold">{k.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{k.sub}</div>
          </div>
        ))}
      </section>

      <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
        <section className="rounded-lg border bg-card">
          <div className="p-4 border-b">
            <div className="font-semibold">Unmatched Transactions</div>
            <div className="text-sm text-muted-foreground">Transactions requiring manual review</div>
          </div>
          <ul className="divide-y">
            {[{id:"TXN009", merchant:"Shopify", amount:"$1,450.00", conf:"85%"},{id:"TXN010", merchant:"WooCommerce", amount:"$2,200.00", conf:"72%"},{id:"TXN011", merchant:"BigCommerce", amount:"$890.50", conf:"68%"},{id:"TXN012", merchant:"Magento", amount:"$3,100.00", conf:"91%"}].map((t) => (
              <li key={t.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{t.id} <span className="text-xs text-muted-foreground ml-1">{t.merchant}</span></div>
                  <div className="text-xs text-muted-foreground">Confidence: {t.conf}</div>
                </div>
                <div className="text-sm font-medium">{t.amount}</div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border bg-card">
          <div className="p-4 border-b">
            <div className="font-semibold">Suggested Matches</div>
            <div className="text-sm text-muted-foreground">AI-powered matching suggestions</div>
          </div>
          <ul className="divide-y">
            {["TXN009 → BANK_001","TXN010 → BANK_002","TXN011 → BANK_003","TXN012 → BANK_004"].map((s, i) => (
              <li key={i} className="p-4 flex items-center justify-between">
                <div className="font-medium">{s}</div>
                <button className="h-8 px-3 rounded-md border text-sm hover:bg-accent">Review</button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-lg border bg-card">
        <div className="p-4 border-b font-semibold">Active Matching Rules</div>
        <div className="p-4 grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {["Exact Amount Match","Date Range ±1 Day","Merchant Name Fuzzy","Reference Number","Customer Email","Transaction ID"].map((r,i)=> (
            <div key={i} className="rounded-md border p-3 flex items-center justify-between">
              <div className="text-sm font-medium">{r}</div>
              <span className="text-xs rounded-full bg-green-100 text-green-700 px-2 py-0.5">active</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


