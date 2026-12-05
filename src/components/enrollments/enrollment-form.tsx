import { useRouter } from "@tanstack/react-router";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { studentNameMax } from "@/contracts/enrollment";
import { ApiError, api } from "@/resources/client";

/* Adds a student to a cohort, then reloads the page's data. */
export function EnrollmentForm({ cohortId }: { cohortId: string }) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [problem, setProblem] = React.useState<ApiError | null>(null);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSaving(true);
    setProblem(null);
    try {
      await api.enrollments.create(cohortId, {
        studentName: String(values.get("studentName") ?? ""),
        studentEmail: String(values.get("studentEmail") ?? ""),
      });
      form.reset();
      await router.invalidate();
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setProblem(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-3" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Student name"
          name="studentName"
          maxLength={studentNameMax}
          errors={problem?.fields.studentName}
        />
        <Field
          label="Student email"
          name="studentEmail"
          type="email"
          errors={problem?.fields.studentEmail}
        />
      </div>
      {problem && !Object.keys(problem.fields).length ? (
        <p role="alert" className="text-sm text-destructive">
          {problem.message}
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={saving} aria-busy={saving}>
          Add student
        </Button>
      </div>
    </form>
  );
}
