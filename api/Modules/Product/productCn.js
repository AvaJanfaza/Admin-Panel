import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Product from "./productMd.js";
import User from "../User/userMd.js";
import fs from "fs";
import { __dirname } from "../../app.js";
import ProductVariant from "../ProductVariant/productVariantMd.js";
import Comment from "../Comment/commentMd.js";
export const getAll = catchAsync(async (req, res, next) => {
  const condition =
    req?.role == "admin" || req.role == "superAdmin"
      ? {}
      : { isPublished: true };
  const features = new ApiFeatures(Product, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .search(["title"])
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "categoryIds", select: "title" },
      { path: "brandId", select: "title" },
      {
        path: "defaultProductVariantId",
        populate: {
          path: "variantId",
        },
      },
      { path: "variantIds" },
        { path: "seoId" },

    ]);
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Product, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "categoryIds" },
      { path: "brandId" },
      {
        path: "productVariantIds",
        populate: {
          path: "variantId",
        },
      },
      { path: "variantIds" },
        { path: "seoId" },

    ]);
  const result = await features.execute();
  let isBought = false;
  let isFavorite = false;
  let isRated = false;

  if (req.userId) {
    const user = await User.findById(req.userId);
    isBought = !!user.boughtProductIds?.find(
      (item) => item.toString() == req.params.id,
    );
    isFavorite = !!user.favoriteProductIds?.find(
      (item) => item.toString() == req.params.id,
    );
    isRated = !!user.ratedProductIds?.find(
      (item) => item.toString() == req.params.id,
    );
  }
  return res.status(200).json({ ...result, isBought, isFavorite, isRated });
});
export const create = catchAsync(async (req, res, next) => {
  const product = await Product.create(req.body);
  return res.status(201).json({
    success: true,
    message: "Product Created Successfully",
    data: product,
  });
});
export const update = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (req.body.images) {
    for (let img of product.images) {
      let remove = !req.body.images?.find((item) => item == img);
      if (remove) {
        if (fs.existsSync(`${__dirname}/Public/${img}`)) {
          fs.unlinkSync(`${__dirname}/Public/${img}`);
        }
      }
    }
  }
  if (req.body.videos) {
    for (let video of product.videos) {
      let remove = !req.body.videos?.find((item) => item == video);
      if (remove) {
        if (fs.existsSync(`${__dirname}/Public/${video}`)) {
          fs.unlinkSync(`${__dirname}/Public/${video}`);
        }
      }
    }
  }
  const newProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidator: true,
  });
  return res.status(201).json({
    success: true,
    message: "Product Updated Successfully",
    data: newProduct,
  });
});
export const remove = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (product.boughtCount > 0) {
    return next(
      new HandleERROR(
        "You can not delete this product because it has been Bought by some Users",
        400,
      ),
    );
  }
  for (let img of product.images) {
    if (fs.existsSync(`${__dirname}/Public/${img}`)) {
      fs.unlinkSync(`${__dirname}/Public/${img}`);
    }
  }
  for (let video of product.videos) {
    if (fs.existsSync(`${__dirname}/Public/${video}`)) {
      fs.unlinkSync(`${__dirname}/Public/${video}`);
    }
  }
  await Product.findByIdAndDelete(req.params.id);
  await Comment.deleteMany({ productId: req.params.id });
  await ProductVariant.deleteMany({ productId: req.params.id });
  return res.status(200).json({
    success: true,
    message: "Product deleted successfully"
  });
});
export const toggleFavorite = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.userId);
  const isExist = !!user.favoriteProductIds?.find(
    (item) => item.toString() == req.body.productId.toString(),
  );
  if (isExist) {
    await User.findByIdAndUpdate(req.userId, {
      $pull: { favoriteProductIds: req.body.productId },
    });
  } else {
    await User.findByIdAndUpdate(req.userId, {
      $push: { favoriteProductIds: req.body.productId },
    });
  }
  return res.status(200).json({
    success: true,
    message: `${isExist ? "remove from " : "add to"} Favorite Products`,
  });
});
export const getAllFavorite = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(User, req.query, req.role)
    .addManualFilters({ _id: req.userId })
    .filter()
    .sort()
    .limitFields("favoriteProductIds")
    .paginate()
    .populate({ path: "favoriteProductIds" });
  const result = await features.execute();
  return res.status(200).json(result);
});
