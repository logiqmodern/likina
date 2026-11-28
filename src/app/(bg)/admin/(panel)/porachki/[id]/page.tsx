import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { BackLink } from "@/components/admin/common/page-parts";
import { PageHeader } from "@/components/admin/forms";
import { OrderNotesForm, OrderStatusButtons } from "@/components/admin/orders/order-controls";
import { Panel, PanelSkeleton, StatusChip } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { ORDER_STATUS_LABELS } from "@/domain/orders";
import { formatEur } from "@/domain/pricing";
import { adminSection } from "@/lib/admin-nav";
import { mediaSrc } from "@/lib/media";
import { DELIVERY_SHORT, PAYMENT_SHORT, sofiaDateTime as dt } from "@/lib/order-labels";
import { requireAdmin } from "@/server/admin/auth";
import { getOrderForAdmin } from "@/server/admin/orders";

export const metadata: Metadata = { title: "Поръчка" };

type Props = { params: Promise<{ id: string }> };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="shrink-0 text-[13px] font-semibold text-muted sm:w-36 sm:text-[15px]">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

async function Body({ params }: Props) {
  await requireAdmin({ roles: adminSection("porachki").roles });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const data = await getOrderForAdmin(getDb(), id);
  if (!data) notFound();
  const { order: o, items, payments, next } = data;
  const pickup = o.deliveryMethod === "pickup";
  const place = [o.delivery.city, o.delivery.postCode, o.delivery.officeCode, o.delivery.officeName, o.delivery.address].filter(Boolean).join(", ");
  const timeline = [
    ["Създадена", o.createdAt],
    ["Платена", o.paidAt],
    ["Изпратена", o.shippedAt],
    ["Доставена", o.deliveredAt],
    ["Затворена", o.closedAt],
  ].filter((t): t is [string, Date] => t[1] instanceof Date);

  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/admin/porachki">Всички поръчки</BackLink>
      <PageHeader title={`Поръчка ${o.number}`} description={<StatusChip label={ORDER_STATUS_LABELS[o.status].bg} />} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="flex flex-col gap-4">
          <Panel className="p-4 sm:p-6">
            <h2 className="mb-3 text-lg font-extrabold">Творби</h2>
            <ul className="flex flex-col gap-3">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F4EFE8]">
                    {i.imageMediaId ? <Image src={mediaSrc(i.imageMediaId)} alt="" fill sizes="56px" className="object-contain" /> : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/tvorbi/${i.artworkId}`} className="link font-bold">
                      {i.titleBg}
                    </Link>
                    <p className="text-[13px] text-muted">
                      {i.artistName ?? ""}
                      {i.kind === "print" ? ` · арт принт × ${i.qty}` : ""}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">{formatEur(i.lineTotalCents)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-1 border-t border-line pt-3 text-[15px] tabular-nums">
              {o.discountCents ? <Row label="Отстъпка">−{formatEur(o.discountCents)}</Row> : null}
              <Row label="Доставка">{o.shippingCents ? formatEur(o.shippingCents) : "Включена"}</Row>
              <Row label="Общо">
                <strong>{formatEur(o.totalCents)}</strong>
              </Row>
            </dl>
          </Panel>

          <Panel className="p-4 sm:p-6">
            <h2 className="mb-3 text-lg font-extrabold">Клиент и доставка</h2>
            <dl className="flex flex-col gap-2 text-[15px]">
              <Row label="Име">{o.customerName}</Row>
              <Row label="Телефон">
                <a className="link" href={`tel:${o.phone}`}>
                  {o.phone}
                </a>
              </Row>
              <Row label="Имейл">
                <a className="link" href={`mailto:${o.email}`}>
                  {o.email}
                </a>
              </Row>
              <Row label="Доставка">
                {DELIVERY_SHORT[o.deliveryMethod]}
                {place ? ` — ${place}` : ""}
              </Row>
              <Row label="Плащане">{PAYMENT_SHORT[o.paymentMethod]}</Row>
              {o.notesClient ? <Row label="Бележка от клиента">{o.notesClient}</Row> : null}
              {o.invoice ? (
                <Row label="Фактура">
                  {o.invoice.company}, ЕИК {o.invoice.eik}
                  {o.invoice.vatNumber ? `, ДДС ${o.invoice.vatNumber}` : ""}, МОЛ {o.invoice.mol}, {o.invoice.address}
                </Row>
              ) : null}
              <Row label="Език">{o.locale.toUpperCase()}</Row>
            </dl>
          </Panel>

          {payments.length ? (
            <Panel className="p-4 sm:p-6">
              <h2 className="mb-3 text-lg font-extrabold">Плащания (myPOS)</h2>
              <ul className="flex flex-col gap-1.5 text-[15px] tabular-nums">
                {payments.map((p) => (
                  <li key={p.id}>
                    {dt.format(p.createdAt)} · {p.kind === "refund" ? "Връщане" : "Плащане"} {formatEur(p.amountCents)} · {{ succeeded: "успешно", failed: "неуспешно", cancelled: "отказано" }[p.result]} ·{" "}
                    <span className="text-muted">{p.providerRef}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-4">
          <Panel className="flex flex-col gap-3 p-4 sm:p-6">
            <h2 className="text-lg font-extrabold">Следваща стъпка</h2>
            <OrderStatusButtons id={o.id} next={next} pickup={pickup} />
          </Panel>
          <Panel className="p-4 sm:p-6">
            <OrderNotesForm id={o.id} notesInternal={o.notesInternal ?? ""} econt={o.econtShipmentNumber ?? ""} showEcont={!pickup} />
          </Panel>
          <Panel className="p-4 sm:p-6">
            <h2 className="mb-2 text-lg font-extrabold">История</h2>
            <ul className="flex flex-col gap-1 text-[15px] tabular-nums">
              {timeline.map(([l, d]) => (
                <li key={l}>
                  {l}: {dt.format(d)}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<PanelSkeleton rows={6} />}>
      <Body {...props} />
    </Suspense>
  );
}
