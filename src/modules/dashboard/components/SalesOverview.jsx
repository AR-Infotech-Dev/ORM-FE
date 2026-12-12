import React from "react";
import Chart from "react-apexcharts";

function SalesOverview() {
  const options = {
    chart: {
      type: "bar",
      toolbar: {
        show: false,
      },
      fontFamily: "inherit",
    },

    plotOptions: {
      bar: {
        borderRadius: 3,
        columnWidth: "38%",
      },
    },

    colors: ["#2563EB", "#CBD5E1"],

    dataLabels: {
      enabled: false,
    },

    xaxis: {
      categories: ["W1", "W2", "W3", "W4"],
      labels: {
        style: {
          fontSize: "9px",
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },

    yaxis: {
      labels: {
        style: {
          fontSize: "9px",
        },
        formatter: (value) => `${value / 1000}K`,
      },
    },

    grid: {
      borderColor: "#EEF2F6",
      strokeDashArray: 3,
    },

    legend: {
      show: false,
    },

    tooltip: {
      theme: "light",
    },
  };

  const series = [
    {
      name: "Sales",
      data: [850, 1250, 1150, 1300],
    },
    {
      name: "Target",
      data: [1100, 1450, 1400, 1550],
    },
  ];

  return (
    <section className="rounded-sm border border-slate-100 bg-white shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Sales Overview
          </h3>
        </div>

        <button className="rounded-sm border border-slate-200 px-2 py-1 text-xs text-slate-500">
          This Month
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 border-y border-slate-100">
        <div className="px-3 py-2">
          <p className="text-[9px] text-slate-400">
            Total Sales
          </p>

          <p className="text-lg font-bold text-slate-800">
            ₹ 3,25,000
          </p>

          <p className="text-[9px] text-emerald-600">
            ↑ 12% from last month
          </p>
        </div>

        <div className="border-l border-slate-100 px-3 py-2">
          <p className="text-[9px] text-slate-400">
            Total Orders
          </p>

          <p className="text-lg font-bold text-slate-800">
            48
          </p>

          <p className="text-[9px] text-emerald-600">
            ↑ 8% from last month
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 px-3 pt-2">
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-blue-600" />
          <span className="text-[9px] text-slate-500">
            Sales
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-slate-300" />
          <span className="text-[9px] text-slate-500">
            Target
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="px-1 pb-2">
        <Chart
          options={options}
          series={series}
          type="bar"
          height={150}
        />
      </div>
    </section>
  );
}

export default SalesOverview;