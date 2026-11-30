import PracticeList from "@/components/course/PracticeList";
import { coursePageParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return coursePageParams("core", "practice");
}

export default function Page({ params }: { params: { courseId: string } }) {
  return <PracticeList course={requireCourse("core", params.courseId)} />;
}
