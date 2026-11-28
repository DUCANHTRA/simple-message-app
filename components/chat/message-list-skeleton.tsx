import { Skeleton } from "@/components/ui/skeleton";

const rows = [
  { own: false, width: "w-48" },
  { own: true, width: "w-40" },
  { own: false, width: "w-64" },
  { own: true, width: "w-56" },
  { own: false, width: "w-32" },
];

export function MessageListSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 p-4">
      {rows.map((row, i) => (
        <div
          key={i}
          className={row.own ? "flex justify-end" : "flex justify-start"}
        >
          <Skeleton className={`h-10 rounded-2xl ${row.width}`} />
        </div>
      ))}
    </div>
  );
}
