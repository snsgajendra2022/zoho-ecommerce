'use server';

import apiClient from "@/lib/api";

export async function deleteWishItem(id: string) {
  try {
    await apiClient.delete(`/wishlist/${id}`);
  } catch (error) {
    console.error("Failed to delete wish item:", error);
  }
}