import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  XCircle,
  Ban,
  ShieldCheck,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  ReceiptText,
  Headphones,
  Loader2,
} from "lucide-react";

import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../../api/api";

type PaymentStatus =
  | "success"
  | "paid"
  | "pending"
  | "failed"
  | "abandoned"
  | "error"
  | "missing";

interface PaymentResponse {
  status?: boolean;
  message?: string;
  paymentStatus?: string;
  data?: {
    status?: string;
    reference?: string;
    amount?: number;
    currency?: string;
    message?: string;
  };
}

const PaymentCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const reference = searchParams.get("reference") || searchParams.get("trxref");

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("pending");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const verifyPayment = useCallback(async () => {
    if (!reference) {
      setPaymentStatus("missing");
      setMessage("No transaction reference was provided.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await API.get<PaymentResponse>(
        `/payment/verify/${encodeURIComponent(reference)}`,
      );

      const result = response.data;

      // Your backend should return the actual Paystack status.
      const status = result.message;

      console.log(status);
      console.log(response);

      switch (status?.toLowerCase()) {
        case "success":
          setPaymentStatus("success");
          break;

        case "paid":
          setPaymentStatus("paid");
          break;

        case "pending":
        case "processing":
        case "ongoing":
          setPaymentStatus("pending");
          break;

        case "failed":
        case "failure":
          setPaymentStatus("failed");
          break;

        case "abandoned":
          setPaymentStatus("abandoned");
          break;

        default:
          setPaymentStatus("error");
          setMessage(
            result.message || "We couldn't determine your payment status.",
          );
      }
    } catch (error: unknown) {
      console.error("Payment verification failed:", error);

      setPaymentStatus("error");

      const response =
        error && typeof error === "object" && "response" in error
          ? error.response
          : undefined;
      const data =
        response && typeof response === "object" && "data" in response
          ? response.data
          : undefined;
      const errorMessage =
        data &&
        typeof data === "object" &&
        "message" in data &&
        typeof data.message === "string"
          ? data.message
          : "Unable to verify your payment right now.";

      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [reference]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void verifyPayment();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [verifyPayment]);

  // --------------------------------------------------
  // LOADING UI
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center">
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />

            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-600 animate-spin" />

            <ShieldCheck size={38} className="text-emerald-600" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mt-7">
            Verifying your payment
          </h1>

          <p className="text-gray-500 mt-3 leading-relaxed">
            Please wait while we confirm your transaction with Paystack.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-emerald-700 font-medium">
            <Loader2 size={16} className="animate-spin" />
            Secure payment verification
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // PAYMENT STATUS CONFIGURATION
  // --------------------------------------------------

  const statusConfig = {
    success: {
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-100",
      badge: "PAYMENT SUCCESSFUL",
      badgeColor: "bg-emerald-100 text-emerald-700",
      title: "Payment received!",
      description:
        "Your payment has been confirmed successfully. Thank you for shopping with FEXA!",
      cardBg: "bg-emerald-50 border-emerald-100",
      statusText: "Successful",
      statusColor: "text-emerald-700",
      buttonColor: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200",
    },
    paid: {
      icon: CheckCircle2,
      iconColor: "text-emerald-700",
      iconBg: "bg-emerald-200",
      badge: "PAYMENT SUCCESSFUL",
      badgeColor: "bg-emerald-200 text-emerald-700",
      title: "Order already Paid Previously",
      description:
        "This order has been paid already. Thank you for shopping with FEXA!",
      cardBg: "bg-emerald-50 border-emerald-100",
      statusText: "Successful",
      statusColor: "text-emerald-700",
      buttonColor: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200",
    },

    pending: {
      icon: Clock3,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-100",
      badge: "PAYMENT PENDING",
      badgeColor: "bg-amber-100 text-amber-700",
      title: "Payment processing",
      description:
        "Your payment is still being processed. If you paid by bank transfer, please allow some time for confirmation.",
      cardBg: "bg-amber-50 border-amber-100",
      statusText: "Pending",
      statusColor: "text-amber-700",
      buttonColor: "bg-amber-500 hover:bg-amber-600 shadow-amber-200",
    },

    failed: {
      icon: XCircle,
      iconColor: "text-red-600",
      iconBg: "bg-red-100",
      badge: "PAYMENT FAILED",
      badgeColor: "bg-red-100 text-red-700",
      title: "Payment unsuccessful",
      description:
        "Your payment could not be completed. You can try again or check your order before making another payment.",
      cardBg: "bg-red-50 border-red-100",
      statusText: "Failed",
      statusColor: "text-red-700",
      buttonColor: "bg-red-600 hover:bg-red-700 shadow-red-200",
    },

    abandoned: {
      icon: Ban,
      iconColor: "text-gray-600",
      iconBg: "bg-gray-100",
      badge: "PAYMENT CANCELLED",
      badgeColor: "bg-gray-100 text-gray-700",
      title: "Payment was cancelled",
      description:
        "It looks like you didn't complete the payment. Your order has not been confirmed as paid.",
      cardBg: "bg-gray-50 border-gray-200",
      statusText: "Abandoned",
      statusColor: "text-gray-700",
      buttonColor: "bg-gray-800 hover:bg-gray-900 shadow-gray-200",
    },

    error: {
      icon: AlertTriangle,
      iconColor: "text-orange-600",
      iconBg: "bg-orange-100",
      badge: "VERIFICATION ISSUE",
      badgeColor: "bg-orange-100 text-orange-700",
      title: "Unable to verify payment",
      description:
        message ||
        "We couldn't verify your transaction at the moment. Your payment may still be processing.",
      cardBg: "bg-orange-50 border-orange-100",
      statusText: "Unverified",
      statusColor: "text-orange-700",
      buttonColor: "bg-orange-600 hover:bg-orange-700 shadow-orange-200",
    },

    missing: {
      icon: ReceiptText,
      iconColor: "text-gray-600",
      iconBg: "bg-gray-100",
      badge: "REFERENCE MISSING",
      badgeColor: "bg-gray-100 text-gray-700",
      title: "Transaction not found",
      description:
        "We couldn't find a transaction reference in this payment session.",
      cardBg: "bg-gray-50 border-gray-200",
      statusText: "Unknown",
      statusColor: "text-gray-700",
      buttonColor: "bg-gray-800 hover:bg-gray-900 shadow-gray-200",
    },
  };

  const config = statusConfig[paymentStatus];
  const StatusIcon = config.icon;

  const isSuccess = paymentStatus === "success" || paymentStatus === "paid";

  // --------------------------------------------------
  // PAYMENT RESULT UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-gray-50 flex items-center justify-center px-4 py-10">
      <div className="max-w-lg w-full">
        {/* Brand */}
        <div className="text-center mb-7">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
            FEXA
            <span className="text-emerald-600">.</span>
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Your trusted shopping destination
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-[2rem] shadow-xl shadow-gray-200/60 border border-gray-100 overflow-hidden">
          {/* Top status section */}
          <div className="px-7 pt-9 pb-7 sm:px-10 text-center">
            <div className="relative w-24 h-24 mx-auto">
              <div
                className={`absolute inset-0 rounded-full ${config.iconBg} opacity-50 scale-110`}
              />

              <div
                className={`relative w-24 h-24 rounded-full ${config.iconBg} flex items-center justify-center`}
              >
                <StatusIcon
                  size={55}
                  strokeWidth={1.8}
                  className={config.iconColor}
                />
              </div>
            </div>

            <div className="mt-7">
              <span
                className={`inline-flex items-center px-4 py-2 rounded-full text-[11px] font-extrabold tracking-wider ${config.badgeColor}`}
              >
                {config.badge}
              </span>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-5 tracking-tight">
                {config.title}
              </h1>

              <p className="text-gray-500 mt-4 leading-7 text-sm sm:text-base max-w-sm mx-auto">
                {config.description}
              </p>
            </div>
          </div>

          {/* Transaction details */}
          <div className="px-7 sm:px-10 pb-8">
            <div className={`rounded-2xl border p-5 ${config.cardBg}`}>
              <div className="flex items-center gap-2 font-bold text-gray-800 mb-5">
                <ReceiptText size={19} className="text-gray-600" />

                <span>Transaction details</span>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center gap-4 text-sm">
                  <span className="text-gray-500">Payment status</span>

                  <span className={`font-bold ${config.statusColor}`}>
                    {config.statusText}
                  </span>
                </div>

                <div className="border-t border-gray-200/70" />

                <div className="flex justify-between items-start gap-4 text-sm">
                  <span className="text-gray-500 shrink-0">Reference</span>

                  <span className="text-gray-800 font-semibold text-right break-all">
                    {reference || "Not available"}
                  </span>
                </div>

                {isSuccess && (
                  <>
                    <div className="border-t border-gray-200/70" />

                    <div className="flex items-center justify-between gap-4 text-sm">
                      <span className="text-gray-500">Confirmation</span>

                      <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                        <ShieldCheck size={16} />
                        Verified
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action button */}
            {isSuccess ? (
              <button
                onClick={() => navigate("/orders")}
                className={`w-full mt-7 flex items-center justify-center gap-2 text-white font-bold py-4 rounded-2xl cursor-pointer transition-all duration-200 shadow-lg ${config.buttonColor}`}
              >
                <ShoppingBag size={20} />
                View my orders
                <ArrowRight size={19} />
              </button>
            ) : (
              <div className="mt-7 space-y-3">
                {paymentStatus === "pending" || paymentStatus === "error" ? (
                  <button
                    onClick={verifyPayment}
                    className={`w-full flex items-center justify-center gap-2 text-white font-bold py-4 rounded-2xl transition-all duration-200 shadow-lg ${config.buttonColor}`}
                  >
                    <RefreshCw size={19} />
                    Check payment again
                  </button>
                ) : (
                  <button
                    onClick={() => navigate("/checkout")}
                    className={`w-full flex items-center justify-center gap-2 text-white font-bold py-4 rounded-2xl transition-all duration-200 shadow-lg ${config.buttonColor}`}
                  >
                    <ShoppingBag size={20} />
                    Return to checkout
                    <ArrowRight size={19} />
                  </button>
                )}

                <button
                  onClick={() => navigate("/orders")}
                  className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold py-4 rounded-2xl transition-all"
                >
                  Check my orders
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 px-7 sm:px-10 py-5 bg-gray-50/70">
            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={15} />
              <span>Secure payment powered by Paystack</span>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/contact")}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-700 font-medium transition-colors"
          >
            <Headphones size={16} />
            Need help with your payment?
          </button>

          <p className="text-xs text-gray-400 mt-4">
            © {new Date().getFullYear()} FEXA. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentCallback;
