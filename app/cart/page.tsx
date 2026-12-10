import SectionTitle from "@/components/SectionTitle";
import { Loader } from "@/components/Loader";
import { CartModule } from "@/components/modules/cart";
import { Suspense } from "react";

export const metadata = {
  title: "Shopping Cart – Zoho Ecommerce",
  description: "Review and manage your cart before checkout.",
};

const CartPage = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <SectionTitle title="Shopping Cart" path="Home / Cart" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <Suspense fallback={<Loader />}>
          <CartModule />
        </Suspense>
      </div>
    </div>
  );
};

export default CartPage;
