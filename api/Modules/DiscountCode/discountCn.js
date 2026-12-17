import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import DiscountCode from "./discountMd.js";
import Cart from "../Cart/cartMd.js";
import { updateCart } from "../Cart/cartCn.js";
export const getAll = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(DiscountCode, req.query, req.role)
    .filter()
    .search(["title"])
    .sort()
    .limitFields()
    .paginate()
    .populate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(DiscountCode, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const create = catchAsync(async (req, res, next) => {
  const discountCode = await DiscountCode.create(req.body);
  return res.status(201).json({
    success: true,
    message: "Discount Code Created Successfully",
    data: discountCode,
  });
});
export const update = catchAsync(async (req, res, next) => {
  const discountCode = await DiscountCode.findById(req.params.id);
  if (
    discountCode.userIdUsed?.length > 0 &&
    ((req.body.type && req.body.type != discountCode.type) ||
      (req.body.value && req.body.value != discountCode.value))
  ) {
    return next(
      new HandleERROR(
        "can not change value or type after the code has been used",
        400,
      ),
    );
  }
  const { userIdUsed = null, ...otherData } = req.body;
  const newDiscountCode = await DiscountCode.findByIdAndUpdate(
    req.params.id,
    otherData,
    { runValidators: true, new: true },
  );
  return res.status(201).json({
    success: true,
    message: "Discount Code Updated Successfully",
    data: newDiscountCode,
  });
});

export const remove = catchAsync(async (req, res, next) => {
  const discountCode = await DiscountCode.findById(req.params.id);
  if (discountCode.userIdUsed?.length > 0) {
    return next(
      new HandleERROR("can not delete  after the code has been used", 400),
    );
  }
  await DiscountCode.findByIdAndDelete(req.params.id);
  return res.status(201).json({
    success: true,
    message: "Discount Code Deleted Successfully",
  });
});
export const validateCode = (cart, userId, discountCode) => {
  let err = []
  let now = new Date()
  if (!discountCode.isPublished) {
    err.push('code is not available')
  }
  if ((discountCode.startDate && discountCode.startDate > now) ||
    (discountCode.endDate && discountCode.endDate < now)) {
    err.push('code is not available at This Time')
  }
  const userUsed = discountCode.userIdUsed.find(item => item.userId.toString() == userId)
  if (userUsed && userUsed.count >= discountCode.maxUsage) {
    err.push('you have used this code')
  }
  if (discountCode?.minPrice && discountCode.minPrice > cart.finalPrice) {
    err.push(`min price for use this code ${discountCode.minPrice}`)
  }
  if (discountCode?.maxPrice && discountCode.maxPrice < cart.finalPrice) {
    err.push(`max price for use this code ${discountCode.maxPrice}`)
  }
  if (err.length > 0) {
    return { success: false, message: err.join(' | ') }
  }
  return { success: true }
}
export const checkCode = catchAsync(async (req, res, next) => {
  const { userId } = req
  const { code } = req.body
  const discountCode = await DiscountCode.findOne({ code })
  if (!discountCode) {
    return next(new HandleERROR('Incorrect Code', 400))
  }
  const resultUpdateCart = await updateCart(userId)
  if (!resultUpdateCart.success) {
    return res.status(400).json(resultUpdateCart)
  }
  const validate = validateCode(resultUpdateCart.data, userId, discountCode)
  if (!validate.success) {
    return res.status(400).json(validate)
  }
  return res.status(200).json({
    success: true,
    data: {
      totalPrice: resultUpdateCart.data.totalPrice,
      finalPrice: resultUpdateCart.data.finalPrice,
      finalPriceAfterDiscount: discountCode.type == 'fixed' ? 
      resultUpdateCart.data.finalPrice - discountCode.value : 
      (resultUpdateCart.data.finalPrice * (1 - discountCode.value / 100)).toFixed(3)
    }
  })

})