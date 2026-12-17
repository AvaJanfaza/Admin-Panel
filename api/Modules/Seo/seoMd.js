import mongoose from "mongoose";

const alternateUrlSchema = new mongoose.Schema(
  {
    lang: {
      type: String,
      required: [true, "Alternate URL language is required"],
      trim: true,
      maxlength: [10, "Language code must be less than 10 characters"],
    },
    url: {
      type: String,
      required: [true, "Alternate URL is required"],
      trim: true,
    },
  },
  { _id: false },
);

const metaTagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Meta tag name is required"],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Meta tag content is required"],
      trim: true,
    },
  },
  { _id: false },
);

const openGraphSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: [120, "OG title must be less than 120 characters"],
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, "OG description must be less than 200 characters"],
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    url: {
      type: String,
      trim: true,
      default: "",
    },
    siteName: {
      type: String,
      trim: true,
      default: "",
    },
    locale: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const twitterSchema = new mongoose.Schema(
  {
    card: {
      type: String,
      trim: true,
      enum: ["summary", "summary_large_image", "app", "player"],
      default: "summary",
    },
    title: {
      type: String,
      trim: true,
      maxlength: [120, "Twitter title must be less than 120 characters"],
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, "Twitter description must be less than 200 characters"],
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    site: {
      type: String,
      trim: true,
      default: "",
    },
    creator: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const seoSchema = new mongoose.Schema(
  {
    path: {
      type: String,
      required: [true, "SEO path is required"],
      trim: true,
      unique: [true, "SEO path must be unique"],
    },
    title: {
      type: String,
      required: [true, "SEO title is required"],
      trim: true,
      maxlength: [120, "SEO title must be less than 120 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [160, "SEO description must be less than 160 characters"],
      default: "",
    },
    keywords: {
      type: [String],
      default: [],
    },
    canonicalUrl: {
      type: String,
      trim: true,
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    type: {
      type: String,
      trim: true,
      default: "website",
    },
    metaRobots: {
      type: String,
      enum: [
        "index,follow",
        "noindex,follow",
        "index,nofollow",
        "noindex,nofollow",
        "none",
        "noarchive",
      ],
      default: "index,follow",
    },
    openGraph: {
      type: openGraphSchema,
      default: () => ({}),
    },
    twitter: {
      type: twitterSchema,
      default: () => ({}),
    },
    alternateUrls: {
      type: [alternateUrlSchema],
      default: [],
    },
    additionalMetaTags: {
      type: [metaTagSchema],
      default: [],
    },
    structuredData: {
      type: String,
      trim: true,
      default: "",
    },
    referenceType: {
      type: String,
      trim: true,
      enum: ["Product", "Category", "Brand", "Blog", "Custom"],
      default: "Custom",
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    priority: {
      type: Number,
      min: [0, "Priority must be at least 0"],
      max: [1, "Priority must be at most 1"],
      default: 0.5,
    },
    changefreq: {
      type: String,
      enum: [
        "always",
        "hourly",
        "daily",
        "weekly",
        "monthly",
        "yearly",
        "never",
      ],
      default: "weekly",
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    lastReviewedAt: {
      type: Date,
      default: null,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

seoSchema.index({ path: 1 }, { unique: true });
seoSchema.index({ isPublished: 1 });
seoSchema.index({ referenceType: 1, referenceId: 1 });
seoSchema.index({ updatedAt: -1 });

const Seo = mongoose.model("Seo", seoSchema);
export default Seo;
