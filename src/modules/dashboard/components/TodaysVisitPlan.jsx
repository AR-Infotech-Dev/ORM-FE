import React from "react";
import {
  Building2,
  MoreVertical,
  Check,
  Clock3,
} from "lucide-react";

const visits = [
  {
    id: 1,
    time: "09:30 AM",
    dealer: "Shree Medical Store",
    location: "Sangamner",
    status: "Visited",
  },
  {
    id: 2,
    time: "11:00 AM",
    dealer: "Patil Medicals",
    location: "Ghulewadi",
    status: "In Progress",
  },
  {
    id: 3,
    time: "01:00 PM",
    dealer: "Sai Trading",
    location: "Sangamner",
    status: "Upcoming",
  },
  {
    id: 4,
    time: "03:00 PM",
    dealer: "Matoshree Pharma",
    location: "Kopargaon",
    status: "Upcoming",
  },
  {
    id: 5,
    time: "04:30 PM",
    dealer: "New Life Medical",
    location: "Rahata",
    status: "Upcoming",
  },
  {
    id: 5,
    time: "04:30 PM",
    dealer: "New Life Medical",
    location: "Rahata",
    status: "Upcoming",
  },
  {
    id: 5,
    time: "04:30 PM",
    dealer: "New Life Medical",
    location: "Rahata",
    status: "Upcoming",
  },
];

const statusClasses = {
  Visited: "bg-emerald-50 text-emerald-600",
  "In Progress": "bg-blue-50 text-blue-600",
  Upcoming: "bg-slate-50 text-slate-500",
};

function TodaysVisitPlan() {
  return (
    <section className="rounded-sm border border-slate-100 bg-white shadow-sm">
      
      <div className="flex items-center justify-between px-3 py-2.5">
        <h3 className="text-sm font-semibold text-slate-800">
          Today's Visit Plan
        </h3>

        <button className="text-[10px]! font-medium text-blue-600">
          View All
        </button>
      </div>

      <div className="px-3 pb-2">
        {visits.map((visit, index) => (
          <div key={visit.id} className="relative flex items-center gap-2 border-t border-slate-100 py-2" >
            {/* Timeline */}
            <div className="relative flex w-15 shrink-0 justify-center pl-3">
              <span
                className={`absolute left-1 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  visit.status === "Visited"
                    ? "bg-emerald-500"
                    : visit.status === "In Progress"
                    ? "bg-blue-500"
                    : "bg-slate-300"
                }`}
              />

              {index !== visits.length - 1 && (
                <span className="absolute left-1 top-[18px] h-[34px] w-px -translate-x-1/2 bg-slate-200" />
              )}

              <span className="text-[9px] text-slate-500">
                {visit.time}
              </span>
            </div>

            {/* Dealer */}
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Building2 size={15} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold text-slate-700">
                  {visit.dealer}
                </p>

                <p className="text-[9px] text-slate-400">
                  {visit.location}
                </p>
              </div>
            </div>

            {/* Status */}
            <span
              className={`shrink-0 rounded-sm px-2 py-1 text-[9px] font-medium ${
                statusClasses[visit.status]
              }`}
            >
              {visit.status}
            </span>

            <button className="text-slate-400">
              <MoreVertical size={14} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TodaysVisitPlan;