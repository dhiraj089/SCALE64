export default function ProductCardSkeleton() {
  return (
    <div
      className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-[6px] overflow-hidden flex flex-col animate-pulse"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] bg-[#E5E3E0]" />
      <div className="p-3 sm:p-3.5 space-y-2.5">
        <div className="h-3 w-24 bg-[#E5E3E0] rounded" />
        <div className="h-4 w-4/5 bg-[#E5E3E0] rounded" />
        <div className="flex items-center gap-2 pt-1">
          <div className="h-5 w-16 bg-[#E5E3E0] rounded" />
          <div className="h-3.5 w-12 bg-[#E5E3E0] rounded" />
          <div className="h-4 w-12 bg-[#FCE8E8] rounded" />
        </div>
        <div className="h-9 sm:h-10 w-full bg-[#ECEAE6] rounded-[4px] mt-2" />
      </div>
    </div>
  );
}
