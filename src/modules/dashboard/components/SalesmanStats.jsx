import React from "react";
import Chart from "react-apexcharts";
import { ShoppingCart, MapPin, IndianRupee, Target, ClipboardCheck } from "lucide-react";
const stats = [
    {
        title: "Today's Orders",
        value: "24",
        change: "+12%",
        subtitle: "vs yesterday",
        icon: ShoppingCart,
        iconClass: "text-blue-600 bg-blue-50",
        chartColor: "#3B82F6",
        series: [12, 18, 14, 22, 19, 24, 21],
    },
    {
        title: "Today's Visits",
        value: "18",
        change: "+8%",
        subtitle: "vs yesterday",
        icon: MapPin,
        iconClass: "text-violet-600 bg-violet-50",
        chartColor: "#7C3AED",
        series: [8, 11, 9, 14, 12, 16, 18],
    },
    {
        title: "Today's Sales",
        value: "₹1,32,000",
        change: "+15%",
        subtitle: "vs yesterday",
        icon: IndianRupee,
        iconClass: "text-emerald-600 bg-emerald-50",
        chartColor: "#12B76A",
        series: [70, 82, 76, 95, 88, 110, 132],
    },
    {
        title: "Target Achievement",
        value: "78%",
        change: "+6%",
        subtitle: "vs last month",
        icon: Target,
        iconClass: "text-orange-600 bg-orange-50",
        chartColor: "#F79009",
        series: [48, 55, 52, 61, 65, 70, 78],
    },
    {
        title: "Pending Follow-ups",
        value: "12",
        change: "-14%",
        subtitle: "vs yesterday",
        icon: ClipboardCheck,
        iconClass: "text-rose-600 bg-rose-50",
        chartColor: "#F43F5E",
        series: [15, 14, 16, 13, 14, 14, 12],
    },
];

function MiniChart({ series, color }) {
    const options = {
        chart: {
            type: "area",
            sparkline: {
                enabled: true,
            },
            toolbar: {
                show: false,
            },
        },
        stroke: {
            curve: "smooth",
            width: 2,
        },
        fill: {
            type: "gradient",
            gradient: {
                opacityFrom: 0.25,
                opacityTo: 0,
            },
        },
        colors: [color],
        tooltip: {
            enabled: false,
        },
        dataLabels: {
            enabled: false,
        },
        grid: {
            show: false,
        },
        xaxis: {
            labels: {
                show: false,
            },
            axisBorder: {
                show: false,
            },
            axisTicks: {
                show: false,
            },
        },
        yaxis: {
            show: false,
        },
    };

    return (
        <Chart
            options={options}
            series={[
                {
                    name: "Performance",
                    data: series,
                },
            ]}
            type="area"
            height={44}
            width="100%"
        />
    );
}

export default function SalesmanStats() {
    return (
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 xl:grid-cols-5">
            {stats.map((item) => {
                const Icon = item.icon;
                return (
                    <div key={item.title} className="rounded-sm border border-slate-100 bg-white p-2 shadow-xs" >
                        {/* Header */}
                        <div className="mb-1 flex items-start justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-700"> {item.title} </h3>
                                <div className="mt-1 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-emerald-600"> ↑ {item.change} </span>
                                    <span className="text-xs text-slate-400"> {item.subtitle} </span>
                                </div>
                            </div>

                            <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${item.iconClass}`} >
                                <Icon size={18} strokeWidth={1.8} />
                            </div>
                        </div>

                        {/* Value + Chart */}
                        <div className="flex items-end justify-between gap-3">
                            <h2 className="text-xl font-semibold tracking-tight text-slate-800"> {item.value} </h2>
                            <div className="w-[40%] min-w-20">
                                <MiniChart
                                    series={item.series}
                                    color={item.chartColor}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}