import { ExternalLink } from "lucide-react";
import CourseGrid from "@/components/course/CourseGrid";
import { courses } from "@/data/courses";
import { AWS_SITE_NAME } from "@/lib/site";
import type { CourseId } from "@/lib/types";

const stages: { title: string; courseIds: CourseId[] }[] = [
  { title: "Bắt đầu với AWS thực chiến", courseIds: ["AWS-HUB"] },
  { title: "Chứng chỉ nền tảng", courseIds: ["CLF-C02"] },
  { title: "Thiết kế kiến trúc và phát triển ứng dụng", courseIds: ["SAA-C03", "DVA-C02"] },
  { title: "Vận hành và kiến trúc nâng cao", courseIds: ["SOA-C02", "SAP-C02"] },
];

export default function AwsHomePage() {
  const awsCourses = courses.filter((course) => course.track === "aws");

  return (
    <div className="space-y-10">
      <header className="pt-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-500">{AWS_SITE_NAME}</p>
        <h1 className="text-3xl font-extrabold sm:text-5xl">Lộ trình học AWS</h1>
        <p className="mt-3 max-w-2xl text-[var(--text-dim)]">
          Học cách dựng và vận hành hệ thống trước, sau đó chọn chứng chỉ phù hợp với công việc của bạn.
        </p>
      </header>

      {stages.map(({ title, courseIds }) => (
        <section key={title}>
          <h2 className="mb-4 text-xl font-bold">{title}</h2>
          <CourseGrid courses={awsCourses.filter((course) => courseIds.includes(course.id))} />
        </section>
      ))}

      <section className="card p-6">
        <a href="https://github.com/dan10002ht/aws-learner/blob/main/labs/README.md" className="inline-flex items-center gap-2 font-bold text-brand-500 hover:underline">
          Lab AWS <ExternalLink size={16} />
        </a>
        <p className="mt-1 text-sm text-[var(--text-dim)]">Thực hành các bài lab SAA-C03 với LocalStack trên máy cá nhân.</p>
      </section>
    </div>
  );
}
