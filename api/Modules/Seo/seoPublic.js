import Product from "../Product/productMd.js";
import Category from "../Category/categoryMd.js";
import Brand from "../Brand/brandMd.js";
import Blog from "../Blog/blogMd.js";
import Seo from "./seoMd.js";

const normalizeBaseUrl = (url) => url.replace(/\/+$/, "");
const normalizePath = (baseUrl, value) => {
  const url = String(value || "").trim();
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url.replace(/\/+$/, "");
  }
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${normalizeBaseUrl(baseUrl)}${path.replace(/\/+$|\/+/g, "/")}`;
};

const formatUrlEntry = ({ loc, lastmod, priority, changefreq, alternateUrls = [] }) => {
  const links = alternateUrls
    .filter((item) => item.lang && item.url)
    .map(
      (item) =>
        `    <xhtml:link rel="alternate" hreflang="${item.lang}" href="${item.url}" />`,
    )
    .join("\n");

  return `  <url>\n    <loc>${loc}</loc>\n${lastmod ? `    <lastmod>${new Date(lastmod).toISOString()}</lastmod>\n` : ""}    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>${links ? `\n${links}` : ""}\n  </url>`;
};

const buildUrlSet = (urls, hasAlternate) => {
  const xmlns = hasAlternate
    ? 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"'
    : 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${xmlns}>\n${urls.join("\n")}\n</urlset>`;
};

export const getRobots = async (req, res) => {
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
  const hostHeader = normalizeBaseUrl(baseUrl).replace(/^https?:\/\//, "");
  const lines = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /api-docs/",
    "Disallow: /upload/",
    "",
    `Host: ${hostHeader}`,
    `Sitemap: ${normalizePath(baseUrl, "/sitemap.xml")}`,
  ];

  res.type("text/plain").send(lines.join("\n"));
};

export const getSitemap = async (req, res, next) => {
  try {
    const rawBaseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
    const baseUrl = normalizeBaseUrl(rawBaseUrl);
    const rootUrl = `${baseUrl}/`;

    const [seoEntries, products, categories, brands, blogs] = await Promise.all([
      Seo.find({ isPublished: true })
        .select("path updatedAt publishedAt priority changefreq alternateUrls")
        .lean(),
      Product.find({ isPublished: true }).select("slug updatedAt").lean(),
      Category.find({ isPublished: true }).select("slug updatedAt").lean(),
      Brand.find({ isPublished: true }).select("slug updatedAt").lean(),
      Blog.find({ isPublished: true }).select("slug updatedAt").lean(),
    ]);

    const entries = [];
    const seen = new Set();

    const addUrl = (entry) => {
      if (!entry.loc) return;
      const normalized = entry.loc.replace(/\/+$/, "");
      if (seen.has(normalized)) return;
      seen.add(normalized);
      entries.push(formatUrlEntry(entry));
    };

    addUrl({
      loc: rootUrl,
      lastmod: new Date().toISOString(),
      priority: 1.0,
      changefreq: "daily",
    });

    seoEntries.forEach((item) => {
      const loc = normalizePath(baseUrl, item.path);
      addUrl({
        loc,
        lastmod: item.updatedAt || item.publishedAt,
        priority: item.priority ?? 0.5,
        changefreq: item.changefreq || "weekly",
        alternateUrls: Array.isArray(item.alternateUrls) ? item.alternateUrls : [],
      });
    });

    products.forEach((product) => {
      if (!product.slug) return;
      addUrl({
        loc: `${baseUrl}/product/${product.slug}`,
        lastmod: product.updatedAt,
        priority: 0.8,
        changefreq: "weekly",
      });
    });

    categories.forEach((category) => {
      if (!category.slug) return;
      addUrl({
        loc: `${baseUrl}/category/${category.slug}`,
        lastmod: category.updatedAt,
        priority: 0.7,
        changefreq: "weekly",
      });
    });

    brands.forEach((brand) => {
      if (!brand.slug) return;
      addUrl({
        loc: `${baseUrl}/brand/${brand.slug}`,
        lastmod: brand.updatedAt,
        priority: 0.6,
        changefreq: "weekly",
      });
    });

    blogs.forEach((blog) => {
      if (!blog.slug) return;
      addUrl({
        loc: `${baseUrl}/blog/${blog.slug}`,
        lastmod: blog.updatedAt,
        priority: 0.6,
        changefreq: "weekly",
      });
    });

    const xml = buildUrlSet(entries, seoEntries.some((item) => item.alternateUrls?.length));
    res.type("application/xml").send(xml);
  } catch (error) {
    next(error);
  }
};
