import React, { useState } from "react";
import {
  Phone,
  MessageSquare,
  CalendarDays,
  IndianRupee,
} from "lucide-react";

const tabs = [
  {
    key: "followups",
    label: "Follow-ups",
    count: 5,
  },
  {
    key: "collections",
    label: "Collections",
    count: 3,
  },
  {
    key: "orders",
    label: "Orders",
    count: 2,
  },
];

const actions = [
  {
    type: "call",
    title: "Call Sai Trading",
    description: "Discuss new scheme",
    status: "Overdue",
    date: "12 Jul",
  },
  {
    type: "message",
    title: "Follow up - Patil Medicals",
    description: "Share product list",
    status: "Today",
    date: "15 Jul",
  },
  {
    type: "visit",
    title: "Visit confirmation",
    description: "New Life Medical",
    status: "Tomorrow",
    date: "16 Jul",
  },
  {
    type: "collection",
    title: "Collection follow-up",
    description: "Shree Medical Store",
    status: "Tomorrow",
    date: "16 Jul",
  },
  {
    type: "call",
    title: "Call Matoshree Pharma",
    description: "Check payment status",
    status: "",
    date: "17 Jul",
  },
];

const iconMap = {
  call: {
    icon: Phone,
    className: "bg-rose-50 text-rose-500",
  },
  message: {
    icon: MessageSquare,
    className: "bg-orange-50 text-orange-500",
  },
  visit: {
    icon: CalendarDays,
    className: "bg-blue-50 text-blue-500",
  },
  collection: {
    icon: IndianRupee,
    className: "bg-emerald-50 text-emerald-500",
  },
};

function PendingActions() {
  const [activeTab, setActiveTab] = useState("followups");

  return (
    <section className="rounded-sm border border-slate-100 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <h3 className="text-sm font-semibold text-slate-800"> Pending Actions </h3>
        <button className="text-xs text-blue-600"> View All </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto px-3 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`shrink-0 rounded-sm px-2 py-1 text-xs font-medium transition ${activeTab === tab.key
                ? "bg-blue-600 text-white"
                : "bg-slate-50 text-slate-500"
              }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="border-t border-slate-100">
        {actions.map((action, index) => {
          const config = iconMap[action.type];
          const Icon = config.icon;

          return (
            <div
              key={index}
              className="flex items-center gap-2 border-b border-slate-50 px-3 py-2 last:border-0"
            >
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${config.className}`} >
                <Icon size={13} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-semibold text-slate-700">
                  {action.title}
                </p>

                <p className="truncate text-[9px] text-slate-400">
                  {action.description}
                </p>
              </div>

              {action.status && (
                <span
                  className={`shrink-0 rounded px-1.5 py-1 text-[8px] font-medium ${action.status === "Overdue"
                      ? "bg-rose-50 text-rose-500"
                      : action.status === "Today"
                        ? "bg-orange-50 text-orange-500"
                        : "bg-blue-50 text-blue-500"
                    }`}
                >
                  {action.status}
                </span>
              )}

              <span className="shrink-0 text-[9px] text-slate-400">
                {action.date}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default PendingActions;