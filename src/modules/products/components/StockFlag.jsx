export const StockFlag = ({isOutOfStock }) => {
  return (
    <span
      className={`absolute bottom-2 left-2 text-[8px] font-medium px-2 py-0.5 rounded-full ${isOutOfStock
          ? 'bg-red-100 text-red-600'
          : 'bg-emerald-100 text-emerald-700'}`}
    >
      {isOutOfStock ? 'Out of stock' : 'In stock'}
    </span>
  );
};
