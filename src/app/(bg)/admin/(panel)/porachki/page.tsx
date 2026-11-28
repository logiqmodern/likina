import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LinkTabs } from "@/components/admin/common/link-tabs";
import { Pagination } from "@/components/admin/common/pagination";
import { EmptyState, PageHeader } from "@/components/admin/forms";
import { Panel, PanelSkeleton, StatusChip } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { ORDER_STATUS_LABELS } from "@/domain/orders";
import { formatEur } from "@/domain/pricing";
import { adminSection } from "@/lib/admin-nav";
import { DELIVERY_SHORT, PAYMENT_SHORT, sofiaDateTime as dt } from "@/lib/order-labels";
import { requireAdmin } from "@/server/admin/auth";
import { listOrders, ORDER_TABS, type OrderTab } from "@/server/admin/orders";

export const metadata: Metadata = { title: "Поръчки" };

const PAGE_SIZE = 50;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";


function href(p: { tab?: string; q?: string; str?: number }) {
  const s = new URLSearchParams();
  if (p.tab) s.set("status", p.tab);
  if (p.q) s.set("q", p.q);
  if (p.str && p.str > 1) s.set("str", String(p.str));
  const qs = s.toString();
  return qs ? `/admin/porachki?${qs}` : "/admin/porachki";
}

export default function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHeader title="Поръчки" description="Новите поръчки са в „За обработка“. Натисни поръчка за детайли и следващата стъпка." />
      <Suspense fallback={<PanelSkeleton rows={6} />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Orders({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin({ roles: adminSection("porachki").roles });
  const sp = await searchParams;
  const tab = (one(sp.status) in ORDER_TABS ? one(sp.status) : "") as OrderTab;
  const q = one(sp.q).slice(0, 80);
  const pageNum = Number(one(sp.str));
  const page = Number.isInteger(pageNum) && pageNum >= 1 ? pageNum : 1;
  const { items, total, counts } = await listOrders(getDb(), { tab, search: q, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });

  return (
    <div className="flex flex-col gap-4">
      <LinkTabs
        label="Поръчки по статус"
        tabs={(Object.keys(ORDER_TABS) as OrderTab[]).map((t) => ({ href: href({ tab: t }), label: ORDER_TABS[t].label, count: counts[t], current: t === tab }))}
      />
      <form className="flex gap-2" action="/admin/porachki">
        {tab ? <input type="hidden" name="status" value={tab} /> : null}
        <label htmlFor="order-q" className="sr-only">
          Търси поръчка
        </label>
        <input id="order-q" name="q" defaultValue={q} placeholder="Номер, име, имейл или телефон" className="field-input min-w-0 flex-1" />
        <button className="btn btn-secondary min-h-11">Търси</button>
      </form>
      {items.length === 0 ? (
        <EmptyState>{q ? "Няма поръчки за това търсене." : "Няма поръчки тук."}</EmptyState>
      ) : (
        <Panel className="overflow-hidden">
          <ul className="divide-y divide-line">
            {items.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/porachki/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-[#FAF6F0]">
                  <span className="font-bold tabular-nums">{o.number}</span>
                  <span className="min-w-0 flex-1 truncate">{o.customerName}</span>
                  <span className="text-[13px] text-muted">
                    {DELIVERY_SHORT[o.deliveryMethod]} · {PAYMENT_SHORT[o.paymentMethod]}
                  </span>
                  <span className="font-bold tabular-nums">{formatEur(o.totalCents)}</span>
                  <StatusChip label={ORDER_STATUS_LABELS[o.status].bg} />
                  <span className="w-full text-[13px] tabular-nums text-muted sm:w-auto">{dt.format(o.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {total > PAGE_SIZE ? (
        <Panel>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(p: number) => href({ tab, q, str: p })} />
        </Panel>
      ) : null}
    </div>
  );
}
