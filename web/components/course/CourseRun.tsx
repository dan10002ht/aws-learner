import { notFound } from "next/navigation";
import Runner from "@/components/Runner";
import { getSet } from "@/data/sets";
import type { CourseId, Mode } from "@/lib/types";

export default function CourseRun({ courseId, setKey, mode }: { courseId: CourseId; setKey: string; mode: Mode }) {
  let key: string;
  try {
    key = decodeURIComponent(setKey);
  } catch {
    notFound();
  }

  if (getSet(key)?.courseId !== courseId) notFound();
  return <Runner setKey={key} mode={mode} />;
}
