import { Trash2 } from "lucide-react";
import { formatIndianCurrency, getLineValue } from "../../utils/booking.utils";
import SmartSelectInput from "@/components/form-inputs/smartSelectInput";
import { productSelectConfig, } from "@modules/orders/shared/utils/orderProductSmartSelect.config";

const fieldClassName = `
  h-7 w-full min-w-0 rounded-md border border-slate-300 bg-white px-2
  text-xs font-medium text-slate-700 transition
  placeholder:text-slate-400 hover:border-slate-300
`;

const TextInput = ({ value, type = "text", placeholder, onChange, min }) => (
    <input
        type={type}
        value={value}
        min={min}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${fieldClassName} text-xs`}
    />
);

function OrderItemRow({ index = 0, item = {}, handleFieldChange, handleProductSelect, handleDeleteRow, className = "grid grid-cols-[28px_minmax(160px,1.8fr)_minmax(96px,1fr)_58px_64px_82px_58px_96px_34px]", }) {
    const lineValue = getLineValue(item);
    return (
        <div className={`items-center gap-2 px-2.5 py-2 transition hover:bg-orange-50/30 ${className}`}>
            <span className="text-xs font-semibold text-slate-500">{index + 1}</span>
            <SmartSelectInput
                id={`product_id_${item.id || index}`}
                field={{ name: `product_${index}` }}
                value={item.product_id || ""}
                config={productSelectConfig}
                onSelect={(productId) => {
                    handleFieldChange(item.id, "product_id", productId);
                }}
                onObjectSelect={(option) => {
                    handleProductSelect?.(
                        item.id,
                        option?.original || option
                    );
                }}
            />
            <TextInput type="number" value={item.unitRate} onChange={(value) => handleFieldChange(item.id, "unitRate", value)} min="0" />
            <TextInput type="number" value={item.qty} onChange={(value) => handleFieldChange(item.id, "qty", value)} min="0" />
            <TextInput type="text" value={item.product_unit || item.unit} onChange={(value) => handleFieldChange(item.id, "unit", value)} min="0" />
            <TextInput type="number" value={item.discount} onChange={(value) => handleFieldChange(item.id, "discount", value)} min="0" placeholder="%" />
            <TextInput type="text" value={item.gst} onChange={(value) => handleFieldChange(item.id, "gst", value)} placeholder={'GST'} />
            <p className="truncate text-xs font-semibold text-slate-700">₹ {formatIndianCurrency(lineValue)}</p>
            <div className="flex justify-center">
                <button
                    type="button"
                    onClick={() => handleDeleteRow(item.id)}
                    aria-label={`Delete row ${index + 1}`}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-red-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                >
                    <Trash2 size={13} strokeWidth={2} />
                </button>
            </div>
        </div>
    );
}

export default OrderItemRow;