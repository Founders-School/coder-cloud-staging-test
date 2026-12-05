import { useRouter } from "@tanstack/react-router";
import * as React from "react";
import { Button } from "@/components/ui/button";
import type { Enrollment } from "@/contracts/enrollment";
import { formatDate, initials } from "@/lib/format";
import { api } from "@/resources/client";

export function EnrollmentList({ enrollments }: { enrollments: Enrollment[] }) {
  const router = useRouter();
  const [removing, setRemoving] = React.useState<string | null>(null);

  async function remove(id: string) {
    setRemoving(id);
    try {
      await api.enrollments.delete(id);
      await router.invalidate();
    } finally {
      setRemoving(null);
    }
  }

  if (!enrollments.length)
    return (
      <p className="p-4 text-sm text-muted-foreground">No students yet.</p>
    );

  return (
    <ul className="divide-y">
      {enrollments.map((enrollment) => (
        <li key={enrollment.id} className="flex items-center gap-3 px-4 py-2.5">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground"
          >
            {initials(enrollment.studentName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{enrollment.studentName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {enrollment.studentEmail} · enrolled{" "}
              {formatDate(enrollment.enrolledAt)}
            </p>
          </div>
          <Button
            variant="destructive"
            size="sm"
            disabled={removing === enrollment.id}
            onClick={() => remove(enrollment.id)}
            aria-label={`Remove ${enrollment.studentName}`}
          >
            Remove
          </Button>
        </li>
      ))}
    </ul>
  );
}
