import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Product from "../Product/productMd.js";
import fs from "fs";
import Category from "./categoryMd.js";
import { __dirname } from "../../app.js";

export const getAll = catchAsync(async (req, res, next) => {
  const condition =
    req?.role == "admin" || req.role == "superAdmin"
      ? {}
      : { isPublished: true };
  const features = new ApiFeatures(Category, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .search(["title"])

    .sort()
    .limitFields()
    .paginate()
    .populate(["supCategoryId", "subCategoryIds"]);
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Category, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate(["supCategoryId", "subCategoryIds"]);
  const result = await features.execute();
  return res.status(200).json(result);
});
export const create = catchAsync(async (req, res, next) => {
  const category = await Category.create(req.body);
  const tasks = [];

  if (req.body.supCategoryId) {
    tasks.push(
      Category.findByIdAndUpdate(req.body.supCategoryId, {
        $addToSet: { subCategoryIds: category._id },
      }),
    );
  }

  if (Array.isArray(req.body.subCategoryIds) && req.body.subCategoryIds.length) {
    const subIds = req.body.subCategoryIds.map((id) => id.toString());
    tasks.push(
      Category.updateMany(
        { _id: { $in: subIds } },
        { $set: { supCategoryId: category._id } },
      ),
    );
  }

  if (tasks.length) {
    await Promise.all(tasks);
  }

  return res.status(201).json({
    success: true,
    message: "Category Created Successfully",
    data: category,
  });
});
export const update = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const category = await Category.findById(id);
  if (!category) {
    return next(new HandleERROR("Category not found", 404));
  }

  if (category?.image && req?.body?.image && category.image != req.body.image) {
    if (fs.existsSync(`${__dirname}/Public/${category.image}`)) {
      fs.unlinkSync(`${__dirname}/Public/${category.image}`);
    }
  }

  const oldParentId = category.supCategoryId?.toString();
  const newParentId = req.body.supCategoryId?.toString();
  const oldSubCategoryIds = category.subCategoryIds?.map((item) => item.toString()) || [];
  const newSubCategoryIds = Array.isArray(req.body.subCategoryIds)
    ? [...new Set(req.body.subCategoryIds.map((item) => item.toString()))]
    : oldSubCategoryIds;

  const addSubCategoryIds = newSubCategoryIds.filter((item) => !oldSubCategoryIds.includes(item));
  const removeSubCategoryIds = oldSubCategoryIds.filter((item) => !newSubCategoryIds.includes(item));

  const tasks = [];

  if (newParentId && newParentId !== oldParentId) {
    tasks.push(
      Category.findByIdAndUpdate(newParentId, {
        $addToSet: { subCategoryIds: category._id },
      }),
    );
  }

  if (oldParentId && oldParentId !== newParentId) {
    tasks.push(
      Category.findByIdAndUpdate(oldParentId, {
        $pull: { subCategoryIds: category._id },
      }),
    );
  }

  if (addSubCategoryIds.length) {
    tasks.push(
      Category.updateMany(
        { _id: { $in: addSubCategoryIds } },
        { $set: { supCategoryId: category._id } },
      ),
    );
  }

  if (removeSubCategoryIds.length) {
    tasks.push(
      Category.updateMany(
        { _id: { $in: removeSubCategoryIds }, supCategoryId: id },
        { $set: { supCategoryId: null } },
      ),
    );
  }

  if (tasks.length) await Promise.all(tasks);

  const newCategory = await Category.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidator: true,
  });
  return res.status(201).json({
    success: true,
    message: "Category updated Successfully",
    data: newCategory,
  });
});
export const remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const pr = await Product.findOne({ categoryIds: id });
  const childCategory = await Category.findOne(
    { supCategoryId: id },
  );
  if (pr || childCategory) {
    return next(
      new HandleERROR(
        "This category contains products or child categories",
        400,
      ),
    );
  }
  const category = await Category.findByIdAndDelete(id);
  if (category?.supCategoryId) {
    await Category.findByIdAndUpdate(category.supCategoryId, {
      $pull: { subCategoryIds: category._id },
    });
  }

  if (
    category.image &&
    fs.existsSync(`${__dirname}/Public/${category.image}`)
  ) {
    fs.unlinkSync(`${__dirname}/Public/${category.image}`);
  }
  return res.status(201).json({
    success: true,
    message: "category deleted Successfully",
  });
});
