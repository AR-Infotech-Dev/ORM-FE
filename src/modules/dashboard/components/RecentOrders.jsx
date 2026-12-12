import React from "react";

const orders = [
  {
    orderNo: "SO-2026-0012",
    dealer: "Shree Medical Store",
    value: "₹ 18,500",
    status: "Approved",
    date: "15 Jul 2026",
  },
  {
    orderNo: "SO-2026-0011",
    dealer: "Patil Medicals",
    value: "₹ 24,000",
    status: "Pending",
    date: "14 Jul 2026",
  },
  {
    orderNo: "SO-2026-0010",
    dealer: "Sai Trading",
    value: "₹ 12,000",
    status: "Approved",
    date: "14 Jul 2026",
  },
  {
    orderNo: "SO-2026-0009",
    dealer: "Matoshree Pharma",
    value: "₹ 32,000",
    status: "In Process",
    date: "13 Jul 2026",
  },
  {
    orderNo: "SO-2026-0008",
    dealer: "New Life Medical",
    value: "₹ 9,500",
    status: "Delivered",
    date: "12 Jul 2026",
  },
];

const statusClasses = {
  Approved: "bg-emerald-50 text-emerald-600",
  Pending: "bg-amber-50 text-amber-600",
  "In Process": "bg-blue-50 text-blue-600",
  Delivered: "bg-violet-50 text-violet-600",
};

function RecentOrders() {
  return (
    <section className="rounded-sm border border-slate-100 bg-white shadow-sm">
      
      <div className="flex items-center justify-between px-3 py-2.5">
        <h3 className="text-sm font-semibold text-slate-800">
          Recent Orders
        </h3>

        <button className="text-xs font-medium text-blue-600">
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-full! table-fixed text-left">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/50 w-full!">
              <th className="px-3 py-2 text-[8px]! font-medium text-slate-400">
                Order No.
              </th>

              <th className="px-2 py-2 text-[8px]! font-medium text-slate-400">
                Dealer Name
              </th>

              <th className="px-2 py-2 text-[8px]! font-medium text-slate-400">
                Value
              </th>

              <th className="px-2 py-2 text-[8px]! font-medium text-slate-400">
                Status
              </th>

              <th className="px-3 py-2 text-[8px]! font-medium text-slate-400">
                Date
              </th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.orderNo} className="border-b border-slate-50 last:border-0 w-full!" >
                <td className="px-3 py-2 text-[8px]! font-medium text-blue-600">
                  {order.orderNo}
                </td>

                <td className="px-2 py-2 text-[8px]! text-slate-600">
                  {order.dealer}
                </td>

                <td className="px-2 py-2 text-[8px]! text-slate-600">
                  {order.value}
                </td>

                <td className="px-2 py-2">
                  <span
                    className={`rounded px-1.5 py-1 text-[8px]! font-medium ${
                      statusClasses[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                </td>

                <td className="px-3 py-2 text-[8px]! text-slate-400">
                  {order.date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default RecentOrders;