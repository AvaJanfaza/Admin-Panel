import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
      maxlength: [100, "Blog title must be less than 100 characters"],
      unique: [true, "Blog title must be unique"],
    },
    description: {
      type: String,
      required: [true, "Blog description is required"],
      trim: true,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [300, "Blog summary must be less than 300 characters"],
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    seoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seo",
      default: null,
    },
    slug: {
      type: String,
      trim: true,
      maxlength: [100, "Blog slug must be less than 100 characters"],
      unique: [true, "Blog slug must be unique"],
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

blogSchema.pre("save", function () {
  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");
  }
});

// Indexes for Blog
blogSchema.index({ title: 1 });
blogSchema.index({ slug: 1 });
blogSchema.index({ isPublished: 1 });
blogSchema.index({ authorId: 1 });
blogSchema.index({ createdAt: -1 });
blogSchema.index({ isPublished: 1, createdAt: -1 });

blogSchema.post("save", async function (doc) {
  try {
    const { syncSeo } = await import("../Seo/seoHelper.js");
    await syncSeo(doc, "Blog");
  } catch (err) {
    console.error("Failed to sync SEO for Blog:", err.message);
  }
});

blogSchema.post("findOneAndUpdate", async function (doc) {
  try {
    if (doc) {
      const { syncSeo } = await import("../Seo/seoHelper.js");
      await syncSeo(doc, "Blog");
    }
  } catch (err) {
    console.error("Failed to sync SEO for Blog in findOneAndUpdate:", err.message);
  }
});

blogSchema.post("findOneAndDelete", async function (doc) {
  try {
    if (doc) {
      const { deleteSeoForEntity } = await import("../Seo/seoHelper.js");
      await deleteSeoForEntity(doc._id, "Blog");
    }
  } catch (err) {
    console.error("Failed to delete SEO for Blog in findOneAndDelete:", err.message);
  }
});

const Blog = mongoose.model("Blog", blogSchema);
export default Blog;
