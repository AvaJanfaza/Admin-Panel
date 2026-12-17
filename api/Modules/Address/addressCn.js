import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import fs from "fs";
import Address from "./addressMd.js";
import User from "../User/userMd.js";
export const getAll = catchAsync(async (req, res, next) => {
  const condition =
    req?.role == "admin" || req.role == "superAdmin"
      ? {}
      : { userId: req.userId };
  const features = new ApiFeatures(Address, req.query, req.role)
    .addManualFilters(condition)
    .search(['title'])
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate({ path: "userId", select: "phoneNumber fullname" });
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Address, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate({ path: "userId", select: "phoneNumber fullname" });
  const result = await features.execute();
  return res.status(200).json(result);
});
export const create = catchAsync(async (req, res, next) => {
  const address = await Address.create({ ...req.body, userId: req.userId });
  await User.findByIdAndUpdate(req.userId, {
    $push: { addressIds: address._id },
  });
  return res.status(201).json({
    success: true,
    message: "Address Created Successfully",
    data: address,
  });
});
export const update = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const address = await Address.findById(id);
  if (
    address.userId.toString() != req.userId.toString() &&
    req.role != "superAdmin" &&
    req.role != "admin"
  ) {
    return next(
      new HandleERROR("You don't have permission to update this Address", 401),
    );
  }
  const { userId = null, ...otherData } = req.body;
  const newAddress = await Address.findByIdAndUpdate(id, otherData, {
    new: true,
    runValidator: true,
  });
  return res.status(201).json({
    success: true,
    message: "Address updated Successfully",
    data: newAddress,
  });
});
export const remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const address = await Address.findById(id);
  if (
    address.userId.toString() != req.userId.toString() &&
    req.role != "superAdmin" &&
    req.role != "admin"
  ) {
    return next(
      new HandleERROR("You don't have permission to Remove this Address", 401),
    );
  }
  await Address.findByIdAndDelete(id);
  await User.findByIdAndUpdate(address.userId, {
    $pull: { addressIds: address._id },
  });
  return res.status(201).json({
    success: true,
    message: "Address deleted Successfully",
  });
});
