import CourseRun from "@/components/course/CourseRun";
import { requireCourse } from "@/lib/coursePages";

export default function Page({ params }: { params: { slug: string; setKey: string } }) {
  return <CourseRun courseId={requireCourse("aws", params.slug).id} setKey={params.setKey} mode="practice" />;
}
