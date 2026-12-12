import React from "react";
import { ArrowUpRight, TrendingUp } from "lucide-react";

function MoreVisitsBanner() {
  return (
    <section className="relative overflow-hidden rounded-sm border border-blue-100 bg-gradient-to-br from-blue-50 to-emerald-50 p-4 ">
      <div className="relative z-10 max-w-[65%]">
        <p className="text-sm font-bold leading-tight text-slate-800"> More Visits <br /> Bigger Success! </p>
        <p className="mt-2 text-[9px] leading-relaxed text-slate-500">
          Keep connecting with your dealers to achieve your targets.
        </p>
        <button className="mt-3 flex items-center gap-1 text-[9px] font-semibold text-blue-600">
          Plan Visit
          <ArrowUpRight size={11} />
        </button>
      </div>

      {/* Simple illustration */}
      <div className="absolute bottom-0 right-2 flex items-end gap-1 opacity-70">
        <div className="h-8 w-4 rounded-t bg-emerald-300" />
        <div className="h-12 w-5 rounded-t bg-emerald-400" />
        <div className="h-20 w-6 rounded-t bg-emerald-500" />

        <TrendingUp
          size={42}
          className="absolute -right-1 -top-6 text-rose-500"
        />
      </div>
    </section>
  );
}

export default MoreVisitsBanner;