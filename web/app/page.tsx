import { trackHomeHref } from "@/lib/routes";
import Link from "next/link";
import { courses } from "@/data/courses";
import CourseGrid from "@/components/course/CourseGrid";
import { SITE_NAME } from "@/lib/site";
import { lessonsOfCourse } from "@/data/lessons";
import { ArrowRight, Sprout, Cloud, Wrench, GraduationCap, Building2 } from "lucide-react";

export default function HomePage() {
  const awsCourses = courses.filter((course) => course.track === "aws");
  const awsLessons = awsCourses.reduce((total, course) => total + lessonsOfCourse(course.id).length, 0);
  return (
    <div className="space-y-12">
      <section className="pt-6 pb-2">
        <p className="text-sm font-semibold tracking-widest text-brand-500 uppercase mb-2">{SITE_NAME}</p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight max-w-2xl">
          Từ <span className="text-brand-500">chưa biết gì</span> đến <span className="text-brand-500">pro</span>.
        </h1>
        <p className="text-[var(--text-dim)] mt-3 max-w-2xl">
          Học từ nhập môn lập trình, nền tảng hệ thống đến kỹ thuật backend và thiết kế kiến trúc.
          Đọc bài theo lộ trình và luyện tập theo từng chủ đề.
        </p>
      </section>

      <Link href={trackHomeHref("aws")} className="card card-hover group flex items-center justify-between gap-4 p-6 sm:p-8">
        <div>
          <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl font-extrabold">
            <GraduationCap size={24} className="text-brand-500" />
            Học AWS
          </h2>
          <p className="mt-2 text-[var(--text-dim)]">Dựng và vận hành hệ thống trên AWS, sau đó luyện thi theo lộ trình chứng chỉ.</p>
          <p className="mt-3 text-sm font-semibold text-brand-500">{awsCourses.length} khoá · {awsLessons} bài học</p>
        </div>
        <ArrowRight size={20} className="shrink-0 text-brand-500" />
      </Link>

      {CATEGORIES.map(({ key, title, blurb, Icon }) => {
        const group = courses.filter((c) => c.track === "core" && c.category === key).sort((a, b) => a.order - b.order);
        if (!group.length) return null;
        return (
          <section key={key}>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-xl font-bold flex items-center gap-2.5">
                <Icon size={20} className="text-brand-500 shrink-0" />
                {title}
              </h2>
              <span className="text-sm text-[var(--text-dim)]">{group.length} khoá</span>
            </div>
            <p className="text-sm text-[var(--text-dim)] mb-4 pl-[30px]">{blurb}</p>
            <CourseGrid courses={group} />
          </section>
        );
      })}
    </div>
  );
}

const CATEGORIES: { key: string; title: string; blurb: string; Icon: typeof Sprout }[] = [
  { key: "starter", title: "Nhập môn", blurb: "Bắt đầu từ số 0 — chưa cần biết gì về tech.", Icon: Sprout },
  { key: "systems", title: "Nền tảng hệ thống & Cloud", blurb: "Hiểu bản chất hạ tầng, mạng, hệ phân tán và kỹ năng tay nghề kỹ sư.", Icon: Cloud },
  { key: "software", title: "Kỹ thuật phần mềm", blurb: "Tư duy thiết kế backend ở mức production.", Icon: Wrench },
  { key: "architecture", title: "Kiến trúc & Nâng cao", blurb: "Cầu nối lên Solutions Architect cao cấp / CTO.", Icon: Building2 },
];
