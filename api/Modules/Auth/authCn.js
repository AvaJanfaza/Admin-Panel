import { catchAsync, HandleERROR } from "vanta-api";
import User from "../User/userMd.js";
import { sendAuthCode, verifyCode } from "../../Utils/smsHandler.js";
import Cart from "../Cart/cartMd.js";
import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
export const auth = catchAsync(async (req, res, next) => {
  const { phoneNumber } = req.body;
  const user = await User.findOne({ phoneNumber });
  if (user && !user?.isActive) {
    return next(
      new HandleERROR("Your Account not active, contact to support", 500),
    );
  }
  if (!user || !user?.password) {
    const smsResult = await sendAuthCode(phoneNumber);
    if (!smsResult.success) {
      return next(new HandleERROR(smsResult.message, 500));
    }
  }
  return res.status(200).json({
    success: true,
    message:
      !user || !user?.password
        ? "Otp Code sent Successfully"
        : "Login with Password",
    data: {
      userExist: !!user,
      passwordExist: !!user?.password,
    },
  });
});
export const resendCode = catchAsync(async (req, res, next) => {
  const { phoneNumber } = req.body;
  console.log('hi')
  const smsResult = await sendAuthCode(phoneNumber);
  console.log(smsResult)
  if (!smsResult.success) {
    return next(new HandleERROR(smsResult.message, 500));
  }
  return res.status(200).json({
    success: true,
    message: "Otp Code sent Successfully",
  });
});
export const loginWithOtp = catchAsync(async (req, res, next) => {
  const { phoneNumber, code } = req.body;
  const smsResult = await verifyCode(phoneNumber, code);
  if (!smsResult.success) {
    return next(new HandleERROR("invalid code or expire time", 400));
  }
  let user = await User.findOne({ phoneNumber });
  if (!user) {
    user = await User.create({ phoneNumber });
    await Cart.create({ userId: user._id });
  }
  const token = jwt.sign(
    { _id: user._id, role: user.role },
    process.env.SECRET_KEY,
  );
  return res.status(200).json({
    success: true,
    message: "Login successfully",
    data: {
      token,
      user,
    },
  });
});

export const loginWithPassword = catchAsync(async (req, res, next) => {
  const { phoneNumber, password } = req.body;

  let user = await User.findOne({ phoneNumber });
  if (!user) {
    return next(new HandleERROR("phone or password incorrect", 400));
  }
  const isMatch = bcryptjs.compareSync(password, user.password);
  if (!isMatch) {
    return next(new HandleERROR("phone or password incorrect", 400));
  }
  const token = jwt.sign(
    { _id: user._id, role: user.role },
    process.env.SECRET_KEY,
  );
  let infoUser = await User.findById(user._id).select("-password");
  return res.status(200).json({
    success: true,
    message: "Login successfully",
    data: {
      token,
      user: infoUser,
    },
  });
});
export const forgetPassword = catchAsync(async (req, res, next) => {
  const { phoneNumber, code, newPassword } = req.body;
  let user = await User.findOne({ phoneNumber });
  if (!user) {
    return next(new HandleERROR("phone  incorrect", 400));
  }
  const smsResult = await verifyCode(phoneNumber, code);
  if (!smsResult.success) {
    return next(new HandleERROR("invalid code or expire time", 400));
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
  const password = bcryptjs.hashSync(newPassword, 10);
  user.password = password;
  await user.save();
  return res.status(200).json({
    success: true,
    message: "Password changed Successfully",
  });
});
