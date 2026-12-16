export default function Loading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-44 rounded-3xl bg-[#EFE5D5]" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-48 rounded-2xl bg-[#EFE5D5]" />
        <div className="h-48 rounded-2xl bg-[#EFE5D5]" />
      </div>
    </div>
  );
}
