import CourseRun from "@/components/course/CourseRun";
import { requireCourse } from "@/lib/coursePages";

export default function Page({ params }: { params: { courseId: string; setKey: string } }) {
  return <CourseRun courseId={requireCourse("core", params.courseId).id} setKey={params.setKey} mode="practice" />;
}
