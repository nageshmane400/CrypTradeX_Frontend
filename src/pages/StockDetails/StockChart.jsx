import { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { Button } from "@/components/ui/button";
import { useDispatch, useSelector } from "react-redux";
import { fetchMarketChart, fetchOhlcChart } from "@/Redux/Coin/Action";
import { CandlestickChart, TrendingUp } from "lucide-react";

const timeSeries = [
  { label: "1 Day", value: 1 },
  { label: "1 Week", value: 7 },
  { label: "1 Month", value: 30 },
  { label: "3 Month", value: 90 },
  { label: "6 Month", value: 180 },
  { label: "1 Year", value: 365 },
];

const baseGridAndAxis = {
  dataLabels: {
    enabled: false,
  },
  xaxis: {
    type: "datetime",
    tickAmount: 6,
  },
  tooltip: {
    theme: "dark",
  },
  grid: {
    borderColor: "#47535E",
    strokeDashArray: 4,
    show: true,
  },
};

const areaOptions = {
  ...baseGridAndAxis,
  chart: {
    id: "area-datetime",
    type: "area",
    height: 450,
    zoom: {
      autoScaleYaxis: true,
    },
    toolbar: {
      show: true,
    },
  },
  colors: ["#758AA2"],
  markers: {
    colors: ["#fff"],
    strokeColors: "#fff",
    strokeWidth: 1,
    size: 0,
    style: "hollow",
  },
  fill: {
    type: "gradient",
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.7,
      opacityTo: 0.9,
      stops: [0, 100],
    },
  },
};

const candlestickOptions = {
  ...baseGridAndAxis,
  chart: {
    id: "candlestick-datetime",
    type: "candlestick",
    height: 450,
    zoom: {
      autoScaleYaxis: true,
    },
    toolbar: {
      show: true,
    },
  },
  yaxis: {
    tooltip: {
      enabled: true,
    },
  },
  plotOptions: {
    candlestick: {
      colors: {
        upward: "#22c55e",
        downward: "#ef4444",
      },
      wick: {
        useFillColor: true,
      },
    },
  },
};

const StockChart = ({ coinId }) => {
  const [activeType, setActiveType] = useState(timeSeries[0]);
  const [chartType, setChartType] = useState("area");
  const { coin, auth } = useSelector((store) => store);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!coinId) return;
    const jwt = localStorage.getItem("jwt") || auth.jwt;
    if (chartType === "candlestick") {
      dispatch(fetchOhlcChart({ coinId, days: activeType.value, jwt }));
    } else {
      dispatch(fetchMarketChart({ coinId, days: activeType.value, jwt }));
    }
  }, [coinId, activeType.value, chartType, auth.jwt, dispatch]);

  const isLoading =
    chartType === "candlestick"
      ? coin.ohlcChart.loading
      : coin.marketChart.loading;

  const series = [
    {
      name: chartType === "candlestick" ? "OHLC" : "Price (USD)",
      data:
        chartType === "candlestick"
          ? coin.ohlcChart.data
          : coin.marketChart.data,
    },
  ];

  return (
    <div>
      <div id="charts" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="toolbars flex flex-wrap gap-2">
            {timeSeries.map((item) => (
              <Button
                onClick={() => setActiveType(item)}
                key={item.label}
                variant={activeType.label !== item.label ? "outline" : "default"}
                size="sm"
              >
                {item.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={chartType === "area" ? "default" : "outline"}
              onClick={() => setChartType("area")}
              className="gap-1.5"
            >
              <TrendingUp className="h-4 w-4" />
              Line
            </Button>
            <Button
              size="sm"
              variant={chartType === "candlestick" ? "default" : "outline"}
              onClick={() => setChartType("candlestick")}
              className="gap-1.5"
            >
              <CandlestickChart className="h-4 w-4" />
              Candlestick
            </Button>
          </div>
        </div>

        <div id="chart-timelines" className="relative min-h-[450px]">
          {isLoading ? (
            <div className="h-[450px] w-full flex items-center justify-center">
              <div className="w-14 h-14 border-4 border-t-primary border-muted rounded-full animate-spin" />
            </div>
          ) : (
            <ReactApexChart
              key={chartType}
              options={chartType === "candlestick" ? candlestickOptions : areaOptions}
              series={series}
              type={chartType}
              height={450}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default StockChart;
