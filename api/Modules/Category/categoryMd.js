import mongoose from "mongoose";
const categorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Category title is required"],
      trim: true,
      maxlength: [50, "Category title must be less than 50 characters"],
      unique: [true, "Category title must be unique"],
    },
    image: {
      type: String,
      default: "",
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    supCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    subCategoryIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Category",
        },
      ],
      default: [],
    },
    seoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seo",
      default: null,
    },
    slug: {
      type: String,
      trim: true,
      maxlength: [50, "Category slug must be less than 50 characters"],
      unique: [true, "Category slug must be unique"],
    },
  },
  { timestamps: true },
);
categorySchema.pre("save", function () {
  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");
  }
});

categorySchema.index({ title: 1 });
categorySchema.index({ slug: 1 });
categorySchema.index({ isPublished: 1 });
categorySchema.index({ supCategoryId: 1 });
categorySchema.index({ subCategoryIds: 1 });
categorySchema.index({ isPublished: 1, createdAt: -1 }); // For filtered & sorted queries

categorySchema.post("save", async function (doc) {
  try {
    const { syncSeo } = await import("../Seo/seoHelper.js");
    await syncSeo(doc, "Category");
  } catch (err) {
    console.error("Failed to sync SEO for Category:", err.message);
  }
});

categorySchema.post("findOneAndUpdate", async function (doc) {
  try {
    if (doc) {
      const { syncSeo } = await import("../Seo/seoHelper.js");
      await syncSeo(doc, "Category");
    }
  } catch (err) {
    console.error("Failed to sync SEO for Category in findOneAndUpdate:", err.message);
  }
});

categorySchema.post("findOneAndDelete", async function (doc) {
  try {
    if (doc) {
      const { deleteSeoForEntity } = await import("../Seo/seoHelper.js");
      await deleteSeoForEntity(doc._id, "Category");
    }
  } catch (err) {
    console.error("Failed to delete SEO for Category in findOneAndDelete:", err.message);
  }
});

const Category = mongoose.model("Category", categorySchema);
export default Category;
