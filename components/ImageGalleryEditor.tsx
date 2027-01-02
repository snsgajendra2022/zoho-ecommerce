"use client";

import React, { useRef, useState } from "react";
import apiClient from "@/lib/api";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2, FiUploadCloud } from "react-icons/fi";

export const MAX_GALLERY_IMAGES = 8;

/** Accepts ["url"], [{image|imageUrl|url}] or a comma-separated string. */
export function normalizeImages(raw: any): string[] {
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  const urls = list
    .map((x: any) => (typeof x === "string" ? x : x?.image || x?.imageUrl || x?.url || x?.path || ""))
    .map((x: string) => String(x).trim())
    .filter((x: string) => /^(https?:\/\/|\/)/.test(x));
  return urls.filter((x: string, i: number) => urls.indexOf(x) === i);
}

const src = (u: string) => (u.startsWith("http") || u.startsWith("/") ? u : `/${u}`);

/** Extra product photos: pick many files at once, or paste a link. */
export default function ImageGalleryEditor({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [busy, setBusy] = useState(0);
  const [link, setLink] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const room = MAX_GALLERY_IMAGES - value.length;

  const upload = async (files: File[]) => {
    const picked = files.filter((f) => f.type.startsWith("image/")).slice(0, Math.max(room, 0));
    if (!picked.length) {
      toast.error(room <= 0 ? `Up to ${MAX_GALLERY_IMAGES} extra images` : "Choose image files");
      return;
    }
    if (files.length > picked.length) toast(`Only ${picked.length} more image(s) can be added`);
    setBusy(picked.length);
    const added: string[] = [];
    for (const file of picked) {
      const fd = new FormData();
      fd.append("uploadedFile", file);
      fd.append("file", file);
      try {
        const res = await apiClient.post("/main-image", fd, { headers: {}, authType: "seller" });
        const data = res.ok ? await res.json().catch(() => null) : null;
        const url = data?.imageUrl || data?.url || data?.path || data?.data?.imageUrl || data?.data?.url;
        if (url) added.push(String(url));
        else
          toast.error(
            res.status === 401
              ? "Your seller session expired. Please sign in again."
              : `Could not upload ${file.name} (${res.status})`
          );
      } catch {
        toast.error(`Could not upload ${file.name}`);
      }
      setBusy((n) => Math.max(n - 1, 0));
    }
    if (added.length) onChange(normalizeImages([...value, ...added]));
    setBusy(0);
    if (input.current) input.current.value = "";
  };

  const addLink = () => {
    const u = link.trim();
    if (!/^(https?:\/\/|\/)/.test(u)) {
      toast.error("Enter a full image link (https://...)");
      return;
    }
    if (room <= 0) {
      toast.error(`Up to ${MAX_GALLERY_IMAGES} extra images`);
      return;
    }
    onChange(normalizeImages([...value, u]));
    setLink("");
  };

  return (
    <div className="mt-6 pt-5 border-t border-[#F5F5F5]">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-bold text-[#111B3C]">More images (gallery)</label>
        <span className="text-[11px] text-[#737B8C]">
          {value.length}/{MAX_GALLERY_IMAGES}
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {value.map((u, i) => (
          <div key={u + i} className="relative group aspect-square rounded-xl border border-[#E5E8EF] bg-white overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(u)} alt={`Gallery ${i + 1}`} className="w-full h-full object-contain p-1" />
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute top-1 right-1 p-1.5 rounded-lg bg-white/90 text-red-500 hover:bg-red-50 shadow-sm"
            >
              <FiTrash2 className="text-xs" />
            </button>
          </div>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <div key={`busy${i}`} className="aspect-square rounded-xl border border-dashed border-[#E5E8EF] flex items-center justify-center">
            <span className="w-5 h-5 border-2 border-[#FF6B35] border-t-transparent rounded-full animate-spin" />
          </div>
        ))}
        {room > 0 && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy > 0}
            className="aspect-square rounded-xl border-2 border-dashed border-[#E5E8EF] bg-[#F6F8FC] text-[#737B8C] hover:border-[#FF6B35] hover:text-[#FF6B35] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors disabled:opacity-50"
          >
            <FiUploadCloud className="text-lg" />
            Add images
          </button>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => upload(Array.from(e.target.files || []))}
      />

      <div className="flex gap-2 mt-3">
        <input
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addLink();
            }
          }}
          placeholder="Or paste an image link"
          className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white"
        />
        <button
          type="button"
          onClick={addLink}
          className="px-3 py-2 rounded-xl bg-[#111B3C] text-white text-xs font-bold flex items-center gap-1 hover:bg-[#FF6B35] transition-colors"
        >
          <FiPlus /> Add
        </button>
      </div>
    </div>
  );
}
