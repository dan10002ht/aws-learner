import CourseLesson from "@/components/course/CourseLesson";
import { courseLessonParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return courseLessonParams("core");
}

export default function Page({ params }: { params: { courseId: string; slug: string } }) {
  return <CourseLesson course={requireCourse("core", params.courseId)} slug={params.slug} />;
}
