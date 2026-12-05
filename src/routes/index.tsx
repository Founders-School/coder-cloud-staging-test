import { createFileRoute, Link } from "@tanstack/react-router";
import { app } from "@/app.config";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { pluralize } from "@/lib/format";
import { query } from "@/operations/web";

/* Home: the app's name and tagline, and a way into Cohorts. */
export const Route = createFileRoute("/")({
  loader: () => query("cohort.list"),
  component: Home,
});

function Home() {
  const cohorts = Route.useLoaderData();
  const students = cohorts.reduce(
    (total, cohort) => total + cohort.enrollmentCount,
    0,
  );

  return (
    <>
      <PageHeader title={app.name} description={app.tagline} />
      <Link
        to="/cohorts"
        className="block max-w-md rounded-lg hover:ring-1 hover:ring-ring"
      >
        <Card>
          <CardHeader>
            <CardTitle>Cohorts</CardTitle>
            <CardDescription>
              {pluralize(cohorts.length, "cohort")},{" "}
              {pluralize(students, "student")}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-body">
            Sample cohorts and the students enrolled in them.
          </CardContent>
        </Card>
      </Link>
    </>
  );
}
