import { useModuleMenu } from '@shared/useModuleMenu';
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { CalendarDays, Check, PackageCheck, Save, ShoppingBag, Truck, X } from "lucide-react";
import ActionButton from "@components/ui/ActionButton";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import { approveDispatch, getDispatchDetails, getEligibleDispatchOrders, getReadyOrderForDispatch, rejectDispatch, saveDispatch } from "../data/dispatch.service";
import { ordersModuleSchema } from "../data/module.schema";

const dispatchGrid = "grid-cols-[26px_minmax(150px,1.2fr)_70px_76px_76px_86px_86px_92px]";
const toNumber = (value, fallback = 0) => { const numericValue = Number(value); return Number.isFinite(numericValue) ? numericValue : fallback; };
const formatNumber = (value) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(toNumber(value));
const dateValue = (value) => (value ? String(value).slice(0, 10) : "");
const todayValue = () => new Date().toISOString().slice(0, 10);
const createInitialHeader = () => ({ ...ordersModuleSchema.form.initialValues, dispatch_date: todayValue(), dispatch_status: "dispatched" });

const normalizeCreateItem = (item = {}) => ({
  order_item_id: item.order_item_id,
  product_id: item.product_id,
  product_name: item.product_name || "-",
  product_code: item.product_code || "-",
  unit: item.unit || "",
  weight: item.weight ?? "-",
  order_qty: toNumber(item.order_qty),
  ready_qty: toNumber(item.total_ready_qty),
  already_dispatched_qty: toNumber(item.dispatched_qty),
  available_qty: toNumber(item.available_dispatch_qty),
  dispatch_qty: 0,
  pending_after_dispatch_qty: toNumber(item.available_dispatch_qty),
});

const normalizeViewItem = (item = {}) => ({
  order_item_id: item.order_item_id,
  product_id: item.product_id,
  product_name: item.product_name || "-",
  product_code: item.product_code || "-",
  unit: item.unit || "",
  weight: item.weight ?? "-",
  order_qty: toNumber(item.order_qty),
  ready_qty: toNumber(item.ready_qty),
  already_dispatched_qty: toNumber(item.already_dispatched_qty),
  available_qty: toNumber(item.available_qty),
  dispatch_qty: toNumber(item.dispatch_qty),
  pending_after_dispatch_qty: toNumber(item.pending_after_dispatch_qty),
});

