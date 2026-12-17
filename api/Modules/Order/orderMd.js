import mongoose from "mongoose";
import DiscountCode from "../DiscountCode/discountMd.js";

const calculateOrderPrices = async (order) => {
  let totalPrice = 0;
  let finalPrice = 0;
  const items = order.items || [];
  for (const item of items) {
    const price = item.productVariantId?.price || 0;
    const final = item.productVariantId?.finalPrice || 0;
    const qty = item.cartQuantity || 0;

    totalPrice += price * qty;
    finalPrice += final * qty;
  }

  order.totalPrice = Number(totalPrice.toFixed(2));
  order.finalPrice = Number(finalPrice.toFixed(2));

  order.finalPriceAfterDiscount = order.finalPrice;
  order.freeShipping = false;

  if (order.discountCodeId) {

    const discountCode = await DiscountCode.findById(order.discountCodeId);

    if (!discountCode) return;

    if (discountCode.type === "percentage") {

      order.finalPriceAfterDiscount = Number(
        (
          order.finalPrice *
          (1 - discountCode.value / 100)
        ).toFixed(2)
      );

    } else if (discountCode.type === "fixed") {

      order.finalPriceAfterDiscount = Math.max(
        0,
        Number(
          (order.finalPrice - discountCode.value).toFixed(2)
        )
      );
    }

    order.freeShipping = !!discountCode.freeShipping;
  }
};
const itemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, "product is required"],
    },
    productVariantId: {
      type: Object,
      required: [true, "product Variant is required"],
    },
    categoryIds: {
      type: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category ID is required']
      }]
    },
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: [true, "brand is required"],
    },
    cartQuantity: {
      type: Number,
      required: [true, "quantity is required"],
      min: [1, "minimum quantity is 1"],
    },
  },
  { _id: false },
);
const stockIssueItem = new mongoose.Schema({
  productVariantId: {
    type: Object,
    required: [true, "product Variant is required"],
  },
  cartQuantity: {
    type: Number,
    required: [true, "quantity is required"],
    min: [1, "minimum quantity is 1"],
  },
  sufficientQuantity: {
    type: Number,
    required: [true, "quantity is required"],

  }
}, { _id: false })
const orderSchema = new mongoose.Schema(
  {
    items: {
      type: [itemSchema],
      required: [true, "items is required"],
    },
    totalPrice: {
      type: Number,
    },
    finalPrice: {
      type: Number,
    },
    finalPriceAfterDiscount: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["pending", "failed", "success", "stockIssue"],
      default: "pending",
    },
    stockIssueItems: {
      type: [stockIssueItem],
      default: []
    },
    paymentPrice: {
      type: Number,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "userId is required"],
    },
    authority: {
      type: String,
    },
    orderDeliveryStatus: {
      type: String,
      enum: ["processing", "pending", "shipped", "delivered", "cancel"],
      default: "pending",
    },
    discountCodeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DiscountCode",
    },
    freeShipping: {
      type: Boolean,
      default: false,
    },
    address: {
      type: Object,
      required: [true, "address is required"],
    },
    refId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);
orderSchema.pre("validate", async function () {
    await calculateOrderPrices(this);
});
orderSchema.pre("findOneAndUpdate", async function () {
    const update = this.getUpdate();
    const updateData = update.$set || update;

    const currentOrder = await this.model.findOne(this.getQuery());
    if (!currentOrder) {
      throw new Error("Order not found");
    }

    const order = {
      items: updateData.items ?? currentOrder.items,
      discountCodeId: updateData.discountCodeId ?? currentOrder.discountCodeId
    };

    await calculateOrderPrices(order);

    this.set({
      totalPrice: order.totalPrice,
      finalPrice: order.finalPrice,
      finalPriceAfterDiscount: order.finalPriceAfterDiscount,
      freeShipping: order.freeShipping
    });
});

orderSchema.index({ userId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderDeliveryStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ updatedAt: -1 });
orderSchema.index({ discountCodeId: 1 });
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ userId: 1, status: 1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ orderDeliveryStatus: 1, createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);
export default Order;
