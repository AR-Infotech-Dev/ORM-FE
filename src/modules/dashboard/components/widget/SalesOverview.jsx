import React from "react";
import Chart from "react-apexcharts";

function SalesOverview({ weeklySales, sales, orders }) {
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
      categories: ["1-7", "8-14", "15-21", "22-28", "29+"],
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

  const series = [{ name: "Sales", data: weeklySales }];

  return (
    <section className="rounded-sm border border-slate-100 bg-white shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Sales Overview
          </h3>
        </div>
        <span className="text-xs text-slate-500">This month</span>
      </div>
      <div className="grid grid-cols-2 border-y border-slate-100 text-xs text-slate-500">
        <div className="px-3 py-2">Total Sales
          <p className="text-lg font-bold text-slate-800">{sales}</p>
        </div>
        <div className="border-l border-slate-100 px-3 py-2">Total Orders
          <p className="text-lg font-bold text-slate-800">{orders}</p>
        </div>
      </div>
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