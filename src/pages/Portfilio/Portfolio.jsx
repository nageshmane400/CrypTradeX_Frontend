/* eslint-disable no-unused-vars */
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { invoices } from "../Home/AssetTable";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getUserAssets } from "@/Redux/Assets/Action";
import { getAllOrdersForUser } from "@/Redux/Order/Action";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import TreadingHistory from "./TreadingHistory";
import OpenOrders from "./OpenOrders";
import { useNavigate } from "react-router-dom";

const Portfolio = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentTab, setCurrentTab] = useState("portfolio");
  const { asset, order } = useSelector((store) => store);

  useEffect(() => {
    const jwt = localStorage.getItem("jwt");
    dispatch(getUserAssets(jwt));
    dispatch(getAllOrdersForUser({ jwt }));
  }, []);

  const openOrdersCount = (order.orders || []).filter(
    (item) => item.status === "PENDING"
  ).length;

  const handleTabChange = (value) => {
    setCurrentTab(value);
  };

  return (
    <div className="px-10 py-5 mt-10">
      <div className="pb-5 flex flex-wrap items-center gap-3">
        <Select
          onValueChange={handleTabChange}
          value={currentTab}
          className=""
        >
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
        <Table className="px-5 relative">
          <TableHeader className="py-9">
            <TableRow className="sticky top-0 left-0 right-0 bg-background">
              <TableHead className="py-3">Assets</TableHead>
              <TableHead>PRICE</TableHead>
              <TableHead>UNIT</TableHead>
              <TableHead>CHANGE</TableHead>
              <TableHead>CHANGE(%)</TableHead>
              <TableHead className="text-right">VALUE</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {asset.userAssets?.map((item) => (
              <TableRow
                className="cursor-pointer"
                onClick={() => navigate(`/market/${item.coin.id}`)}
                key={item.id}
              >
                <TableCell className="font-medium flex items-center gap-2">
                  <Avatar>
                    <AvatarImage
                      src={item.coin.image}
                      alt={item.coin.symbol}
                    />
                  </Avatar>
                  <span> {item.coin.name}</span>
                </TableCell>
                <TableCell>{item.coin.current_price}</TableCell>
                <TableCell>
                  <span>{item.quantity}</span>
                  {item.lockedQuantity > 0 && (
                    <span className="block text-xs text-amber-500">
                      ({item.lockedQuantity} locked)
                    </span>
                  )}
                </TableCell>
                <TableCell
                  className={`${
                    item.coin.price_change_percentage_24h < 0
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  {item.coin.price_change_24h}
                </TableCell>
                <TableCell
                  className={`${
                    item.coin.price_change_percentage_24h < 0
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  {item.coin.price_change_percentage_24h}%
                </TableCell>

                <TableCell className="text-right">
                  {item.coin.current_price * item.quantity}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : currentTab === "open-orders" ? (
        <OpenOrders />
      ) : (
        <TreadingHistory />
      )}
    </div>
  );
};

export default Portfolio;
