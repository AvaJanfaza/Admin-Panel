import ApiFeatures, { catchAsync } from "vanta-api";
import Slider from "./sliderMd.js";
import fs from 'fs'
import { __dirname } from "../../app.js";

export const getAll = catchAsync(async (req, res, next) => {
  const condition =
    req?.role == "admin" || req.role == "superAdmin"
      ? {}
      : { isPublished: true };
  const features = new ApiFeatures(Slider, req.query, req.role)
    .addManualFilters(condition)
        .filter()

    .search(['path','title'])
    .sort()
    .limitFields()
    .paginate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const getOne = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Slider, req.query, req.role)
    .addManualFilters({ _id: req.params.id })
    .filter()
    .sort()
    .limitFields()
    .paginate();
  const result = await features.execute();
  return res.status(200).json(result);
});
export const create = catchAsync(async (req, res, next) => {
  const slider = await Slider.create(req.body);
  return res.status(200).json({
    success: true,
    data: slider,
    message: "slider created Successfully",
  });
});
export const update = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const slider = await Slider.findById(id);
  if (slider?.image && req?.body?.image && slider.image != req.body.image) {
    if (fs.existsSync(`${__dirname}/Public/${slider.image}`)) {
      fs.unlinkSync(`${__dirname}/Public/${slider.image}`);
    }
  }
  const newSlider = await Slider.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidator: true,
  });
  return res.status(200).json({
    success: true,
    message: "Slider updated Successfully",
    data: newSlider,
  });
});
export const remove = catchAsync(async (req, res, next) => {
    const { id } = req.params;   
  const slider = await Slider.findByIdAndDelete(id);
  if (slider?.image && fs.existsSync(`${__dirname}/Public/${slider.image}`)) {
    fs.unlinkSync(`${__dirname}/Public/${slider.image}`);
  }
  return res.status(200).json({
    success: true,
    message: "Slider removed Successfully",
  });
});
