import CourseDashboard from "@/components/course/CourseDashboard";
import { coursePageParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return coursePageParams("aws");
}

export default function Page({ params }: { params: { slug: string } }) {
  return <CourseDashboard course={requireCourse("aws", params.slug)} />;
}
