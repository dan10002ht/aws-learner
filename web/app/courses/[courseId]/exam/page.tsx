import ExamList from "@/components/course/ExamList";
import { coursePageParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return coursePageParams("core", "exam");
}

export default function Page({ params }: { params: { courseId: string } }) {
  return <ExamList course={requireCourse("core", params.courseId)} />;
}
