import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Brand from "../Brand/brandMd.js";
import Product from "../Product/productMd.js";
import Category from "../Category/categoryMd.js";
export const search = catchAsync(async (req, res, next) => {
  const condition =
    req?.role == "admin" || req.role == "superAdmin"
      ? {}
      : { isPublished: true };
  const featuresCat = new ApiFeatures(Category, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .search(["title"])
    .sort()
    .limitFields()
    .paginate()
    .populate("supCategoryId");
  const categories = await featuresCat.execute();
  const featuresBrand = new ApiFeatures(Brand, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .search(["title"])
    .sort()
    .limitFields()
    .paginate()
    .populate();
  const brands = await featuresBrand.execute();
  const featuresProduct = new ApiFeatures(Product, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .search(["title"])
    .sort()
    .limitFields()
    .paginate()
    .populate();
  const products = await featuresProduct.execute();
  if (products.count == 0 && brands.count == 0 && categories.count == 0) {
    return next(
      new HandleERROR("Product , Category and Brand with this Not Found", 404),
    );
  }
  return res.status(200).json({
    success: true,
    data: {
      products,
      brands,
      categories,
    },
  });
});
