import { paymentHandler } from "@/Redux/Wallet/Action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { DotFilledIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const TopupForm = () => {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
  const { wallet } = useSelector((store) => store);
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setAmount(e.target.value);
  };

  const handleSubmit = () => {
    if (!amount || Number(amount) <= 0) return;
    dispatch(
      paymentHandler({
        jwt: localStorage.getItem("jwt"),
        paymentMethod,
        amount: Number(amount),
      })
    );
  };
  return (
    <div className="pt-10 space-y-5">
      <div>
        <h1 className="pb-1">Enter Amount</h1>
        <Input
          onChange={handleChange}
          value={amount}
          type="number"
          min="1"
          className="py-7 text-lg"
          placeholder="$9999"
        />
      </div>

      <div>
        <h1 className="pb-2">Select payment method</h1>
        <RadioGroup
          onValueChange={(value) => {
            setPaymentMethod(value);
          }}
          className="flex gap-4"
          defaultValue="RAZORPAY"
        >
          <Label
            htmlFor="r1"
            className="flex items-center space-x-3 border p-3 px-5 rounded-md cursor-pointer hover:border-primary"
          >
            <RadioGroupItem
              icon={DotFilledIcon}
              iconClassName="h-8 w-8"
              className="h-9 w-9"
              value="RAZORPAY"
              id="r1"
            />
            <span className="bg-white text-blue-700 font-bold text-lg rounded-md px-4 py-2 min-w-28 text-center">
              Razorpay
            </span>
          </Label>
          <Label
            htmlFor="r2"
            className="flex items-center space-x-3 rounded-md border p-3 px-5 cursor-pointer hover:border-primary"
          >
            <RadioGroupItem
              icon={DotFilledIcon}
              className="h-9 w-9"
              iconClassName="h-8 w-8"
              value="STRIPE"
              id="r2"
            />
            <span className="bg-white text-indigo-600 font-bold text-lg rounded-md px-4 py-2 min-w-28 text-center">
              Stripe
            </span>
          </Label>
        </RadioGroup>
      </div>
      {wallet.loading ? (
        <Skeleton className="py-7 w-full" />
      ) : (
        <Button
          onClick={handleSubmit}
          disabled={!amount || Number(amount) <= 0}
          className="w-full py-7 text-xl"
        >
          Submit
        </Button>
      )}
    </div>
  );
};

export default TopupForm;
