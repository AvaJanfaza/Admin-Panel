import { catchAsync } from "vanta-api";
import Order from "../Order/orderMd.js";
import User from "../User/userMd.js";
import Product from "../Product/productMd.js";
import ProductVariant from "../ProductVariant/productVariantMd.js";
import Category from "../Category/categoryMd.js";
import Brand from "../Brand/brandMd.js";
import Comment from "../Comment/commentMd.js";
import DiscountCode from "../DiscountCode/discountMd.js";
import Slider from "../Slider/sliderMd.js";
import Cart from "../Cart/cartMd.js";
import Address from "../Address/addressMd.js";

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const buildDateMatch = (startDate, endDate) => {
  const match = { status: "success" };
  const createdAt = {};
  const start = parseDate(startDate);
  const end = parseDate(endDate);

  if (start) createdAt.$gte = start;
  if (end) createdAt.$lte = end;
  if (Object.keys(createdAt).length) match.createdAt = createdAt;

  return match;
};

const buildDateOnlyMatch = (startDate, endDate) => {
  const match = {};
  const createdAt = {};
  const start = parseDate(startDate);
  const end = parseDate(endDate);

  if (start) createdAt.$gte = start;
  if (end) createdAt.$lte = end;
  if (Object.keys(createdAt).length) match.createdAt = createdAt;

  return match;
};

const getPagination = (page, limit) => {
  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageLimit = Math.max(Math.min(Number(limit) || 10, 100), 1);
  return { skip: (pageNumber - 1) * pageLimit, limit: pageLimit };
};

export const userMostBoughtCount = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$userId",
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { orderCount: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
  ]);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const userMostAmount = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$userId",
        totalAmount: { $sum: "$finalPriceAfterDiscount" },
      },
    },
    { $sort: { totalAmount: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
  ]);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const categoryMostSellCount = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    { $unwind: "$items" },
    { $unwind: "$items.categoryIds" },
    {
      $group: {
        _id: "$items.categoryIds",
        totalCount: { $sum: "$items.cartQuantity" },
        revenue: { $sum: { $multiply: ["$items.cartQuantity", "$items.productVariantId.finalPrice"] } }
      },
    },
    { $sort: { totalCount: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
  ]);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const dashboardSummary = catchAsync(async (req, res, next) => {
  const { startDate, endDate } = req.query;
  const match = buildDateMatch(startDate, endDate);
  const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    activeUsers,
    newUsersLast7Days,
    totalProducts,
    publishedProducts,
    outOfStockProducts,
    totalOrders,
    successOrders,
    pendingOrders,
    failedOrders,
    stockIssueOrders,
    totalCategories,
    publishedCategories,
    totalBrands,
    publishedBrands,
    totalComments,
    publishedComments,
    totalDiscountCodes,
    activeDiscountCodes,
    totalSliders,
    publishedSliders,
    totalAddresses,
    totalCarts,
    cartsWithItems,
    revenueResult,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ createdAt: { $gte: last7Days } }),
    Product.countDocuments(),
    Product.countDocuments({ isPublished: true }),
    Product.countDocuments({ inStock: false }),
    Order.countDocuments(),
    Order.countDocuments({ status: "success" }),
    Order.countDocuments({ status: "pending" }),
    Order.countDocuments({ status: "failed" }),
    Order.countDocuments({ status: "stockIssue" }),
    Category.countDocuments(),
    Category.countDocuments({ isPublished: true }),
    Brand.countDocuments(),
    Brand.countDocuments({ isPublished: true }),
    Comment.countDocuments(),
    Comment.countDocuments({ isPublished: true }),
    DiscountCode.countDocuments(),
    DiscountCode.countDocuments({ isPublished: true }),
    Slider.countDocuments(),
    Slider.countDocuments({ isPublished: true }),
    Address.countDocuments(),
    Cart.countDocuments(),
    Cart.countDocuments({ items: { $exists: true, $ne: [] } }),
    Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$finalPriceAfterDiscount" },
        },
      },
    ]),
  ]);

  const totalRevenue = revenueResult?.[0]?.totalRevenue || 0;
  const averageOrderValue = successOrders
    ? Number((totalRevenue / successOrders).toFixed(2))
    : 0;

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      activeUsers,
      newUsersLast7Days,
      totalProducts,
      publishedProducts,
      outOfStockProducts,
      totalOrders,
      successOrders,
      pendingOrders,
      failedOrders,
      stockIssueOrders,
      totalRevenue,
      averageOrderValue,
      totalCategories,
      publishedCategories,
      totalBrands,
      publishedBrands,
      totalComments,
      publishedComments,
      totalDiscountCodes,
      activeDiscountCodes,
      totalSliders,
      publishedSliders,
      totalAddresses,
      totalCarts,
      cartsWithItems,
    },
  });
});

