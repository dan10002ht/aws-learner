import CourseLesson from "@/components/course/CourseLesson";
import { courseLessonParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return courseLessonParams("aws");
}

export default function Page({ params }: { params: { slug: string; lessonSlug: string } }) {
  return <CourseLesson course={requireCourse("aws", params.slug)} slug={params.lessonSlug} />;
}
