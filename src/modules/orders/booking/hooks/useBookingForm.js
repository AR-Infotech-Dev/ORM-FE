import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { getOrderIdentifier, normalizeOrderData } from "../utils/booking.utils";
import { getOrderBookingDetails, saveOrderBooking } from "../data/booking.service";
import { ordersModuleSchema } from "../data/module.schema";

const getValidOrderItems = (items = []) => {
    return items.filter((item) => {
        const productId = Number(item.product_id || item.id || 0);
        const qty = Number(item.qty || item.order_qty || 0);
        return productId > 0 && qty > 0;
    });
};

const getInitialOrderValues = () => ({
    ...ordersModuleSchema.form.initialValues,
    order_date: new Date().toISOString().slice(0, 10),
});

// const mapApiOrderItems = (items = []) => {
//     if (!Array.isArray(items)) return [];

//     return items.map((item, index) => ({
//         id: item.item_id || `${item.order_id || "order"}-${index}`,
//         item_id: item.order_item_id || null,
//         product_id: item.product_id || null,
//         product: item.product_name_snapshot || item.product_name || null,
//         // productCode: item.product_code_snapshot || item.product_code || null,
//         // model: item.brand_snapshot || item.brand || null,
//         // weight: Number(item.weight || 0),
//         qty: Number(item.order_qty || 0),
//         unit: item.unit || "",
//         unitRate: Number(item.unit_rate || item.standard_rate || 0),
//         // gst: Number(item.gst_rate || 0),
//         // readyStock: Number(item.ready_stock || item.readyStock || 0),
//         // pendingStock: Number(item.pending_stock || item.pendingStock || 0),
//         discount: Number(item.discount || 0),
//         amount: Number(item.amount || 0),
//         tax_amount: Number(item.tax_amount || 0),
//     }));
// };
const mapApiOrderItems = (items = []) => {
    if (!Array.isArray(items)) return [];

    return items.map((item, index) => ({
        id: item.item_id || `${item.order_id || "order"}-${index}`,
        item_id: item.item_id || null,
        product_id: item.product_id || null,
        product: item.product || item.product_name_snapshot || item.product_name || null,
        qty: Number(item.qty || 0),
        unit: item.product_unit || item.unit || "",
        unitRate: Number(item.rate || item.sale_price || 0),
        gst: Number(item.tax_rate || 0),
        discount: Number(item.discount || 0),
        amount: Number(item.amount || 0),
        tax_amount: Number(item.tax_amount || 0),
    }));
};

export const useOrderBookingForm = ({ isOpen, onClose, onAfterSave, selectedOrder }) => {
    const [loading, setLoading] = useState(false);
    const [fetchingOrder, setFetchingOrder] = useState(false);
    const [formData, setFormData] = useState(getInitialOrderValues);
    const [initialOrderItems, setInitialOrderItems] = useState([]);
    const [errors, setErrors] = useState({});
    const mode = selectedOrder ? "edit" : "create";
    const orderID = getOrderIdentifier(selectedOrder);

    useEffect(() => {
        const fetchOrderDetails = async () => {
            if (!isOpen || !orderID) { return; }
            try {
                setFetchingOrder(true);
                // const res = await getOrderBookingDetails(orderID)
                // const orderData = res?.data?.data || res?.data || {};
                // setFormData(normalizeOrderData(orderData));
                // setInitialOrderItems(mapApiOrderItems(orderData?.items));
                const res = await getOrderBookingDetails(orderID);

                const orderData = res?.data?.data || res?.data || {};
                setFormData(normalizeOrderData(orderData));

                const apiItems = orderData?.items || orderData?.order_items || [];
                setInitialOrderItems(mapApiOrderItems(apiItems));

            } catch (error) {
                toast.error("Unable to fetch order details");
                setFormData(normalizeOrderData(selectedOrder));
                setInitialOrderItems(mapApiOrderItems(selectedOrder?.items));
            } finally {
                setFetchingOrder(false);
            }
        };
        // EDIT MODE
        if (selectedOrder && isOpen) { fetchOrderDetails(); return; }
        // CREATE MODE
        setFormData(getInitialOrderValues());
        setInitialOrderItems([]);
    }, [selectedOrder, isOpen, orderID]);

    const handleClose = () => {
        setFormData(getInitialOrderValues());
        setInitialOrderItems([]);
        setErrors({});
        onClose();
    }
    const handleChange = (event) => {
        const { name, value } = event.target;
        let nextData = {
            ...formData,
            [name]: value,
        };

        setFormData(nextData);
    };
    const handleObjectSelect = (field, item) => {
        if (field?.name !== "dealer_id") return;
        // SmartSelectInput returns its selected record under `original`.
        // Keep the fallback for callers that pass the raw dealer object.
        const dealer = item?.original || item || {};
        const address = dealer.address || "";
        setFormData((current) => ({ ...current, billing_address: address, delivery_address: address }));
    };
    const handleSave = async ({ items = [], summary = {}, statusOverride } = {}) => {
        const result = ordersModuleSchema.validationSchema.safeParse(formData);

        if (result.success == false) {
            const newErrors = {};
            result.error.issues.forEach((item) => {
                newErrors[item.path[0]] = item.message;
            });
            setErrors(newErrors);
            return;
        }

        try {
            setErrors({});
            setLoading(true);
            const payload = {
                order: {
                    ...formData,
                    dealer_id: formData.dealer_id,
                    order_date: formData.order_date,
                    subtotal: summary.subtotal || 0,
                    tax_amount: summary.gstAmount || 0,
                    total_amount: summary.grandTotal || 0,
                    order_status: statusOverride || formData.order_status,
                    status: "active",
                },
                items: items.map((item) => {
                    const qty = Number(item.qty) || 0;
                    const rate = Number(item.unitRate) || 0;
                    const discount = Number(item.discount) || 0;
                    const gst = Number(item.gst) || 0;
                    const grossAmount = qty * rate;
                    const discountAmount = grossAmount * (discount / 100);
                    const taxableAmount = grossAmount - discountAmount;
                    const gstAmount = taxableAmount * (gst / 100);
                    const amount = taxableAmount + gstAmount;

                    return {
                        product_id: item.product_id,
                        item_name: item.product?.product_name || item.product_name || "",
                        qty,
                        unit: item.unit || "",
                        rate,
                        discount,
                        tax_amount: gstAmount,
                        amount,
                        gst,
                    };
                }),
                summary,
            };

            const res = await saveOrderBooking({ mode, orderID, payload });
            if (res.success) {
                toast.success(res?.message || `Order ${mode === "create" ? "created" : "updated"} successfully`);
                setFormData(ordersModuleSchema.form.initialValues);
                setInitialOrderItems([]);
                onClose();
                onAfterSave?.();
                return;
            }
            toast.error(res?.message || "Something went wrong");
        } catch (error) {
            toast.error(error.message || "Server error");
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        fetchingOrder,
        formData,
        initialOrderItems,
        errors,
        handleClose,
        handleChange,
        handleObjectSelect,
        handleSave,
    }
}


