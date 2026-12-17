import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Brand from "./brandMd.js";
import Product from "../Product/productMd.js";
import fs from "fs";
import { __dirname } from "../../app.js";

export const getAll = catchAsync(async (req, res, next) => {
  const condition =
    req?.role == "admin" || req.role == "superAdmin"
      ? {}
      : { isPublished: true };
  const features = new ApiFeatures(Brand, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .search(["title"])
    .sort()
    .limitFields()
    .paginate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Brand, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const create = catchAsync(async (req, res, next) => {
  const brand = await Brand.create(req.body);
  return res.status(201).json({
    success: true,
    message: "Brand Created Successfully",
    data: brand,
  });
});
export const update = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const brand = await Brand.findById(id);
  if (brand?.image && req?.body?.image && brand.image != req.body.image) {
    if (fs.existsSync(`${__dirname}/Public/${brand.image}`)) {
      fs.unlinkSync(`${__dirname}/Public/${brand.image}`);
    }
  }
  const newBrand = await Brand.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidator: true,
  });
  return res.status(201).json({
    success: true,
    message: "Brand updated Successfully",
    data: newBrand,
  });
});
export const remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const pr = await Product.find({ brandId: id });
  if (pr.length > 0) {
    return next(new HandleERROR("this Brand Contains some Products", 400));
  }
  const brand = await Brand.findByIdAndDelete(id);
  if (brand.image && fs.existsSync(`${__dirname}/Public/${brand.image}`)) {
    fs.unlinkSync(`${__dirname}/Public/${brand.image}`);
  }
  return res.status(201).json({
    success: true,
    message: "Brand deleted Successfully",
  });
});
