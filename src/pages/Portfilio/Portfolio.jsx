/* eslint-disable no-unused-vars */
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getPortfolioAnalytics, getUserAssets } from "@/Redux/Assets/Action";
import { getAllOrdersForUser } from "@/Redux/Order/Action";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import TreadingHistory from "./TreadingHistory";
import OpenOrders from "./OpenOrders";
import { useNavigate } from "react-router-dom";
import ReactApexChart from "react-apexcharts";
import { PieChart, TrendingDown, TrendingUp, Wallet } from "lucide-react";

const CHART_COLORS = [
  "#3b82f6",
  "#22c55e",
  "#f59e0b",
  "#a855f7",
  "#06b6d4",
  "#ec4899",
  "#eab308",
  "#6366f1",
];

const formatCurrency = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Math.abs(num) > 0 && Math.abs(num) < 1 ? 4 : 2,
    maximumFractionDigits: Math.abs(num) > 0 && Math.abs(num) < 1 ? 6 : 2,
  }).format(num);
};

const formatQuantity = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString("en-US", { maximumFractionDigits: 6 });
};

const Portfolio = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentTab, setCurrentTab] = useState("portfolio");
  const { asset, order } = useSelector((store) => store);

  useEffect(() => {
    const jwt = localStorage.getItem("jwt");
    dispatch(getUserAssets(jwt));
    dispatch(getPortfolioAnalytics(jwt));
    dispatch(getAllOrdersForUser({ jwt }));
  }, [dispatch]);

  const openOrdersCount = (order.orders || []).filter(
    (item) => item.status === "PENDING"
  ).length;

  const portfolioSummary = useMemo(() => {
    if (asset.analytics && Array.isArray(asset.analytics.holdings)) {
      return asset.analytics;
    }

    const rawAssets = asset.userAssets || [];
    let totalValue = 0;
    let totalInvested = 0;

    const holdings = rawAssets
      .filter((item) => item?.coin && item.quantity > 0)
      .map((item) => {
        const currentPrice = Number(item.coin.current_price) || 0;
        const avgBuyPrice =
          Number(item.buyPrice) > 0 ? Number(item.buyPrice) : currentPrice;
        const qty = Number(item.quantity) || 0;
        const currentValue = qty * currentPrice;
        const investedValue = qty * avgBuyPrice;
        const unrealizedPnl = currentValue - investedValue;
        const unrealizedPnlPercent =
          investedValue > 0 ? (unrealizedPnl / investedValue) * 100 : 0;

        totalValue += currentValue;
        totalInvested += investedValue;

        return {
          assetId: item.id,
          coinId: item.coin.id,
          name: item.coin.name,
          symbol: item.coin.symbol,
          image: item.coin.image,
          quantity: qty,
          lockedQuantity: Number(item.lockedQuantity) || 0,
          avgBuyPrice,
          currentPrice,
          priceChange24h: Number(item.coin.price_change_24h) || 0,
          priceChangePercentage24h:
            Number(item.coin.price_change_percentage_24h) || 0,
          investedValue,
          currentValue,
          unrealizedPnl,
          unrealizedPnlPercent,
          allocationPercent: 0,
        };
      })
      .map((item) => ({
        ...item,
        allocationPercent: totalValue > 0 ? (item.currentValue / totalValue) * 100 : 0,
      }))
      .sort((a, b) => b.currentValue - a.currentValue);

    const unrealizedPnl = totalValue - totalInvested;
    const unrealizedPnlPercent =
      totalInvested > 0 ? (unrealizedPnl / totalInvested) * 100 : 0;

    return {
      totalValue,
      totalInvested,
      unrealizedPnl,
      unrealizedPnlPercent,
      holdings,
    };
  }, [asset.analytics, asset.userAssets]);

  const holdings = portfolioSummary.holdings || [];
  const isPositivePnl = portfolioSummary.unrealizedPnl >= 0;

  const donutOptions = useMemo(
    () => ({
      chart: {
        type: "donut",
        background: "transparent",
      },
      labels: holdings.map((h) => h.symbol?.toUpperCase() || h.name),
      colors: holdings.map((_, idx) => CHART_COLORS[idx % CHART_COLORS.length]),
      stroke: {
        show: true,
        width: 2,
        colors: ["#09090b"],
      },
      legend: {
        position: "bottom",
        labels: {
          colors: "#cbd5e1",
        },
        formatter: (seriesName, opts) => {
          const val = opts.w.globals.series[opts.seriesIndex] || 0;
          const total = opts.w.globals.seriesTotals.reduce((a, b) => a + b, 0);
          const pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0.0";
          return `${seriesName} (${pct}%)`;
        },
      },
      dataLabels: {
        enabled: false,
      },
      plotOptions: {
        pie: {
          donut: {
            size: "68%",
            labels: {
              show: true,
              name: {
                show: true,
                color: "#94a3b8",
              },
              value: {
                show: true,
                color: "#f8fafc",
                fontWeight: 600,
                formatter: (val) => formatCurrency(val),
              },
              total: {
                show: true,
                label: "Total Value",
                color: "#94a3b8",
                formatter: () => formatCurrency(portfolioSummary.totalValue),
              },
            },
          },
        },
      },
      tooltip: {
        theme: "dark",
        y: {
          formatter: (val) => formatCurrency(val),
        },
      },
    }),
    [holdings, portfolioSummary.totalValue]
  );

  const donutSeries = useMemo(
    () => holdings.map((h) => Number(h.currentValue.toFixed(2))),
    [holdings]
  );

  const handleTabChange = (value) => {
    setCurrentTab(value);
  };

  return (
    <div className="px-6 md:px-10 py-5 mt-10 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Select onValueChange={handleTabChange} value={currentTab}>
          <SelectTrigger className="w-[200px] py-[1.2rem]">
            <SelectValue placeholder="Select View" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="portfolio">Portfolio</SelectItem>
            <SelectItem value="open-orders">
              Open Orders ({openOrdersCount})
            </SelectItem>
            <SelectItem value="history">History</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant={currentTab === "portfolio" ? "default" : "outline"}
          onClick={() => setCurrentTab("portfolio")}
        >
          Portfolio
        </Button>
        <Button
          variant={currentTab === "open-orders" ? "default" : "outline"}
          onClick={() => setCurrentTab("open-orders")}
          className="gap-2"
        >
          Open Orders
          {openOrdersCount > 0 && (
            <Badge className="bg-amber-500 text-white">{openOrdersCount}</Badge>
          )}
        </Button>
        <Button
          variant={currentTab === "history" ? "default" : "outline"}
          onClick={() => setCurrentTab("history")}
        >
          History
        </Button>
      </div>

      {currentTab === "portfolio" ? (
        <div className="space-y-6">
          {/* Portfolio Analytics Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Portfolio Value
                </CardTitle>
                <Wallet className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(portfolioSummary.totalValue)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across {holdings.length} {holdings.length === 1 ? "asset" : "assets"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Cost Basis
                </CardTitle>
                <PieChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(portfolioSummary.totalInvested)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Weighted average entry cost
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Unrealized P&L
                </CardTitle>
                {isPositivePnl ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </CardHeader>
              <CardContent>
                <div
                  className={`text-2xl font-bold ${
                    isPositivePnl ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {isPositivePnl ? "+" : ""}
                  {formatCurrency(portfolioSummary.unrealizedPnl)}
                </div>
                <p
                  className={`text-xs mt-1 font-medium ${
                    isPositivePnl ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {isPositivePnl ? "+" : ""}
                  {Number(portfolioSummary.unrealizedPnlPercent || 0).toFixed(2)}% overall return
                </p>
              </CardContent>
            </Card>
          </div>

          {holdings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center space-y-3">
                <p className="text-muted-foreground">
                  You do not hold any crypto assets yet.
                </p>
                <Button onClick={() => navigate("/")}>Explore Markets</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Allocation Donut Chart */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="text-base">Asset Allocation</CardTitle>
                </CardHeader>
                <CardContent>
                  <ReactApexChart
                    options={donutOptions}
                    series={donutSeries}
                    type="donut"
                    height={330}
                  />
                </CardContent>
              </Card>

              {/* Holdings Breakdown Table */}
              <Card className="lg:col-span-2 overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-base">Holdings & Cost Basis</CardTitle>
                </CardHeader>
                <CardContent className="p-0 overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Asset</TableHead>
                        <TableHead>Avg Buy</TableHead>
                        <TableHead>Current Price</TableHead>
                        <TableHead>Units</TableHead>
                        <TableHead>Unrealized P&L</TableHead>
                        <TableHead>Allocation</TableHead>
                        <TableHead className="text-right pr-6">Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {holdings.map((item) => {
                        const itemPositive = item.unrealizedPnl >= 0;
                        return (
                          <TableRow
                            className="cursor-pointer"
                            onClick={() => navigate(`/market/${item.coinId}`)}
                            key={item.assetId}
                          >
                            <TableCell className="pl-6 font-medium">
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage
                                    src={item.image}
                                    alt={item.symbol}
                                  />
                                </Avatar>
                                <div>
                                  <span className="block">{item.name}</span>
                                  <span className="text-xs text-muted-foreground uppercase">
                                    {item.symbol}
                                  </span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {formatCurrency(item.avgBuyPrice)}
                            </TableCell>
                            <TableCell>
                              <div>
                                <span>{formatCurrency(item.currentPrice)}</span>
                                <span
                                  className={`block text-xs ${
                                    item.priceChangePercentage24h < 0
                                      ? "text-red-500"
                                      : "text-green-500"
                                  }`}
                                >
                                  {item.priceChangePercentage24h >= 0 ? "+" : ""}
                                  {Number(item.priceChangePercentage24h || 0).toFixed(2)}% (24h)
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span>{formatQuantity(item.quantity)}</span>
                              {item.lockedQuantity > 0 && (
                                <span className="block text-xs text-amber-500">
                                  ({formatQuantity(item.lockedQuantity)} locked)
                                </span>
                              )}
                            </TableCell>
                            <TableCell
                              className={
                                itemPositive ? "text-green-500" : "text-red-500"
                              }
                            >
                              <div className="font-medium">
                                {itemPositive ? "+" : ""}
                                {formatCurrency(item.unrealizedPnl)}
                              </div>
                              <div className="text-xs">
                                ({itemPositive ? "+" : ""}
                                {Number(item.unrealizedPnlPercent || 0).toFixed(2)}%)
                              </div>
                            </TableCell>
                            <TableCell>
                              {Number(item.allocationPercent || 0).toFixed(1)}%
                            </TableCell>
                            <TableCell className="text-right pr-6 font-medium">
                              {formatCurrency(item.currentValue)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      ) : currentTab === "open-orders" ? (
        <OpenOrders />
      ) : (
        <TreadingHistory />
      )}
    </div>
  );
};

export default Portfolio;
