import { createFileRoute, Link } from "@tanstack/react-router";
import { EnrollmentForm } from "@/components/enrollments/enrollment-form";
import { EnrollmentList } from "@/components/enrollments/enrollment-list";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate, pluralize } from "@/lib/format";
import { query, queryOr404 } from "@/operations/web";

/* One cohort: its start date, its students, and a form to add a student. */
export const Route = createFileRoute("/cohorts/$cohortId")({
  loader: async ({ params }) => {
    const cohort = await queryOr404("cohort.get", { id: params.cohortId });
    const enrollments = await query("enrollment.list", { cohortId: cohort.id });
    return { cohort, enrollments };
  },
  component: CohortPage,
});

function CohortPage() {
  const { cohort, enrollments } = Route.useLoaderData();
  return (
    <>
      <PageHeader
        title={cohort.name}
        description={
          <>
            Starts{" "}
            <time dateTime={cohort.startDate}>
              {formatDate(cohort.startDate)}
            </time>
          </>
        }
      >
        <Link to="/cohorts">All cohorts</Link>
      </PageHeader>
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Students</CardTitle>
          <CardDescription>
            {pluralize(enrollments.length, "student")}
          </CardDescription>
        </CardHeader>
        <EnrollmentList enrollments={enrollments} />
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Add a student</CardTitle>
        </CardHeader>
        <CardContent>
          <EnrollmentForm cohortId={cohort.id} />
        </CardContent>
      </Card>
    </>
  );
}
