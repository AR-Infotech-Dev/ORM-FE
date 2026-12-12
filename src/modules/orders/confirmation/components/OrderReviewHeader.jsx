import React from "react";
import { Building2, Check, CircleDollarSign, Clock3, FileText, MapPin, Package, ReceiptText, ShieldCheck, X } from "lucide-react";
import { formatCurrency, formatNumber, buildOrderSummary } from "../utils/orders.utils";
import { formatDate } from "./ConfirmationUI";

const Field = ({ label, value }) => <div className="grid grid-cols-[78px_minmax(0,1fr)] gap-1.5 py-0.5 text-[9px]"><span className="text-slate-400">{label}</span><span className="truncate font-medium text-slate-700" title={value || "-"}>{value || "-"}</span></div>;
const Card = ({ icon: Icon, title, children, className = "" }) => <section className={`overflow-hidden rounded border border-slate-100 bg-white ${className}`}><div className="flex items-center gap-1.5 border-b border-slate-100 px-2 py-1.5"><span className="flex h-4 w-4 items-center justify-center rounded bg-orange-50 text-orange-500"><Icon size={10} /></span><h3 className="text-[10px] font-bold text-slate-800">{title}</h3></div><div className="px-2 py-1.5">{children}</div></section>;

function OrderReviewHeader({ order = {}, items = [], remarks = "", actionLoading = false, onRemarksChange, onAction }) {
  const computed = buildOrderSummary(items, order);
  const subtotal = Number(order?.subtotal ?? computed.subtotal ?? 0);
  const taxAmount = Number(order?.tax_amount ?? computed.gstAmount ?? 0);
  const total = Number(order?.total_amount ?? computed.grandTotal ?? 0);
  const status = String(order?.order_status || "pending approval").replace(/_/g, " ");
  const dealerAddress = order?.billing_address || order?.dealer_address || order?.address;

  return <div className="mx-auto w-full px-1 h-full">
    <div className="grid grid-cols-[minmax(0,1fr)_220px] gap-1 h-full">
      <main className="min-w-0 space-y-1 px-3 border-r border-r-slate-100">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-slate-100 bg-white px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-orange-50 text-orange-500">
              <ReceiptText size={14} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-[12px] font-bold text-slate-800">
                  Order #{order?.order_no || "-"}
                </h2>
                <span className="rounded bg-orange-50 px-1 py-0.5 text-[8px] font-bold text-orange-500 capitalize">{status}</span>
              </div>
              <p className="text-[9px] text-slate-400">Created on {formatDate(order?.created_date || order?.order_date)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[8px] font-semibold uppercase tracking-wide text-slate-400">Total Amount</p>
            <p className="text-[14px] font-bold text-slate-800">{formatCurrency(total)}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1">
          <Card icon={Building2} title="Customer Details">
            <Field label="Customer Type" value="Dealer" />
            <Field label="Customer Name" value={order?.dealer_name || order?.dealer_id} />
            <Field label="GST No." value={order?.dealer_gstin || order?.gstin} />
            <Field label="Contact Person" value={order?.dealer_contact_person} />
            <Field label="Phone" value={order?.dealer_mobile} />
            <Field label="Email" value={order?.dealer_email} />
            <Field label="Address" value={dealerAddress} />
          </Card>
          <Card icon={FileText} title="Order Information">
            <Field label="Order Type" value={order?.order_type || "Sales Order"} />
            <Field label="Salesman" value={order?.sales_person_name || order?.sales_person || order?.created_by_name} />
            <Field label="Payment Terms" value={order?.payment_term} />
            <Field label="Delivery Date" value={formatDate(order?.expected_delivery_date)} />
            <Field label="Shipping Address" value={order?.delivery_address || dealerAddress} />
            <Field label="Priority" value={order?.priority} />
            <Field label="Remarks" value={order?.remarks} />
          </Card>
        </div>
        <Card icon={Package} title={`Products (${items.length} Items)`}>
          <div className="w-full overflow-hidden">
            <div className="grid w-full grid-cols-[26px_minmax(0,1fr)_42px_54px_34px_66px] border-y border-slate-100 bg-slate-50 text-[8px] font-bold uppercase tracking-wide text-slate-400">
              <div className="px-1 py-1.5">#</div><div className="px-1 py-1.5">Product</div><div className="px-1 py-1.5 text-right">Qty</div><div className="px-1 py-1.5 text-right">Rate</div><div className="px-1 py-1.5 text-right">GST</div><div className="px-1 py-1.5 text-right">Total</div>
            </div>
            <div className="divide-y divide-slate-100">
              {items.map((item, index) => <div key={item.item_id || index} className="grid w-full grid-cols-[26px_minmax(0,1fr)_42px_54px_34px_66px] items-center text-[9px] text-slate-600"><div className="px-1 py-1.5">{index + 1}</div><div className="truncate px-1 py-1.5 font-semibold text-slate-700" title={item.product_name_snapshot || item.product || item.product_name}>{item.product_name_snapshot || item.product || item.product_name || "-"}</div><div className="px-1 py-1.5 text-right">{formatNumber(item.qty)}</div><div className="px-1 py-1.5 text-right">{formatNumber(item.unitRate)}</div><div className="px-1 py-1.5 text-right">{Number(item.gst || 0)}%</div><div className="px-1 py-1.5 text-right font-semibold text-slate-700">{formatNumber(item.amount)}</div></div>)}
              {!items.length && <div className="px-2 py-4 text-center text-[9px] text-slate-400">No product items found.</div>}
            </div>
          </div>
          <div className="ml-auto mt-1.5 w-full max-w-[190px] space-y-0.5 border-t border-slate-100 pt-1.5 text-[9px]">
            <div className="flex justify-between text-slate-500">
              <span>Sub Total</span><span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>GST</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
            <div className="flex justify-between rounded bg-orange-50 px-1.5 py-1 font-bold text-orange-600"><span>Total</span><span>{formatCurrency(total)}</span>
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-1">
          <Card icon={ShieldCheck} title="Terms & Conditions">
            <ul className="list-disc space-y-0.5 pl-3 text-[9px] leading-3.5 text-slate-500">
              <li>Goods once sold will not be taken back.</li>
              <li>Payment is due as per agreed terms.</li>
              <li>Taxes are applicable as per order.</li>
            </ul>
          </Card>
          <Card icon={MapPin} title="Delivery Details">
            <Field label="Billing" value={order?.billing_address || dealerAddress} />
            <Field label="Delivery" value={order?.delivery_address || dealerAddress} />
            <Field label="Expected" value={formatDate(order?.expected_delivery_date)} />
          </Card>
        </div>
      </main>
      <aside className="space-y-1">
        <Card icon={ShieldCheck} title="Order Approval">
          <p className="mb-2 text-[9px] leading-3 text-slate-400">Approve or reject this order.</p>
          <button type="button" disabled={actionLoading} onClick={() => onAction?.("confirm")} className="flex h-7 w-full items-center justify-center gap-1 rounded-sm bg-emerald-600 text-[9px]! font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
            <Check size={11} /> Approve Order
          </button>
          <button type="button" disabled={actionLoading} onClick={() => onAction?.("reject")} className="mt-1.5 flex h-7 w-full items-center justify-center gap-1 rounded-sm border border-red-300 bg-white text-[9px]! font-bold text-red-500 hover:bg-red-50 disabled:opacity-60">
            <X size={11} /> Reject Order
          </button>
          <label className="mt-2 block text-[9px] font-semibold text-slate-600">Add Notes</label>
          <textarea value={remarks} onChange={(event) => onRemarksChange?.(event.target.value)} rows={3} className="mt-1 w-full resize-none rounded-sm border border-slate-200 px-1.5 py-1 text-[9px]! text-slate-700 outline-none focus:border-orange-300" placeholder="Add notes..." />
        </Card>
        <Card icon={CircleDollarSign} title="Quick Info"><Field label="Amount" value={formatCurrency(total)} />
          <Field label="Customer" value={order?.dealer_name || order?.dealer_id} />
          <Field label="Order Date" value={formatDate(order?.order_date)} />
          <Field label="Delivery" value={formatDate(order?.expected_delivery_date)} />
          <Field label="Status" value={status} /></Card><Card icon={Clock3} title="Recent Activity">
          <div className="border-l border-slate-200 pl-2 text-[9px]">
            <p className="font-semibold text-slate-600">Order created</p>
            <p className="text-slate-400">{formatDate(order?.created_date || order?.order_date)}</p>
            <p className="mt-2 font-semibold text-orange-500">Pending approval</p>
            <p className="text-slate-400">Awaiting action</p>
          </div>
        </Card>
      </aside>
    </div>
  </div>;
}

export default OrderReviewHeader;
