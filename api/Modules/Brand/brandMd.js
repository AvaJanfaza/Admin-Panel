import mongoose from "mongoose";
const brandSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Brand title is required"],
      trim: true,
      maxlength: [50, "Brand title must be less than 50 characters"],
      unique: [true, "Brand title must be unique"],
    },
    image: {
      type: String,
      default: "",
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
      maxlength: [50, "Brand slug must be less than 50 characters"],
      unique: [true, "Brand slug must be unique"],
    }
  },
  { timestamps: true },
);
brandSchema.pre("save", function () {
  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");
  }

});

// Indexes for Brand
brandSchema.index({ title: 1 });
brandSchema.index({ slug: 1 });
brandSchema.index({ isPublished: 1 });
brandSchema.index({ isPublished: 1, createdAt: -1 }); // For filtered & sorted queries

brandSchema.post("save", async function (doc) {
  try {
    const { syncSeo } = await import("../Seo/seoHelper.js");
    await syncSeo(doc, "Brand");
  } catch (err) {
    console.error("Failed to sync SEO for Brand:", err.message);
  }
});

brandSchema.post("findOneAndUpdate", async function (doc) {
  try {
    if (doc) {
      const { syncSeo } = await import("../Seo/seoHelper.js");
      await syncSeo(doc, "Brand");
    }
  } catch (err) {
    console.error("Failed to sync SEO for Brand in findOneAndUpdate:", err.message);
  }
});

brandSchema.post("findOneAndDelete", async function (doc) {
  try {
    if (doc) {
      const { deleteSeoForEntity } = await import("../Seo/seoHelper.js");
      await deleteSeoForEntity(doc._id, "Brand");
    }
  } catch (err) {
    console.error("Failed to delete SEO for Brand in findOneAndDelete:", err.message);
  }
});

const Brand = mongoose.model("Brand", brandSchema);
export default Brand;
