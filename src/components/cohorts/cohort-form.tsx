import { Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { cohortNameMax } from "@/contracts/cohort";
import { ApiError, api } from "@/resources/client";

export function CohortForm() {
  const navigate = useNavigate();
  const [saving, setSaving] = React.useState(false);
  const [problem, setProblem] = React.useState<ApiError | null>(null);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setSaving(true);
    setProblem(null);
    try {
      const cohort = await api.cohorts.create({
        name: String(values.get("name") ?? ""),
        startDate: String(values.get("startDate") ?? ""),
      });
      await navigate({
        to: "/cohorts/$cohortId",
        params: { cohortId: cohort.id },
      });
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setProblem(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid max-w-md gap-4" noValidate>
      {problem ? (
        <p role="alert" className="text-sm text-destructive">
          {problem.message}
        </p>
      ) : null}
      <Field
        label="Name"
        name="name"
        maxLength={cohortNameMax}
        errors={problem?.fields.name}
      />
      <Field
        label="Start date"
        name="startDate"
        type="date"
        errors={problem?.fields.startDate}
      />
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving} aria-busy={saving}>
          Save cohort
        </Button>
        <Link to="/cohorts">Cancel</Link>
      </div>
    </form>
  );
}
