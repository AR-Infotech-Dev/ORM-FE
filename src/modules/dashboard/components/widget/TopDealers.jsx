import React from "react";

const dealers = [
  {
    rank: 1,
    name: "Shree Medical Store",
    amount: "₹ 1,25,000",
  },
  {
    rank: 2,
    name: "Patil Medicals",
    amount: "₹ 85,000",
  },
  {
    rank: 3,
    name: "Sai Trading",
    amount: "₹ 62,000",
  },
  {
    rank: 4,
    name: "New Life Medical",
    amount: "₹ 48,000",
  },
  {
    rank: 5,
    name: "Matoshree Pharma",
    amount: "₹ 35,000",
  },
];

function TopDealers() {
  return (
    <section className="rounded-sm border border-slate-100 bg-white shadow-sm ">
      
      <div className="flex items-center justify-between px-3 py-2.5">
        <h3 className="text-sm font-semibold text-slate-800">
          Top Dealers
          <span className="ml-1 text-[10px] font-normal text-slate-400">
            (This Month)
          </span>
        </h3>

        <button className="text-[10px] font-medium text-blue-600">
          View All
        </button>
      </div>

      <div className="px-3 pb-2">
        {dealers.map((dealer) => (
          <div
            key={dealer.rank}
            className="flex items-center gap-2 border-t border-slate-100 py-2"
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${
                dealer.rank === 3
                  ? "bg-rose-50 text-rose-500"
                  : "bg-slate-50 text-slate-600"
              }`}
            >
              {dealer.rank}
            </span>

            <p className="min-w-0 flex-1 truncate text-[10px] font-medium text-slate-700">
              {dealer.name}
            </p>

            <p className="shrink-0 text-[10px] font-semibold text-slate-700">
              {dealer.amount}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TopDealers;