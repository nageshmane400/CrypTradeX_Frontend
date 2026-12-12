import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { cancelOrder, getAllOrdersForUser } from "@/Redux/Order/Action";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { readableDate } from "@/Util/readableDate";
import { RefreshCw, XCircle } from "lucide-react";

const OpenOrders = () => {
  const dispatch = useDispatch();
  const { order } = useSelector((store) => store);
  const jwt = localStorage.getItem("jwt");

  const fetchOrders = () => {
    dispatch(getAllOrdersForUser({ jwt }));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const pendingOrders = (order.orders || []).filter(
    (item) => item.status === "PENDING"
  );

  // Poll every 15s while there are open orders so auto-filled orders update automatically
  useEffect(() => {
    if (pendingOrders.length === 0) return;
    const interval = setInterval(() => {
      dispatch(getAllOrdersForUser({ jwt }));
    }, 15000);
    return () => clearInterval(interval);
  }, [pendingOrders.length]);

  const handleCancel = (orderId) => {
    dispatch(cancelOrder({ jwt, orderId }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Pending Limit & Stop-Loss orders auto-fill every 30s when live prices hit your target.
        </p>
        <Button variant="outline" size="sm" onClick={fetchOrders} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {pendingOrders.length === 0 ? (
        <div className="border rounded-lg p-12 text-center text-muted-foreground">
          No open orders right now. Place a Limit or Stop-Loss order from any coin page.
        </div>
      ) : (
        <Table className="px-5 relative border rounded-md">
          <TableHeader>
            <TableRow className="bg-background">
              <TableHead className="py-3">Date & Time</TableHead>
              <TableHead>Asset</TableHead>
              <TableHead>Side</TableHead>
              <TableHead>Execution</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Target Price</TableHead>
              <TableHead>Reserved Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingOrders.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <p>{readableDate(item.timestamp).date}</p>
                  <p className="text-xs text-muted-foreground">
                    {readableDate(item.timestamp).time}
                  </p>
                </TableCell>
                <TableCell className="font-medium flex items-center gap-2">
                  <Avatar>
                    <AvatarImage
                      src={item.orderItem?.coin?.image}
                      alt={item.orderItem?.coin?.symbol}
                    />
                  </Avatar>
                  <div>
                    <p>{item.orderItem?.coin?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.orderItem?.coin?.symbol?.toUpperCase()}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      item.orderType === "BUY"
                        ? "bg-green-600 text-white"
                        : "bg-red-600 text-white"
                    }
                  >
                    {item.orderType}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {(item.executionType || "MARKET").replace("_", "-")}
                  </Badge>
                </TableCell>
                <TableCell>{item.orderItem?.quantity}</TableCell>
                <TableCell>${item.targetPrice ?? "-"}</TableCell>
                <TableCell>${item.price}</TableCell>
                <TableCell>
                  <Badge className="bg-amber-500 text-white">{item.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleCancel(item.id)}
                    disabled={order.loading}
                    className="gap-1"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default OpenOrders;
