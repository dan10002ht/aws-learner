import type { Metadata } from "next";
import { AWS_SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: AWS_SITE_NAME,
  description: "Học dựng và vận hành hệ thống trên AWS, sau đó luyện thi theo lộ trình chứng chỉ.",
};

export default function AwsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