const SummaryMetric = ({ icon: Icon, label, value, tone = "slate" }) => {
  const toneClass = { orange: "bg-orange-50 text-orange-600", green: "bg-emerald-50 text-emerald-600", blue: "bg-blue-50 text-blue-600", slate: "bg-slate-50 text-slate-500" }[tone];
  return <div className="flex min-w-0 items-center gap-2 rounded-sm border border-slate-100 bg-white px-3 py-2 shadow-xs"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${toneClass}`}><Icon size={15} /></span><span className="min-w-0"><span className="block text-[11px] font-medium text-slate-400">{label}</span><span className="block truncate text-sm font-bold text-slate-800">{value}</span></span></div>;
};

const DispatchField = ({ label, children }) => (
  <label className="block min-w-0">
    <span className="block text-[8px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
    {children}
  </label>
);

const Stepper = ({ hasOrder }) => (
  <div className="mb-3 grid shrink-0 grid-cols-3 items-center gap-2 px-3 py-1.5 text-[11px] font-semibold text-slate-500">
    <div className="flex items-center gap-2"><span className={`grid h-6 w-6 place-items-center rounded-full ${hasOrder ? "bg-blue-600 text-white" : "border border-blue-600 bg-white text-blue-600"}`}>{hasOrder ? <Check size={13} /> : "1"}</span><span className={hasOrder ? "text-slate-600" : "text-blue-600"}>Choose order</span></div>
    <div className="hidden h-px bg-slate-200 sm:block" />
    <div className="flex items-center justify-end gap-2"><span className={`grid h-6 w-6 place-items-center rounded-full ${hasOrder ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>2</span><span className={hasOrder ? "text-slate-800" : "text-slate-400"}>Dispatch details</span></div>
  </div>
);

const OrderContext = ({ order, totals }) => {
  const metrics = [
    { icon: PackageCheck, label: "Dealer", value: order?.dealer_name || "-", tone: "slate" },
    { icon: ShoppingBag, label: "Order Qty", value: formatNumber(totals.orderQty), tone: "blue" },
    { icon: PackageCheck, label: "Ready", value: formatNumber(totals.readyQty), tone: "green" },
    { icon: Truck, label: "Already dispatched", value: formatNumber(totals.alreadyDispatchedQty), tone: "orange" },
    { icon: PackageCheck, label: "Available", value: formatNumber(totals.availableQty), tone: "blue" },
  ];
  return <section className="mb-1 grid shrink-0 divide-x divide-slate-100 overflow-hidden rounded-sm border border-slate-200 bg-white shadow-xs sm:grid-cols-5">
    {metrics.map((metric) => <SummaryMetric key={metric.label} {...metric} />)}
  </section>;
};

function DispatchForm({ isOpen, onClose, sourceOrder, selectedDispatch, onAfterSave, canApprove = false }) {
  const { formLabel } = useModuleMenu();
  const isCreateMode = !selectedDispatch?.dispatch_id;
  const [formData, setFormData] = useState(createInitialHeader);
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rowErrors, setRowErrors] = useState({});
  const [transportErrors, setTransportErrors] = useState({});
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(sourceOrder?.order_id || "");

  const totals = useMemo(() => items.reduce((acc, item) => {
    acc.totalItems += 1;
    acc.orderQty += toNumber(item.order_qty);
    acc.readyQty += toNumber(item.ready_qty);
    acc.alreadyDispatchedQty += toNumber(item.already_dispatched_qty);
    acc.availableQty += toNumber(item.available_qty);
    acc.dispatchQty += toNumber(item.dispatch_qty);
    return acc;
  }, { totalItems: 0, orderQty: 0, readyQty: 0, alreadyDispatchedQty: 0, availableQty: 0, dispatchQty: 0 }), [items]);

  const fetchData = async () => {
    try {
      setFetching(true);
      setRowErrors({});
      if (isCreateMode && (sourceOrder?.order_id || selectedOrderId)) {
        const res = await getReadyOrderForDispatch(sourceOrder?.order_id || selectedOrderId);
        if (!res.success) { toast.error(res.message || "Unable to fetch ready stock for dispatch"); return; }
        const data = res.data?.data || res.data || {};
        setOrder(data);
        setFormData({ ...createInitialHeader(), dispatch_no: "Auto Generated", order_id: data.order_id, customer_id: data.customer_id });
        setItems((data.items || []).filter((item) => toNumber(item.available_dispatch_qty) > 0).map(normalizeCreateItem));
      } else if (selectedDispatch?.dispatch_id) {
        const res = await getDispatchDetails(selectedDispatch.dispatch_id);
        if (!res.success) { toast.error(res.message || "Unable to fetch dispatch details"); return; }
        const data = res.data?.data || res.data || {};
        setOrder(data);
        setFormData(data);
        setItems((data.items || []).map(normalizeViewItem));
      }
    } catch (error) {
      toast.error(error.message || "Unable to fetch dispatch details");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchData();
    if (!isOpen) { setFormData(createInitialHeader()); setOrder(null); setItems([]); setRowErrors({}); setTransportErrors({}); setSelectedOrderId(sourceOrder?.order_id || ""); }
  }, [isOpen, sourceOrder?.order_id, selectedOrderId, selectedDispatch?.dispatch_id]);

  useEffect(() => {
    if (!isOpen || !isCreateMode || sourceOrder?.order_id) return;
    getEligibleDispatchOrders().then((res) => setEligibleOrders(res?.data?.data || res?.data || [])).catch(() => toast.error("Unable to load approved orders"));
  }, [isOpen, isCreateMode, sourceOrder?.order_id]);

  const updateHeader = (field, value) => {
    const normalizedValue = field === "vehicle_no" ? String(value || "").toUpperCase() : field === "driver_mobile" ? String(value || "").replace(/\D/g, "").slice(0, 10) : value;
    setTransportErrors((current) => ({ ...current, [field]: undefined }));
    setFormData((current) => ({ ...current, [field]: normalizedValue }));
  };
  const updateItem = (index, value) => {
    setRowErrors((current) => { const next = { ...current }; delete next[index]; return next; });
    setItems((current) => current.map((item, itemIndex) => {
      if (itemIndex !== index) return item;
      const dispatchQty = toNumber(value);
      return { ...item, dispatch_qty: dispatchQty, pending_after_dispatch_qty: Math.max(toNumber(item.available_qty) - dispatchQty, 0) };
    }));
  };

  const validate = () => {
    const errors = {};
    items.forEach((item, index) => {
      if (toNumber(item.dispatch_qty) < 0) errors[index] = "Dispatch qty negative असू शकत नाही.";
      else if (toNumber(item.dispatch_qty) > toNumber(item.available_qty)) errors[index] = "Dispatch qty available qty पेक्षा जास्त आहे.";
    });
    return errors;
  };

  const handleSave = async () => {
    const errors = validate();
    setRowErrors(errors);
    const transportValidation = ordersModuleSchema.validationSchema.safeParse(formData);
    const nextTransportErrors = transportValidation.success ? {} : Object.fromEntries(transportValidation.error.issues.map((issue) => [issue.path[0], issue.message]));
    setTransportErrors(nextTransportErrors);
    const firstError = Object.values(errors)[0];
    if (firstError) { toast.error(firstError); return; }
    if (!transportValidation.success) { toast.error(Object.values(nextTransportErrors)[0]); return; }
    if (totals.dispatchQty <= 0) { toast.error("At least one dispatch qty should be greater than 0"); return; }

    try {
      setSaving(true);
      const payload = { ...formData, order_id: order?.order_id || sourceOrder?.order_id, items };
      const res = await saveDispatch({ payload });
      if (!res.success) { toast.error(res.message || "Unable to save dispatch"); return; }
      toast.success(res.message || "Dispatch saved successfully");
      onAfterSave?.();
      onClose?.();
    } catch (error) {
      toast.error(error.message || "Unable to save dispatch");
    } finally {
      setSaving(false);
    }
  };

  const handleApproval = async (action) => {
    const isReject = action === "reject";
    const remarks = window.prompt(isReject ? "Enter rejection reason" : "Approval remark (optional)", "");
    if (remarks === null || (isReject && !remarks.trim())) {
      if (isReject && remarks !== null) toast.error("Rejection reason is required");
      return;
    }
    try {
      setSaving(true);
      const request = isReject ? rejectDispatch(selectedDispatch.dispatch_id, remarks.trim()) : approveDispatch(selectedDispatch.dispatch_id, remarks.trim());
      const response = await request;
      if (!response.success) { toast.error(response.message || `Unable to ${action} dispatch`); return; }
      toast.success(response.message || `Dispatch ${action}d successfully`);
      onAfterSave?.();
      onClose?.();
    } catch (error) {
      toast.error(error.message || `Unable to ${action} dispatch`);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={onClose}
      title={isCreateMode ? "Create " + (formLabel || "Dispatch") : (formLabel || "Dispatch") + " Details"}
      subtitle={order?.order_no ? `${order.order_no} • ${order.dealer_name || "Dealer"}` : "Choose an approved order to dispatch"}
      panelClassName="!w-[780px] max-w-full"
      closeButton={<button className="flyout-close" onClick={onClose} aria-label="Close panel"><X size={18} /></button>}
      footer={<div className="flex w-full items-center justify-between gap-2 border-t border-slate-100 px-5 py-2.5"><span className="rounded-md bg-blue-50 px-3 py-2 text-[11px] text-blue-600">{isCreateMode ? "Dispatch will be sent for account approval." : formData.dispatch_status === "pending_account_approval" ? "Waiting for account approval." : `Dispatch ${formData.dispatch_status || "saved"}.`}</span><div className="flex items-center gap-2"><ActionButton type="button" variant="flyoutSecondary" disabled={saving} onClick={onClose}>{isCreateMode ? "Cancel" : "Close"}</ActionButton>{!isCreateMode && canApprove && formData.dispatch_status === "pending_account_approval" ? <><ActionButton type="button" variant="flyoutSecondary" disabled={saving} onClick={() => handleApproval("reject")}>Reject</ActionButton><ActionButton type="button" variant="flyoutPrimary" disabled={saving} onClick={() => handleApproval("approve")}>{saving ? <Spinner size="sm" /> : "Approve Dispatch"}</ActionButton></> : null}{isCreateMode && order ? <ActionButton type="button" variant="flyoutPrimary" disabled={saving || fetching} onClick={handleSave}>{saving ? <Spinner size="sm" /> : <><Save size={14} /> Submit for Approval</>}</ActionButton> : null}</div></div>}
    >
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-slate-50/80 px-1.5 py-1.5">
        {fetching
          ? <div className="grid h-full place-items-center"><Spinner /></div>
          : <>
            {/* <Stepper hasOrder={Boolean(order)} /> */}
            {isCreateMode && !order
              ? <section className="mx-auto w-full max-w-3xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <h3 className="text-lg font-bold text-slate-800">Select an approved order</h3>
                  <p className="mt-1 text-sm text-slate-500">Only approved orders with pending dispatch quantity are shown here.</p>
                </div>
                <div className="p-6">
                  <DispatchField label="Approved order">
                    <select value={selectedOrderId} onChange={(event) => setSelectedOrderId(event.target.value)} className="px-3 py-2 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                      <option value="">Select order number and dealer</option>
                      {eligibleOrders.map((item) => <option key={item.order_id} value={item.order_id}>{item.order_no} — {item.dealer_name || "Dealer"}</option>)}
                    </select>
                  </DispatchField>
                  <p className="mt-3 text-xs text-slate-400">Products, available quantity and dealer details load automatically after selection.</p>
                </div>
              </section>
              : <>
                <OrderContext order={order} totals={totals} />
                <section className="mb-3 shrink-0 rounded-sm border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="mb-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">Transport details</h3>
                      <p className="text-xs text-slate-400">Vehicle and driver information for this dispatch.</p>
                    </div>
                  </div>
                  <DynamicModuleForm
                    sections={ordersModuleSchema.form.sections}
                    values={formData}
                    onChange={(event) => updateHeader(event.target.name, event.target.value)}
                    errors={transportErrors}
                    mode={isCreateMode ? "create" : "view"}
                  />
                </section>
                <section className="grid min-h-0 min-w-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)]">
                  <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
                    <div className="mb-2 flex shrink-0 items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">Dispatch items</h3>
                        <p className="text-xs text-slate-400">Enter only the quantity being sent in this dispatch.</p>
                      </div>
                      <span className="rounded-md bg-orange-50 px-2.5 py-1.5 text-[11px] font-bold text-orange-600">{items.length} Lines</span>
                    </div>
                    <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden rounded-lg border border-slate-100 [scrollbar-width:thin]">
                      <div className={`sticky top-0 z-10 grid ${dispatchGrid} items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-2 py-2 text-[9px] font-bold uppercase leading-tight tracking-wide text-slate-500`}><span>#</span><span>Product / Model</span><span className="text-center">Order</span><span className="text-center">Ready</span><span className="text-center">Dispatched</span><span className="text-center">Available</span><span className="text-center">Dispatch Qty</span><span className="text-center">Pending after</span></div>
                      <div className="divide-y divide-slate-100">
                        {items.map((item, index) => <div key={item.order_item_id ?? index} className={`grid ${dispatchGrid} items-center gap-1.5 px-2 py-1.5 text-[11px] text-slate-700 transition hover:bg-slate-50/70`}>
                          <span className="font-semibold text-slate-500">{index + 1}</span>
                          <div className="min-w-0"><div className="truncate font-semibold text-slate-800">{item.product_name}</div><div className="truncate text-[9px] text-slate-400">{item.product_code}{item.unit ? ` • ${item.unit}` : ""}</div>{rowErrors[index] ? <div className="mt-0.5 truncate text-[9px] font-semibold text-red-500">{rowErrors[index]}</div> : null}</div>
                          <span className="rounded-md bg-blue-50 px-1 py-1.5 text-center font-semibold text-blue-600">{formatNumber(item.order_qty)}</span>
                          <span className="rounded-md bg-emerald-50 px-1 py-1.5 text-center font-semibold text-emerald-600">{formatNumber(item.ready_qty)}</span>
                          <span className="rounded-md bg-slate-50 px-1 py-1.5 text-center font-semibold text-slate-500">{formatNumber(item.already_dispatched_qty)}</span>
                          <span className="rounded-md bg-orange-50 px-1 py-1.5 text-center font-bold text-orange-600">{formatNumber(item.available_qty)}</span>
                          {isCreateMode ? <input type="number" min="0" value={item.dispatch_qty ?? ""} onChange={(event) => updateItem(index, event.target.value)} className={`h-7 min-w-0 w-full rounded-md border border-orange-200 bg-orange-50/30 px-1 text-center text-[11px] outline-none focus:border-orange-400 focus:bg-white ${rowErrors[index] ? "!border-red-400 !bg-red-50" : ""}`} /> : <span className="rounded-md bg-orange-50 px-1 py-1.5 text-center font-bold text-orange-600">{formatNumber(item.dispatch_qty)}</span>}
                          <span className="rounded-md bg-red-50 px-1 py-1.5 text-center font-bold text-red-500">{formatNumber(item.pending_after_dispatch_qty)}</span>
                        </div>)}
                      </div>
                    </div>
                  </section>
                  {/* <aside className="min-w-0 rounded-lg border border-slate-200 bg-white p-4 shadow-xs"><h3 className="text-base font-bold text-slate-800">Dispatch summary</h3><div className="mt-3 grid grid-cols-2 gap-2 rounded-md bg-blue-50 p-3"><div><span className="block text-[10px] font-bold uppercase text-slate-400">Items</span><span className="text-xl font-bold text-slate-800">{totals.totalItems}</span></div><div className="border-l border-blue-100 pl-3"><span className="block text-[10px] font-bold uppercase text-slate-400">Dispatch Qty</span><span className="text-xl font-bold text-slate-800">{formatNumber(totals.dispatchQty)}</span></div></div><dl className="mt-4 divide-y divide-slate-100 text-xs"><div className="flex justify-between gap-3 py-2"><dt className="text-slate-500">Dealer</dt><dd className="text-right font-semibold text-slate-800">{order?.dealer_name || "-"}</dd></div><div className="flex justify-between gap-3 py-2"><dt className="text-slate-500">Order No</dt><dd className="text-right font-semibold text-slate-800">{order?.order_no || "-"}</dd></div><div className="flex justify-between gap-3 py-2"><dt className="text-slate-500">Available qty</dt><dd className="font-semibold text-emerald-600">{formatNumber(totals.availableQty)}</dd></div><div className="flex justify-between gap-3 py-2"><dt className="text-slate-500">Pending after</dt><dd className="font-semibold text-slate-800">{formatNumber(totals.availableQty - totals.dispatchQty)}</dd></div></dl></aside> */}
                </section>
              </>}</>}
      </div>
    </FlyoutPanel>
  );
}

export default DispatchForm;
