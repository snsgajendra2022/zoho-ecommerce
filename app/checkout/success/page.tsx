import { Suspense } from "react";
import { Loader } from "@/components/Loader";
import { OrderSuccessModule } from "@/components/modules/order-success/OrderSuccessModule";

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader />
        </div>
      }
    >
      <OrderSuccessModule />
    </Suspense>
  );
}
