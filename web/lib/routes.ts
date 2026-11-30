import { getCourse } from "@/data/courses";
import { AWS_BASE } from "@/lib/site";
import type { CourseTrack } from "@/lib/types";

export function trackHomeHref(track?: CourseTrack) {
  return track === "aws" ? AWS_BASE : "/";
}

export function historyHref(track?: CourseTrack) {
  return track === "aws" ? `${AWS_BASE}/history` : "/history";
}

export function reviewHref(track?: CourseTrack) {
  return track === "aws" ? `${AWS_BASE}/review` : "/wrong-answers";
}

export function courseHref(courseId: string) {
  return getCourse(courseId)?.track === "aws"
    ? `${AWS_BASE}/${courseId.toLowerCase()}`
    : `/courses/${encodeURIComponent(courseId)}`;
}

export function lessonHref(courseId: string, slug: string) {
  return `${courseHref(courseId)}/learn/${encodeURIComponent(slug)}`;
}

export function practiceHref(courseId: string, setKey?: string) {
  return activityHref(courseId, "practice", setKey);
}

export function examHref(courseId: string, setKey?: string) {
  return activityHref(courseId, "exam", setKey);
}

function activityHref(courseId: string, mode: "practice" | "exam", setKey?: string) {
  const base = `${courseHref(courseId)}/${mode}`;
  return setKey === undefined ? base : `${base}/${encodeURIComponent(setKey)}`;
}
