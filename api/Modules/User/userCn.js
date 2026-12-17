import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import User from "./userMd.js";
import bcrypt from "bcryptjs";
import { verifyCode } from "../../Utils/smsHandler.js";
export const getAll = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(User, req.query, req.role)
    .filter()
    .search(['fullname','phoneNumber'])
    .sort()
    .limitFields()
    .paginate()
    .populate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const condition =
    req?.role == "admin" || req.role == "superAdmin"
      ? { _id: req.params.id }
      : { _id: req.userId };
  const features = new ApiFeatures(User, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const changePassword = catchAsync(async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;
console.log(req.userId)
  const user = await User.findById(req.userId);
  if (user?.password) {
    const isMatch = bcrypt.compareSync(oldPassword, user.password);
    if (!isMatch) {
      return next(
        new HandleERROR(
          "incorrect old Password, if you forget your pass use forgetPassword form",
          400,
        ),
      );
    }
  }
  const passRegex = new RegExp(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9]).{8,}$/);
  if (!passRegex.test(newPassword)) {
    return next(
      new HandleERROR(
        "Password must Contain A-Z , a-z , 0-9 and min 8 character",
        400,
      ),
    );
  }
  const password = bcrypt.hashSync(newPassword, 10);
  user.password = password;
  await user.save();
  return res.status(200).json({
    success: true,
    message: "Password Updated Successfully",
  });
});
export const update = catchAsync(async (req, res, next) => {
  const { role: reqUserRole, userId: reqUserId } = req;
  const { id } = req.params;
  if (
    id != reqUserId &&
    reqUserRole != "superAdmin" &&
    reqUserRole != "admin"
  ) {
    return next(
      new HandleERROR("You don't have permission to update this User", 401),
    );
  }
  const { birthDate = null, fullName = null, role = null } = req.body;
  const user = await User.findById(id);

  if (role && reqUserRole == "superAdmin") {
    user.role = role;
  }
  user.fullName = fullName || user.fullName;
  user.birthDate = birthDate || user.birthDate;
  const newUser = await user.save();
  return res.status(200).json({
    success: true,
    data: newUser,
    message: "User Updated Successfully",
  });
});
export const changePhoneNumber = catchAsync(async (req, res, next) => {
  const { userId } = req;
  const { code, newPhoneNumber } = req.body;
  const userExist = await User.findOne({ phoneNumber: newPhoneNumber });
  if (userExist) {
    return next(new HandleERROR("Phone exist", 400));
  }
  const smsResult = await verifyCode(newPhoneNumber, code);
  if (!smsResult.success) {
    return next(new HandleERROR("invalid code or expire time", 400));
  }
  const user=await User.findByIdAndUpdate(userId,{phoneNumber:newPhoneNumber},{runValidator:true,new:true})
  return res.status(200).json({
    success: true,
    data: user,
    message: "PhoneNumber Changed Successfully",
  });
});
export const activeSession = catchAsync(async (req, res, next) => {
  const {id}=req.params
  const user = await User.findById(id);
  user.isActive = !user.isActive;
  await user.save();
  return res.status(200).json({
    success: true,
    message: "User  updated Successfully",
  });
});
