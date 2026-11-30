import CourseDashboard from "@/components/course/CourseDashboard";
import { coursePageParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return coursePageParams("core");
}

export default function Page({ params }: { params: { courseId: string } }) {
  return <CourseDashboard course={requireCourse("core", params.courseId)} />;
}
