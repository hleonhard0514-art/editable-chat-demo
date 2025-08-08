import { prisma } from "@/lib/db";
import { estimateCost } from "@/lib/tokens";

export default async function TokenCostPanel({ threadId }: { threadId: string }) {
  const msgs = await prisma.message.findMany({ where: { threadId }, select: { tokensIn: true, tokensOut: true } });
  const totals = msgs.reduce((acc, m) => ({ in: acc.in + (m.tokensIn || 0), out: acc.out + (m.tokensOut || 0) }), { in: 0, out: 0 });
  const costs = estimateCost(totals.in, totals.out);

  return (
    <div className="bg-neutral-900 rounded-xl p-3 text-sm">
      <div className="font-medium mb-1">Tokens & Cost</div>
      <div className="text-neutral-300">Input: {totals.in}</div>
      <div className="text-neutral-300">Output: {totals.out}</div>
      <div className="text-neutral-400 mt-1">Est. Cost: ${costs.total.toFixed(4)}</div>
    </div>
  );
}
