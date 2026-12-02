
import { useEffect, useState } from "react";
import { CheckCircle2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../../api/api";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const reference = searchParams.get("reference");

  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!reference) {
        setLoading(false);
        return;
      }

      try {
        // Replace with your actual backend verification endpoint
        const response = await API.get(
          `/payment/verify/${reference}`,
        );

        // const data = await response.data;

        if (response.status) {
          setVerified(true);
        }
      } catch (error) {
        console.error("Payment verification failed:", error);
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [reference]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-50">
        <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
        <p className="mt-4 text-emerald-800 font-medium">
          Confirming your payment...
        </p>
      </div>
    );
  }

  if (!verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <span className="text-red-600 text-3xl">!</span>
          </div>

          <h1 className="text-2xl font-bold mt-5 text-gray-900">
            Payment not confirmed
          </h1>

          <p className="text-gray-500 mt-2">
            We couldn't confirm your payment yet. Please don't pay again until
            you check your order status.
          </p>

          <button
            onClick={() => navigate("/orders")}
            className="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold"
          >
            Check my orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50 flex items-center justify-center px-4 py-10">
      <div className="bg-white max-w-lg w-full rounded-3xl shadow-xl p-8 sm:p-10 text-center">

        {/* Success icon */}
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 size={58} className="text-emerald-600" />
        </div>

        <div className="mt-6">
          <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-4 py-2 rounded-full">
            PAYMENT SUCCESSFUL
          </span>

          <h1 className="text-3xl font-extrabold text-gray-900 mt-5">
            Payment received!
          </h1>

          <p className="text-gray-500 mt-3 leading-relaxed">
            Your payment has been confirmed successfully. Thank you for
            shopping with FEXA!
          </p>
        </div>

        {/* Transaction details */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 mt-8 text-left">
          <div className="flex items-center gap-2 text-emerald-800 font-semibold mb-4">
            <ShieldCheck size={19} />
            Transaction details
          </div>

          <div className="flex justify-between gap-4 text-sm">
            <span className="text-gray-500">Payment status</span>
            <span className="text-emerald-700 font-bold">Successful</span>
          </div>

          <div className="border-t border-emerald-200 my-3" />

          <div className="flex justify-between gap-4 text-sm">
            <span className="text-gray-500">Reference</span>
            <span className="text-gray-800 font-semibold break-all text-right">
              {reference}
            </span>
          </div>
        </div>

        {/* Button */}
        <button
          onClick={() => navigate("/orders")}
          className="w-full mt-8 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-200"
        >
          <ShoppingBag size={20} />
          View my orders
          <ArrowRight size={19} />
        </button>

        <p className="text-xs text-gray-400 mt-6">
          Thank you for choosing FEXA. Happy shopping!
        </p>
      </div>
    </div>
  );
};

export default PaymentSuccess;