export const salesStatusSummary = catchAsync(async (req, res, next) => {
  const { startDate, endDate } = req.query;
  const match = buildDateMatch(startDate, endDate);

  const statusSummary = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        status: "$_id",
        count: 1,
        _id: 0,
      },
    },
  ]);

  const deliverySummary = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$orderDeliveryStatus",
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        orderDeliveryStatus: "$_id",
        count: 1,
        _id: 0,
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      statusSummary,
      deliverySummary,
    },
  });
});

export const revenueTrend = catchAsync(async (req, res, next) => {
  const { startDate, endDate } = req.query;
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    {
      $addFields: {
        period: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
      },
    },
    {
      $group: {
        _id: "$period",
        revenue: { $sum: "$finalPriceAfterDiscount" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        period: "$_id",
        revenue: 1,
        orders: 1,
        _id: 0,
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const topSellingProducts = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        soldQuantity: { $sum: "$items.cartQuantity" },
        revenue: { $sum: { $multiply: ["$items.cartQuantity", "$items.productVariantId.finalPrice"] } }
      },
    },
    { $sort: { soldQuantity: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
  ]);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const topCategoriesBySales = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    { $unwind: "$items" },
    { $unwind: "$items.categoryIds" },
    {
      $group: {
        _id: "$items.categoryIds",
        soldQuantity: { $sum: "$items.cartQuantity" },
        revenue: { $sum: { $multiply: ["$items.cartQuantity", "$items.productVariantId.finalPrice"] } }
      },
    },
    { $sort: { soldQuantity: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
  ]);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const lowStockProductVariants = catchAsync(async (req, res, next) => {
  const { threshold = 10, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const result = await ProductVariant.find({ quantity: { $lt: Number(threshold) } })
    .sort({ quantity: 1 })
    .skip(skip)
    .limit(pageLimit)
    .populate("productId");

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const brandPerformance = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.brandId",
        soldQuantity: { $sum: "$items.cartQuantity" },
        revenue: { $sum: { $multiply: ["$items.cartQuantity", "$items.productVariantId.finalPrice"] } }
      }
    },
    { $sort: { revenue: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $lookup: {
        from: "brands",
        localField: "_id",
        foreignField: "_id",
        as: "brand"
      }
    },
    { $unwind: { path: "$brand", preserveNullAndEmptyArrays: true } }
  ]);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const discountPerformance = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: { ...match, discountCodeId: { $ne: null } } },
    {
      $group: {
        _id: "$discountCodeId",
        usageCount: { $sum: 1 },
        totalRevenue: { $sum: "$finalPriceAfterDiscount" },
        totalPriceBeforeDiscount: { $sum: "$finalPrice" }
      }
    },
    {
      $addFields: {
        totalDiscountAmount: { $subtract: ["$totalPriceBeforeDiscount", "$totalRevenue"] }
      }
    },
    { $sort: { usageCount: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $lookup: {
        from: "discountcodes",
        localField: "_id",
        foreignField: "_id",
        as: "discountCode"
      }
    },
    { $unwind: { path: "$discountCode", preserveNullAndEmptyArrays: true } }
  ]);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const abandonedCarts = catchAsync(async (req, res, next) => {
  const { hours = 24, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const cutoffTime = new Date(Date.now() - Number(hours) * 60 * 60 * 1000);

  const query = {
    items: { $exists: true, $ne: [] },
    updatedAt: { $lte: cutoffTime }
  };

  const total = await Cart.countDocuments(query);
  const result = await Cart.find(query)
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(pageLimit)
    .populate("userId", "phoneNumber fullName")
    .populate("items.productId", "title images minPrice")
    .populate("items.brandId", "title");

  res.status(200).json({
    success: true,
    total,
    page: Math.max(Number(page) || 1, 1),
    limit: pageLimit,
    data: result
  });
});

export const userGrowth = catchAsync(async (req, res, next) => {
  const { startDate, endDate, period = "daily" } = req.query;
  const match = buildDateOnlyMatch(startDate, endDate);

  let format = "%Y-%m-%d";
  if (period === "weekly") {
    format = "%Y-%U";
  } else if (period === "monthly") {
    format = "%Y-%m";
  }

  const result = await User.aggregate([
    { $match: match },
    {
      $project: {
        period: {
          $dateToString: { format: format, date: "$createdAt" }
        }
      }
    },
    {
      $group: {
        _id: "$period",
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        period: "$_id",
        count: 1,
        _id: 0
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const reviewsSummary = catchAsync(async (req, res, next) => {
  const { startDate, endDate } = req.query;
  const match = buildDateOnlyMatch(startDate, endDate);

  const [totalComments, approvedComments, ratingsStats] = await Promise.all([
    Comment.countDocuments(match),
    Comment.countDocuments({ ...match, isPublished: true }),
    Comment.aggregate([
      { $match: { ...match, rate: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rate" },
          rating1Count: { $sum: { $cond: [{ $eq: ["$rate", 1] }, 1, 0] } },
          rating2Count: { $sum: { $cond: [{ $eq: ["$rate", 2] }, 1, 0] } },
          rating3Count: { $sum: { $cond: [{ $eq: ["$rate", 3] }, 1, 0] } },
          rating4Count: { $sum: { $cond: [{ $eq: ["$rate", 4] }, 1, 0] } },
          rating5Count: { $sum: { $cond: [{ $eq: ["$rate", 5] }, 1, 0] } },
        }
      }
    ])
  ]);

  const ratingOverview = ratingsStats[0] || {
    averageRating: 0,
    rating1Count: 0,
    rating2Count: 0,
    rating3Count: 0,
    rating4Count: 0,
    rating5Count: 0
  };

  res.status(200).json({
    success: true,
    data: {
      totalComments,
      approvedComments,
      averageRating: ratingOverview.averageRating ? Number(ratingOverview.averageRating.toFixed(2)) : 0,
      breakdown: {
        1: ratingOverview.rating1Count,
        2: ratingOverview.rating2Count,
        3: ratingOverview.rating3Count,
        4: ratingOverview.rating4Count,
        5: ratingOverview.rating5Count
      }
    }
  });
});

export const salesByLocation = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          province: "$address.province",
          city: "$address.city"
        },
        orderCount: { $sum: 1 },
        totalRevenue: { $sum: "$finalPriceAfterDiscount" }
      }
    },
    { $sort: { totalRevenue: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $project: {
        province: "$_id.province",
        city: "$_id.city",
        orderCount: 1,
        totalRevenue: 1,
        _id: 0
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const inventoryStatus = catchAsync(async (req, res, next) => {
  const { threshold = 10 } = req.query;
  
  const totalProducts = await Product.countDocuments();

  const variantStats = await ProductVariant.aggregate([
    {
      $group: {
        _id: null,
        totalVariants: { $sum: 1 },
        totalStockQuantity: { $sum: "$quantity" },
        totalStockValue: { $sum: { $multiply: ["$quantity", "$finalPrice"] } },
        outOfStockCount: { $sum: { $cond: [{ $eq: ["$quantity", 0] }, 1, 0] } },
        lowStockCount: { $sum: { $cond: [{ $and: [{ $gt: ["$quantity", 0] }, { $lt: ["$quantity", Number(threshold)] }] }, 1, 0] } },
        healthyStockCount: { $sum: { $cond: [{ $gte: ["$quantity", Number(threshold)] }, 1, 0] } }
      }
    }
  ]);

  const stats = variantStats[0] || {
    totalVariants: 0,
    totalStockQuantity: 0,
    totalStockValue: 0,
    outOfStockCount: 0,
    lowStockCount: 0,
    healthyStockCount: 0
  };

  res.status(200).json({
    success: true,
    data: {
      totalProducts,
      totalVariants: stats.totalVariants,
      totalStockQuantity: stats.totalStockQuantity,
      totalStockValue: Number(stats.totalStockValue.toFixed(2)),
      outOfStockCount: stats.outOfStockCount,
      lowStockCount: stats.lowStockCount,
      healthyStockCount: stats.healthyStockCount,
      threshold: Number(threshold)
    }
  });
});

export const variantPerformance = catchAsync(async (req, res, next) => {
  const { startDate, endDate, page = 1, limit = 10 } = req.query;
  const { skip, limit: pageLimit } = getPagination(page, limit);
  const match = buildDateMatch(startDate, endDate);

  const result = await Order.aggregate([
    { $match: match },
    { $unwind: "$items" },
    {
      $group: {
        _id: {
          type: "$items.productVariantId.variantId.type",
          value: "$items.productVariantId.variantId.value"
        },
        soldQuantity: { $sum: "$items.cartQuantity" },
        revenue: { $sum: { $multiply: ["$items.cartQuantity", "$items.productVariantId.finalPrice"] } }
      }
    },
    { $sort: { soldQuantity: -1 } },
    { $skip: skip },
    { $limit: pageLimit },
    {
      $project: {
        variantType: "$_id.type",
        variantValue: "$_id.value",
        soldQuantity: 1,
        revenue: 1,
        _id: 0
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: result
  });
});



