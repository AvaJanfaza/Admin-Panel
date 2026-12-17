import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import ProductVariant from "./productVariantMd.js";
import Product from "../Product/productMd.js";
export const getAll = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(ProductVariant, req.query, req.role)
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([{ path: "variantId" }, { path: "productId" }]);
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(ProductVariant, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([{ path: "variantId" }, { path: "productId" }]);
  const result = await features.execute();
  return res.status(200).json(result);
});
const updateProduct = async (productVariant, type = "update") => {
  try {
    const product = await Product.findById(productVariant.productId);
    const productVariants = await ProductVariant.find({
      productId: product._id,
    });
    if (type == "remove") {
      product.productVariantIds = product.productVariantIds
        .map(String)
        .filter((item) => item != productVariant._id.toString());
      product.variantIds = [
        ...new Set(productVariants.map((item) => item.variantId.toString())),
      ];
    } else {
      product.variantIds = [
        ...new Set([
          ...product.variantIds.map(String),
          productVariant.variantId.toString(),
        ]),
      ];
      product.productVariantIds = [
        ...new Set([
          ...product.productVariantIds.map(String),
          productVariant._id.toString(),
        ]),
      ];
    }
    let maxDiscount = 0;
    let minPrice = null;
    let maxPrice = 0;
    let defaultProductVariantId = null;
    let inStock = false;
    for (let prv of productVariants) {
      if (prv.quantity == 0) {
        continue;
      }
      inStock = true;
      if (minPrice == null) {
        minPrice = prv.finalPrice;
        defaultProductVariantId = prv._id;
      }
      if (prv.finalPrice < minPrice) {
        minPrice = prv.finalPrice;
        defaultProductVariantId = prv._id;
      }
      maxPrice = maxPrice > prv.finalPrice ? maxPrice : prv.finalPrice;
      maxDiscount =
        maxDiscount > prv.discountPercent ? maxDiscount : prv.discountPercent;
    }
    product.defaultProductVariantId = defaultProductVariantId;
    product.minPrice = minPrice || 0;
    product.maxPrice = maxPrice;
    product.maxDiscountPercent = maxDiscount;
    product.inStock = inStock;
    await product.save();
    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
};
export const create = catchAsync(async (req, res, next) => {
  const productVariant = await ProductVariant.create(req.body);
  const resultUpdate = await updateProduct(productVariant);
  if (!resultUpdate.success) {
    await ProductVariant.findByIdAndDelete(productVariant._id);
    return res.status(400).json(resultUpdate);
  }
  return res.status(201).json({
    success: true,
    message: "product variant created Successfully",
    data: productVariant,
  });
});
export const update = catchAsync(async (req, res, next) => {
  const productVariant = await ProductVariant.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true },
  );
  const resultUpdate = await updateProduct(productVariant);
  if (!resultUpdate.success) {
    return res.status(400).json(resultUpdate);
  }
  return res.status(201).json({
    success: true,
    message: "product variant Updated Successfully",
    data: productVariant,
  });
});
export const remove = catchAsync(async (req, res, next) => {
  const productVariant = await ProductVariant.findById(req.params.id);
  if (productVariant.boughtCount > 0) {
    return next(new HandleERROR("You Can not delete this prv", 400));
  }

  await ProductVariant.findByIdAndDelete(req.params.id);
  const resultUpdate = await updateProduct(productVariant, "remove");
  if (!resultUpdate.success) {
    return res.status(400).json(resultUpdate);
  }
  return res.status(200).json({
    success: true,
    message: "product variant Deleted Successfully",
  });
});
