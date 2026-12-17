import mongoose from "mongoose";
const informationSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, "Information key is required"],
    },
    value: {
      type: String,
      required: [true, "Information value is required"],
    },
  },
  { _id: false },
);
const productSchema = new mongoose.Schema(
  {
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
      required: [true, "Brand ID is required"],
    },
    categoryIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Category",
        },
      ],
      required: [true, "At least one category ID is required"],
    },
    defaultProductVariantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductVariant",
      default: null,
    },
    inDetailReview:{
        type:String,
        default:''
    },
    productVariantIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ProductVariant",
        },
      ],
      default: [],
    },
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
      maxlength: [100, "Product title must be less than 100 characters"],
      unique: [true, "Product title must be unique"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },
    variantIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Variant",
        },
      ],
      default: [],
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: [0, "Rating count must be at least 0"],
    },
    ratingAvg: {
      type: Number,
      default: 0,
      min: [0, "Rating average must be at least 0"],
      max: [5, "Rating average must be at most 5"],
    },
    boughtCount: {
      type: Number,
      default: 0,
    },
    information: {
      type: [informationSchema],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    videos: {
      type: [String],
      default: [],
    },
    minPrice: {
      type: Number,
      default: 0,
      min: [0, "Minimum price must be at least 0"],
    },
    maxPrice: {
      type: Number,
      default: 0,
      min: [0, "Maximum price must be at least 0"],
    },
    maxDiscountPercent: {
      type: Number,
      default: 0,
      min: [0, "Minimum discount percent must be at least 0"],
      max: [100, "Minimum discount percent must be at most 100"],
    },
    isPublished:{
        type:Boolean,
        default:true
    },
    seoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seo",
      default: null,
    },
    slug: {
      type: String,
      trim: true,
      maxlength: [50, "Product slug must be less than 50 characters"],
      unique: [true, "Product slug must be unique"],
    },
    inStock:{
      type:Boolean,
      default:false
    }
  },
  { timestamps: true },
);
productSchema.pre("save", function () {
  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");
  }
});

// Indexes for Product
productSchema.index({ title: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ brandId: 1 });
productSchema.index({ categoryIds: 1 });
productSchema.index({ isPublished: 1 });
productSchema.index({ ratingAvg: -1 });
productSchema.index({ ratingCount: -1 });
productSchema.index({ boughtCount: -1 });
productSchema.index({ minPrice: 1, maxPrice: 1 });
productSchema.index({ maxDiscountPercent: -1 });
productSchema.index({ inStock: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ updatedAt: -1 });
// Composite indexes for common filter + sort combinations
productSchema.index({ isPublished: 1, createdAt: -1 });
productSchema.index({ isPublished: 1, ratingAvg: -1 });
productSchema.index({ isPublished: 1, boughtCount: -1 });
productSchema.index({ brandId: 1, isPublished: 1 });
productSchema.index({ categoryIds: 1, isPublished: 1 });

productSchema.post("save", async function (doc) {
  try {
    const { syncSeo } = await import("../Seo/seoHelper.js");
    await syncSeo(doc, "Product");
  } catch (err) {
    console.error("Failed to sync SEO for Product:", err.message);
  }
});

productSchema.post("findOneAndUpdate", async function (doc) {
  try {
    if (doc) {
      const { syncSeo } = await import("../Seo/seoHelper.js");
      await syncSeo(doc, "Product");
    }
  } catch (err) {
    console.error("Failed to sync SEO for Product in findOneAndUpdate:", err.message);
  }
});

productSchema.post("findOneAndDelete", async function (doc) {
  try {
    if (doc) {
      const { deleteSeoForEntity } = await import("../Seo/seoHelper.js");
      await deleteSeoForEntity(doc._id, "Product");
    }
  } catch (err) {
    console.error("Failed to delete SEO for Product in findOneAndDelete:", err.message);
  }
});

const Product = mongoose.model("Product", productSchema);
export default Product;