import { createFileRoute } from "@tanstack/react-router";
import { CohortForm } from "@/components/cohorts/cohort-form";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/cohorts/new")({
  component: NewCohortPage,
});

function NewCohortPage() {
  return (
    <>
      <PageHeader title="New cohort" />
      <CohortForm />
    </>
  );
}
