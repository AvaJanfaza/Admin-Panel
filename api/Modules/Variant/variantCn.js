import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Variant from "./variantMd.js";
import ProductVariant from "../ProductVariant/productVariantMd.js";
export const getAll = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Variant, req.query, req.role)
    .filter()
    .search(['value'])
    .sort()
    .limitFields()
    .paginate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Variant, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const create = catchAsync(async (req, res, next) => {
  const variant = await Variant.create(req.body);
  return res.status(201).json({
    success: true,
    data: variant,
    message: "Variant Created Successfully",
  });
});
export const update = catchAsync(async (req, res, next) => {
  const variant = await Variant.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidator: true,
  });
  return res.status(201).json({
    success: true,
    data: variant,
    message: "Variant Updated Successfully",
  });
});
export const remove = catchAsync(async (req, res, next) => {
  const prv = await ProductVariant.findOne({ variantId: req.params.id });
  if (prv) {
    return next(
      new HandleERROR(
        "this Variant Contains some Products , can not be deleted",
        400,
      ),
    );
  }
 await Variant.findByIdAndDelete(req.params.id);
  return res.status(201).json({
    success: true,
    message: "Variant removed Successfully",
  });
});
