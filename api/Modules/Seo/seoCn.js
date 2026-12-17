import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Seo from "./seoMd.js";

export const getAll = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Seo, req.query, req.role)
    .addManualFilters({})
    .filter()
    .search(["title", "description", "keywords", "path"])
    .sort()
    .limitFields()
    .paginate();

  const result = await features.execute();
  return res.status(200).json(result);
});

export const getOne = catchAsync(async (req, res, next) => {
  const seo = await Seo.findById(req.params.id);
  if (!seo) {
    return next(new HandleERROR("SEO record not found", 404));
  }
  return res.status(200).json(seo);
});

export const getByPath = catchAsync(async (req, res, next) => {
  const seo = await Seo.findOne({ path: req.query.path, isPublished: true });
  if (!seo) {
    return next(new HandleERROR("SEO metadata not found for this path", 404));
  }
  return res.status(200).json(seo);
});

export const create = catchAsync(async (req, res, next) => {
  const seo = await Seo.create(req.body);
  return res.status(201).json({
    success: true,
    message: "SEO metadata created successfully",
    data: seo,
  });
});

export const update = catchAsync(async (req, res, next) => {
  const seo = await Seo.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!seo) {
    return next(new HandleERROR("SEO record not found", 404));
  }
  return res.status(200).json({
    success: true,
    message: "SEO metadata updated successfully",
    data: seo,
  });
});

export const remove = catchAsync(async (req, res, next) => {
  const seo = await Seo.findByIdAndDelete(req.params.id);
  if (!seo) {
    return next(new HandleERROR("SEO record not found", 404));
  }
  return res.status(200).json({
    success: true,
    message: "SEO metadata deleted successfully",
  });
});
