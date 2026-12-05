import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, pluralize } from "@/lib/format";
import { query } from "@/operations/web";

export const Route = createFileRoute("/cohorts/")({
  loader: () => query("cohort.list"),
  component: CohortsPage,
});

function CohortsPage() {
  const cohorts = Route.useLoaderData();
  return (
    <>
      <PageHeader
        title="Cohorts"
        description={pluralize(cohorts.length, "cohort")}
      >
        <Link to="/cohorts/new" className={buttonVariants()}>
          New cohort
        </Link>
      </PageHeader>
      {cohorts.length ? (
        <Card className="overflow-hidden">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Cohorts</caption>
            <thead className="border-b bg-muted text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">
                  Cohort
                </th>
                <th scope="col" className="px-4 py-2 font-medium">
                  Start date
                </th>
                <th scope="col" className="px-4 py-2 font-medium">
                  Students
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cohorts.map((cohort) => (
                <tr key={cohort.id}>
                  <td className="px-4 py-2.5">
                    <Link
                      className="font-medium hover:underline"
                      to="/cohorts/$cohortId"
                      params={{ cohortId: cohort.id }}
                    >
                      {cohort.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">
                    <time dateTime={cohort.startDate}>
                      {formatDate(cohort.startDate)}
                    </time>
                  </td>
                  <td className="px-4 py-2.5">
                    {pluralize(cohort.enrollmentCount, "student")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">No cohorts yet.</p>
      )}
    </>
  );
}
