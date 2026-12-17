import mongoose from "mongoose";
const productVariantSchema = new mongoose.Schema(
  {
    quantity: {
      type: Number,
      required: [true, "quantity is required"],
      min: [0, "minimum of quantity is 0"],
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "productId is required"],
    },
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Variant",
      required: [true, "variantId is required"],
    },
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [0, "minimum of price is 0"],
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: [0, "minimum of discount percent is 0"],
      max: [100, "maximum of discount percent is 100"],
    },
    finalPrice: {
      type: Number,
    },
    boughtCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);
productVariantSchema.pre("save", function () {
    if (this.isModified("price") || this.isModified("discountPercent")) {
        this.finalPrice = Number(
            (this.price * (1 - this.discountPercent / 100)).toFixed(2)
        );
    }
});
productVariantSchema.pre("findOneAndUpdate", async function(){

        const update = this.getUpdate();
        const currentDoc = await this.model.findOne(this.getQuery());
        
        if (!currentDoc) {
            return next(new Error("Product variant not found"));
        }
        
        const price = update.price ?? currentDoc.price;
        const discount = update.discountPercent ?? currentDoc.discountPercent;

        update.finalPrice = Number(
            (price * (1 - discount/100)).toFixed(2)
        );


});

// Indexes for ProductVariant
productVariantSchema.index({ productId: 1 });
productVariantSchema.index({ variantId: 1 });
productVariantSchema.index({ price: 1 });
productVariantSchema.index({ finalPrice: 1 });
productVariantSchema.index({ discountPercent: -1 });
productVariantSchema.index({ boughtCount: -1 });
productVariantSchema.index({ productId: 1, variantId: 1 });

const ProductVariant = mongoose.model("ProductVariant", productVariantSchema);
export default ProductVariant;
