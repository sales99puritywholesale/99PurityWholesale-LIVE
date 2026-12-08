// Hidden on screen; when printing it is the only thing on the paper.
const CSS = '.slip-print{display:none}@media print{body *{visibility:hidden}.slip-print,.slip-print *{visibility:visible}.slip-print{display:block;position:absolute;left:0;top:0;width:100%;padding:24px;background:#fff;color:#0B0F14}}';

/** Warehouse packing slip: who it goes to, what to pack and where to pick it. No prices. */
export function PackingSlip({ number, reference, company, address, lines, picks }: {
  number: string; reference: string; company: string; address: readonly string[];
  lines: readonly { sku: string; quantity: number }[]; picks: readonly { location: string; external_sku: string; lot_number: string; qty: number }[];
}) {
  return (
    <div className="slip-print text-sm">
      <style>{CSS}</style>
      <div className="flex justify-between border-b-2 border-slate-900 pb-3"><p className="text-2xl font-bold">Packing slip</p><div className="text-right"><p className="font-bold">{number}</p><p>Reference {reference}</p><p>{company}</p></div></div>
      <p className="mt-4 font-semibold">Ship to</p>
      {address.map((v, i) => <p key={i}>{v}</p>)}
      <table className="mt-4 w-full text-left">
        <thead><tr className="border-b border-slate-400"><th className="py-1">SKU</th><th className="py-1 text-right">Quantity</th></tr></thead>
        <tbody>{lines.map((l) => <tr key={l.sku} className="border-b border-slate-200"><td className="py-1">{l.sku}</td><td className="py-1 text-right">{l.quantity}</td></tr>)}</tbody>
      </table>
      {picks.length > 0 && (
        <table className="mt-5 w-full text-left">
          <thead><tr className="border-b border-slate-400"><th className="py-1">Pick from</th><th className="py-1">SKU</th><th className="py-1">Lot</th><th className="py-1 text-right">Qty</th></tr></thead>
          <tbody>{picks.map((p, i) => <tr key={i} className="border-b border-slate-200"><td className="py-1">{p.location}</td><td className="py-1">{p.external_sku}</td><td className="py-1">{p.lot_number}</td><td className="py-1 text-right">{p.qty}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}
