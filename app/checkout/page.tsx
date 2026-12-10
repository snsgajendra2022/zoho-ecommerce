import { Suspense } from "react";
import { Loader } from "@/components/Loader";
import { CheckoutModule } from "@/components/modules/checkout/CheckoutModule";

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
          <Loader />
        </div>
      }
    >
      <CheckoutModule />
    </Suspense>
  );
}
