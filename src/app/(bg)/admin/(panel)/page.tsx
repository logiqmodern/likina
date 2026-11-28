import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/forms";
import { Panel, PanelSkeleton } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { formatEur } from "@/domain/pricing";
import { requireAdmin } from "@/server/admin/auth";
import { dashboardCounts } from "@/server/admin/dashboard";

export const metadata: Metadata = { title: "Табло" };

function Tile({ href, value, label, alert }: { href: string; value: string | number; label: string; alert?: boolean }) {
  return (
    <Link href={href} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2">
      <Panel className={`h-full p-4 transition hover:shadow-md ${alert ? "border-warning-border bg-warning-bg" : ""}`}>
        <p className={`text-3xl font-extrabold tabular-nums ${alert ? "text-warning-text" : ""}`}>{value}</p>
        <p className="mt-1 text-[15px] font-semibold text-ink-2">{label}</p>
      </Panel>
    </Link>
  );
}

/** Keys the site still runs without (names only — never values). */
function missingKeys(): string[] {
  const has = (k: string) => !!process.env[k]?.trim();
  return [
    !has("MYPOS_CONFIG_PACK") && "плащане с карта (MYPOS_CONFIG_PACK)",
    !has("RESEND_API_KEY") && "изпращане на имейли (RESEND_API_KEY)",
    !has("ANTHROPIC_API_KEY") && "автоматичен превод на английски (ANTHROPIC_API_KEY)",
  ].filter((x): x is string => !!x);
}

async function Body() {
  await requireAdmin();
  const c = await dashboardCounts(getDb());
  const missing = missingKeys();
  return (
    <div className="flex flex-col gap-5">
      {missing.length ? (
        <p role="status" className="rounded-xl border border-warning-border bg-warning-bg px-3.5 py-3 text-[15px] text-warning-text">
          <strong>Още не е включено:</strong> {missing.join(" · ")}. Ключовете се добавят във Vercel → Settings → Environment Variables.
        </p>
      ) : null}
      <section aria-labelledby="today">
        <h2 id="today" className="mb-2 text-lg font-extrabold">
          За днес
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile href="/admin/porachki" value={c.toProcess} label="поръчки за обработка" alert={c.toProcess > 0} />
          <Tile href="/admin/porachki?status=izprateni" value={c.shippedOpen} label="изпратени, чакат доставка" />
          <Tile href="/admin/porachki?status=chakat" value={c.awaitingPayment} label="чакат плащане с карта" />
          <Tile href="/admin/zapitvaniya" value={c.newInquiries} label="нови запитвания" alert={c.newInquiries > 0} />
        </div>
      </section>
      <section aria-labelledby="month">
        <h2 id="month" className="mb-2 text-lg font-extrabold">
          Този месец
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile href="/admin/porachki?status=zatvoreni" value={formatEur(c.monthCents)} label={`продажби (${c.monthOrders} ${c.monthOrders === 1 ? "поръчка" : "поръчки"})`} />
          <Tile href="/admin/tvorbi" value={c.available} label="творби в продажба" />
          <Tile href="/admin/tvorbi" value={c.sizeCheck} label="с размер за проверка" alert={c.sizeCheck > 0} />
          <Tile href="/admin/tvorbi" value={c.missingEn} label="без английско заглавие" alert={c.missingEn > 0} />
        </div>
      </section>
      {c.emailFailed > 0 ? (
        <p className="rounded-xl border border-error/30 bg-[#FBE9E7] px-3.5 py-3 text-[15px] text-error">
          {c.emailFailed} имейла не са изпратени през последните 14 дни. Виж <Link className="link" href="/admin/nastroyki/odit">Одит</Link>.
        </p>
      ) : null}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Табло" />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <Body />
      </Suspense>
    </>
  );
}
