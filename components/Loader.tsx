import { TbLoader3 } from "react-icons/tb";

export const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-brand-100 border-t-brand-600 animate-spin" />
      </div>
      <p className="text-sm text-muted font-medium">Loading...</p>
    </div>
  );
};
