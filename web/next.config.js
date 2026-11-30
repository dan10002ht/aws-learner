const awsCourseIds = ["AWS-HUB", "CLF-C02", "SAA-C03", "DVA-C02", "SOA-C02", "SAP-C02"];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return awsCourseIds.map((id) => ({
      source: `/courses/${id}/:path*`,
      destination: `/aws/${id.toLowerCase()}/:path*`,
      statusCode: 301,
    }));
  },
};

module.exports = nextConfig;
