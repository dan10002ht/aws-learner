import ExamList from "@/components/course/ExamList";
import { coursePageParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return coursePageParams("aws", "exam");
}

export default function Page({ params }: { params: { slug: string } }) {
  return <ExamList course={requireCourse("aws", params.slug)} />;
}
