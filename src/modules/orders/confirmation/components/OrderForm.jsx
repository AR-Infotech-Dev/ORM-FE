import { useState } from "react";
import { toast } from "react-toastify";
import { X } from "lucide-react";
import { useConfirmationOrderForm } from "../hooks/useConfirmationOrderForm";
import { confirmOrder, holdOrder, rejectOrder, sendBackOrder } from "../data/confirmation.service";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";
import OrderReviewHeader from "./OrderReviewHeader";
import { Alert } from "@/utils/swalAlerts";

function OrderForm({ isOpen, onClose, selectedOrder, onAfterSave }) {
  const [remarks, setRemarks] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const { fetchingOrder, formData, initialOrderItems, handleClose } = useConfirmationOrderForm({ isOpen, onClose, selectedOrder });

  const closePanel = () => { setRemarks(""); handleClose(); };

  const runAction = async (action) => {
    const orderId = formData?.order_id || selectedOrder?.order_id;
    if (!orderId) {
      toast.error("Order id not found");
      return;
    }
    if (["hold", "reject", "send-back"].includes(action) && !remarks.trim()) {
      toast.error("Reason is required for Hold, Reject or Send Back");
      return;
    }
    if (action === "confirm") {
      const allowed = await Alert({
        title: 'Confirm Order',
        subtitle: `Confirm order ${formData?.order_no || ""}?`,
        icon: 'warning',
        confirmButtonText: `Confirm`,
      });
      if (!allowed) return;
    }
    if (action === "send-back") {
      const allowed = await Alert({
        title: 'Send Back',
        subtitle: `Send back order ${formData?.order_no || ""}?`,
        icon: 'warning',
      });
      if (!allowed) return;
    }
    try {
      setActionLoading(true);
      const actionMap = {
        confirm: confirmOrder,
        hold: holdOrder,
        reject: rejectOrder,
        "send-back": sendBackOrder,
      };
      const res = await actionMap[action]({ orderId, remarks });
      if (!res?.success) {
        toast.error(res?.message || "Action failed");
        return;
      }

      toast.success(res?.message || "Order updated successfully");
      setRemarks("");
      onAfterSave?.();
      handleClose();
    } catch (error) {
      toast.error(error.message || "Action failed");
    } finally {
      setActionLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={closePanel}
      title="Order Approval"
      subtitle="Please review the order details and approve or reject it."
      panelClassName="!w-[860px] max-w-full"
      closeButton={
        <button className="flyout-close" onClick={closePanel} aria-label="Close panel">
          <X size={18} />
        </button>
      }
    >
      <div className="h-full min-h-0 overflow-hidden bg-white">
        <div className="h-full min-h-0 overflow-y-auto px-0 py-2 [scrollbar-width:thin]">
          {fetchingOrder ? (
            <div className="flex h-40 items-center justify-center"><Spinner /></div>
          ) : (
            <OrderReviewHeader
              order={formData}
              items={initialOrderItems}
              remarks={remarks}
              actionLoading={actionLoading}
              onRemarksChange={setRemarks}
              onAction={runAction}
            />
          )}
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default OrderForm;
