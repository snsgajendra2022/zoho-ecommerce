// *********************
// Role of the component: Wishlist item component for wishlist page
// Name of the component: WishItem.tsx
// *********************

"use client";
import { useWishlistStore } from "@/app/_zustand/wishlistStore";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaHeartCrack } from "react-icons/fa6";
import { useSession } from "next-auth/react";
import apiClient from "@/lib/api";
import { sanitize } from "@/lib/sanitize";

interface ProductInWishlist {
  id: string;
  title: string;
  price: number;
  image: string;
  slug: string;
  stockAvailabillity: number;
}

const WishItem = ({
  id,
  title,
  price,
  image,
  slug,
  stockAvailabillity,
}: ProductInWishlist) => {
  const { data: session } = useSession();
  const { removeFromWishlist } = useWishlistStore();
  const router = useRouter();
  const [userId, setUserId] = useState<string>();

  const openProduct = (slug: string): void => {
    router.push(`/product/${slug}`);
  };

  const getUserByEmail = async () => {
    if (session?.user?.email) {
      apiClient.get(`/users/email/${session?.user?.email}`, {
        cache: "no-store",
      })
        .then((response) => response.json())
        .then((data) => {
          setUserId(data?.id);
        })
        .catch(() => {});
    }
  };

  const deleteItemFromWishlist = async (productId: string) => {
    if (userId) {
      apiClient.delete(`/wishlist/${userId}/${productId}`).then(
        () => {
          removeFromWishlist(productId);
          toast.success("Item removed from your wishlist");
        }
      ).catch(() => {
        removeFromWishlist(productId);
        toast.success("Item removed from your wishlist");
      });
    } else {
      removeFromWishlist(productId);
      toast.success("Item removed from your wishlist");
    }
  };

  useEffect(() => {
    getUserByEmail();
  }, [session?.user?.email]);

  return (
    <tr className="hover:bg-[var(--bg-primary)] transition-colors border-b border-[var(--border-color)]">
      <td
        className="text-[var(--text-secondary)] text-xs font-mono text-center py-3.5 px-3 cursor-pointer"
        onClick={() => openProduct(slug || id)}
      >
        {id}
      </td>
      <td className="py-3.5 px-3">
        <div
          className="w-12 h-12 mx-auto rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] p-1 flex items-center justify-center cursor-pointer"
          onClick={() => openProduct(slug || id)}
        >
          <Image
            src={image ? (image.startsWith("http") || image.startsWith("/") ? image : `/${image}`) : "/product_placeholder.jpg"}
            width={48}
            height={48}
            className="w-full h-full object-contain"
            alt={sanitize(title)}
          />
        </div>
      </td>
      <td
        className="text-[var(--text-primary)] text-xs font-bold text-center py-3.5 px-3 cursor-pointer hover:underline"
        onClick={() => openProduct(slug || id)}
      >
        {sanitize(title)}
      </td>
      <td className="text-center py-3.5 px-3">
        {stockAvailabillity ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
            In stock
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--hover-bg)] text-[var(--text-secondary)]">
            Out of stock
          </span>
        )}
      </td>
      <td className="text-center py-3.5 px-3">
        <button
          type="button"
          onClick={() => deleteItemFromWishlist(id)}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-red-200 bg-[var(--bg-surface)] hover:bg-red-50 text-red-600 text-xs font-bold transition-all shadow-2xs"
        >
          <FaHeartCrack className="text-xs" />
          <span className="max-sm:hidden">Remove</span>
        </button>
      </td>
    </tr>
  );
};

export default WishItem;
