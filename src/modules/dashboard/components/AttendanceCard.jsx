import React from "react";
import { MapPin, Clock3, LogOut, Navigation, } from "lucide-react";

function AttendanceCard() {
  return (
    <section className="rounded-sm border border-emerald-100 bg-white shadow-sm ">
      
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <MapPin size={15} />
          </div>

          <h3 className="text-sm font-semibold text-slate-800">
            Attendance
          </h3>
        </div>

        <span className="rounded-sm bg-emerald-50 px-2 py-1 text-[9px] font-medium text-emerald-600">
          ● Signed In
        </span>
      </div>

      {/* Time */}
      <div className="mx-2 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2">
        
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Clock3 size={14} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">
              09:15 AM
            </p>

            <p className="text-[9px] text-slate-400">
              Sign In Time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-500">
            <Clock3 size={14} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">
              6h 20m
            </p>

            <p className="text-[9px] text-slate-400">
              Working Hours
            </p>
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="mx-2 mt-2 flex items-center justify-between rounded-lg bg-slate-50 p-2">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-blue-600" />

          <div>
            <p className="text-[10px] font-semibold text-slate-700">
              Sangamner, Maharashtra
            </p>

            <p className="text-[9px] text-slate-400">
              Current Location
            </p>
          </div>
        </div>

        <button className="rounded-sm bg-blue-50 px-2.5 py-2 text-[9px] font-medium text-blue-600">
          View on Map
        </button>
      </div>

      {/* Sign Out */}
      <button className="mx-2 my-2 flex w-[calc(100%-16px)] items-center justify-center gap-2 rounded-lg bg-rose-500 py-2 text-xs font-medium text-white transition hover:bg-rose-600">
        <LogOut size={15} />
        Sign Out
      </button>
    </section>
  );
}

export default AttendanceCard;