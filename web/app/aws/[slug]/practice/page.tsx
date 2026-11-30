import PracticeList from "@/components/course/PracticeList";
import { coursePageParams, requireCourse } from "@/lib/coursePages";

export function generateStaticParams() {
  return coursePageParams("aws", "practice");
}

export default function Page({ params }: { params: { slug: string } }) {
  return <PracticeList course={requireCourse("aws", params.slug)} />;
}
