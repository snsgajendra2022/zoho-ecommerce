import SectionTitle from "@/components/SectionTitle";
import { Loader } from "@/components/Loader";
import { WishlistModule } from "@/components/modules/wishlist";
import { Suspense } from "react";

export const metadata = {
  title: "Wishlist – Zoho Ecommerce",
  description: "View and manage your saved products.",
};

const WishlistPage = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <SectionTitle title="Wishlist" path="Home / Wishlist" />
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
        <Suspense fallback={<Loader />}>
          <WishlistModule />
        </Suspense>
      </div>
    </div>
  );
};

export default WishlistPage;
