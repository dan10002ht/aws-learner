import { notFound } from "next/navigation";
import { courses, getCourse } from "@/data/courses";
import { lessonsOfCourse } from "@/data/lessons";
import { questionsInCourse } from "@/lib/questions";
import type { Course, CourseTrack } from "@/lib/types";

export function requireCourse(track: CourseTrack, segment: string) {
  const course = track === "aws"
    ? courses.find((item) => item.track === track && item.id.toLowerCase() === segment)
    : getCourse(segment);
  if (!course || course.track !== track) notFound();
  return course;
}

export function coursePageParams(track: CourseTrack, page: CoursePage = "overview") {
  return courses.filter((course) => course.track === track && includedOnPage(course, page))
    .map(({ id }) => track === "aws" ? { slug: id.toLowerCase() } : { courseId: id });
}

type CoursePage = "overview" | "practice" | "exam";

function includedOnPage(course: Course, page: CoursePage) {
  if (page === "overview") return true;
  if (course.status !== "available") return false;
  return page === "practice" ? questionsInCourse(course.id).length > 0 : course.kind !== "knowledge";
}

export function courseLessonParams(track: CourseTrack) {
  return courses.filter((course) => course.track === track).flatMap(({ id }) =>
    lessonsOfCourse(id).map(({ slug }) =>
      track === "aws" ? { slug: id.toLowerCase(), lessonSlug: slug } : { courseId: id, slug }
    )
  );
}
