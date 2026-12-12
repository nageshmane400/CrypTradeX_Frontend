import { getAssetDetails } from "@/Redux/Assets/Action";
import { payOrder } from "@/Redux/Order/Action";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DotIcon } from "@radix-ui/react-icons";
import { DollarSign } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const EXECUTION_TYPES = [
  { value: "MARKET", label: "Market" },
  { value: "LIMIT", label: "Limit" },
  { value: "STOP_LOSS", label: "Stop-Loss" },
];

const TreadingForm = () => {
  const { coin, asset, wallet } = useSelector((store) => store);
  const [quantity, setQuantity] = useState(0);
  const [amount, setAmount] = useState("");
  const [orderType, setOrderType] = useState("BUY");
  const [executionType, setExecutionType] = useState("MARKET");
  const [targetPrice, setTargetPrice] = useState("");
  const dispatch = useDispatch();

  const currentMarketPrice = coin.coinDetails?.market_data?.current_price?.usd || 0;
  const effectivePrice =
    executionType === "MARKET" ? currentMarketPrice : Number(targetPrice);

  function calculateBuyCost(amountUSD, cryptoPrice) {
    if (!cryptoPrice || cryptoPrice <= 0 || !amountUSD || Number(amountUSD) <= 0) {
      return 0;
    }
    const volume = Number(amountUSD) / cryptoPrice;
    const decimalPlaces = Math.max(2, cryptoPrice.toString().split(".")[0].length);
    return volume.toFixed(decimalPlaces);
  }

  useEffect(() => {
    setQuantity(calculateBuyCost(amount, effectivePrice));
  }, [amount, effectivePrice]);

  useEffect(() => {
    if (coin.coinDetails?.id) {
      dispatch(
        getAssetDetails({
          coinId: coin.coinDetails.id,
          jwt: localStorage.getItem("jwt"),
        })
      );
    }
  }, [coin.coinDetails?.id, dispatch]);

  const handleExecutionTypeChange = (nextType) => {
    setExecutionType(nextType);
    if (nextType === "STOP_LOSS") {
      setOrderType("SELL");
    }
    if (nextType !== "MARKET" && !targetPrice && currentMarketPrice > 0) {
      setTargetPrice(String(currentMarketPrice));
    }
  };

  const handleToggleOrderType = () => {
    const nextOrderType = orderType === "BUY" ? "SELL" : "BUY";
    setOrderType(nextOrderType);
    if (nextOrderType === "BUY" && executionType === "STOP_LOSS") {
      setExecutionType("LIMIT");
    }
  };

  const availableSellQuantity =
    asset.assetDetails?.availableQuantity ??
    Math.max(
      0,
      (asset.assetDetails?.quantity || 0) - (asset.assetDetails?.lockedQuantity || 0)
    );
  const lockedSellQuantity = asset.assetDetails?.lockedQuantity || 0;

  const numericAmount = Number(amount) || 0;
  const numericQty = Number(quantity) || 0;

  const insufficientSell =
    orderType === "SELL" &&
    (availableSellQuantity <= 0 || numericQty > availableSellQuantity);

  const insufficientBuy =
    orderType === "BUY" && numericAmount > (wallet.userWallet?.balance || 0);

  const invalidTargetPrice =
    executionType !== "MARKET" && (!targetPrice || Number(targetPrice) <= 0);

  const getTriggerHint = () => {
    if (executionType === "MARKET") return "Executes immediately at current market price";
    const priceLabel = targetPrice ? `$${targetPrice}` : "target price";
    if (executionType === "LIMIT" && orderType === "BUY") {
      return `Fills automatically when price drops to or below ${priceLabel}`;
    }
    if (executionType === "LIMIT" && orderType === "SELL") {
      return `Fills automatically when price rises to or above ${priceLabel}`;
    }
    return `Stop-Loss triggers a sell when price drops to or below ${priceLabel}`;
  };

  const handleSubmitOrder = () => {
    dispatch(
      payOrder({
        jwt: localStorage.getItem("jwt"),
        amount: numericAmount,
        orderData: {
          coinId: coin.coinDetails?.id,
          quantity: numericQty,
          orderType,
          executionType,
          targetPrice: executionType === "MARKET" ? null : Number(targetPrice),
        },
      })
    );
  };

  return (
    <div className="space-y-6 p-5">
      <div className="grid grid-cols-3 gap-2">
        {EXECUTION_TYPES.map((type) => (
          <Button
            key={type.value}
            type="button"
            variant={executionType === type.value ? "default" : "outline"}
            onClick={() => handleExecutionTypeChange(type.value)}
            className="w-full"
          >
            {type.label}
          </Button>
        ))}
      </div>

      {executionType !== "MARKET" && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {executionType === "LIMIT" ? "Limit Target Price (USD)" : "Stop-Loss Trigger Price (USD)"}
            </span>
            <button
              type="button"
              onClick={() => setTargetPrice(String(currentMarketPrice))}
              className="text-xs text-primary hover:underline"
            >
              Use Current (${currentMarketPrice})
            </button>
          </div>
          <Input
            type="number"
            step="any"
            min="0"
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            placeholder={`Target price (current: $${currentMarketPrice})`}
            className="py-5"
          />
          <p className="text-xs text-muted-foreground">{getTriggerHint()}</p>
        </div>
      )}

      <div>
        <div className="flex gap-4 items-center justify-between">
          <Input
            className="py-7 focus:outline-none"
            placeholder="enter amount (USD)..."
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            type="number"
            min="0"
            step="any"
          />
          <div>
            <p className="border text-xl flex justify-center items-center w-36 h-14 rounded-md px-2 truncate">
              {quantity}
            </p>
          </div>
        </div>
        {orderType === "SELL"
          ? insufficientSell && (
              <h1 className="text-red-500 text-sm text-center pt-3">
                Insufficient available quantity to sell
              </h1>
            )
          : insufficientBuy && (
              <h1 className="text-red-500 text-sm text-center pt-3">
                Insufficient Wallet Balance To Buy
              </h1>
            )}
      </div>

      <div className="flex gap-5 items-center">
        <div>
          <Avatar>
            <AvatarImage src={coin.coinDetails?.image?.large} />
          </Avatar>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p>{coin.coinDetails?.symbol?.toUpperCase()}</p>
            <DotIcon className="text-gray-400" />
            <p className="text-gray-400">{coin.coinDetails?.name}</p>
          </div>
          <div className="flex items-end gap-2">
            <p className="text-xl font-bold">${currentMarketPrice}</p>
            <p
              className={`${
                coin.coinDetails?.market_data?.market_cap_change_24h < 0
                  ? "text-red-600"
                  : "text-green-600"
              }`}
            >
              <span>{coin.coinDetails?.market_data?.market_cap_change_24h}</span>
              <span>
                ({coin.coinDetails?.market_data?.market_cap_change_percentage_24h}%)
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p>Order Execution</p>
        <p className="font-medium">
          {executionType === "MARKET"
            ? "Market Order (Instant)"
            : executionType === "LIMIT"
            ? `Limit ${orderType}`
            : "Stop-Loss Sell"}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <p>{orderType === "BUY" ? "Available Cash" : "Available Quantity"}</p>
        <div>
          {orderType === "BUY" ? (
            <div className="flex items-center">
              <DollarSign className="h-5 w-5" />
              <span className="text-2xl font-semibold">
                {wallet.userWallet?.balance ?? 0}
              </span>
            </div>
          ) : (
            <div className="text-right">
              <p className="font-semibold">{availableSellQuantity}</p>
              {lockedSellQuantity > 0 && (
                <p className="text-xs text-muted-foreground">
                  ({lockedSellQuantity} locked in open orders)
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div>
        <DialogClose asChild className="w-full">
          <Button
            onClick={handleSubmitOrder}
            className={`w-full py-6 ${
              orderType === "SELL" ? "bg-red-600 text-white hover:bg-red-700" : ""
            }`}
            disabled={
              numericQty <= 0 ||
              numericAmount <= 0 ||
              invalidTargetPrice ||
              insufficientSell ||
              insufficientBuy
            }
          >
            {executionType === "MARKET"
              ? orderType
              : `PLACE ${executionType.replace("_", "-")} ${orderType}`}
          </Button>
        </DialogClose>

        <Button
          type="button"
          onClick={handleToggleOrderType}
          className="w-full mt-4 text-lg"
          variant="link"
        >
          {orderType === "BUY" ? "Or Sell" : "Or Buy"}
        </Button>
      </div>
    </div>
  );
};

export default TreadingForm;
