import { useState } from "react";
import api from "../services/Api";
import { useNavigate } from "react-router-dom";
import { publishDataChange } from "../services/DataSync";

const CheckoutButton = ({ email, onProcessing, onSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!email) {
      console.error("CheckoutButton: email is required");
      return;
    }

    setLoading(true);
    try {
      // 1. Initialize on your backend
      const res = await api.post("/payment/initialize", { email });
      const { access_code } = res.data;

      // 2. Lazy-load the official Paystack inline SDK
      const { default: PaystackPop } = await import("@paystack/inline-js");
      const popup = new PaystackPop();

      // 3. Resume the server-initialized transaction
      popup.resumeTransaction(access_code, {
        onSuccess: async (ref) => {
          // Fire the processing state instantly to update the UI
          onProcessing?.();

          try {
            const verify = await api.get(`/payment/verify/${ref.reference}`);
            if (verify.data?.ok) {
              publishDataChange(["orders", "cart"]);
              onSuccess?.(verify.data, ref);
            } else {
              console.error("Verification failed:", verify.data);
              onClose?.();
            }
            navigate("/orders"); // Navigate to the orders page after successful payment
          } catch (err) {
            console.error("Verify request failed:", err);
            onClose?.();
          } finally {
            // Ensure the button's loading state is reset after verification completes
            setLoading(false);
          }
        },
        onCancel: () => {
          setLoading(false);
          onClose?.();
        },
      });
    } catch (error) {
      console.error("Checkout failed:", error);
      setLoading(false);
    }
  };

  return (
    <button
      className="btn-primary btn-checkout"
      onClick={handleCheckout}
      disabled={loading}
    >
      {loading ? "Preparing payment..." : "Proceed to checkout"}
      <i className="ph ph-arrow-right"></i>
    </button>
  );
};

export default CheckoutButton;
