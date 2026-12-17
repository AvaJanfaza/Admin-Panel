import mongoose from "mongoose";
const addressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    title: {
      type: String,
      required: [true, "Address title is required"],
    },
    description: {
      type: String,
      required: [true, "Address description is required"],
    },
    city: {
      type: String,
      required: [true, "Address city is required"],
    },
    postalCode: {
      type: String,
      required: [true, "Address postal code is required"],
      match:[/\b(?!(\d)\1{3})[13-9]{4}[1346-9][013-9]{5}\b/,'Please fill a valid postal code']
    },
    receiverFullName: {
      type: String,
      required: [true, "Receiver full name is required"],
    },
    province: {
      type: String,
      required: [true, "Address province is required"],
    },
    receiverPhoneNumber: {
      type: String,
      required: [true, "Receiver phone number is required"],
      match: [
        /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
        "Please fill a valid phone number",
      ],
    },
    plateNumber: {
      type: String,
      required: [true, "Address plate number is required"],
    },
    lat: {
      type: Number,
      required: [true, "Address latitude is required"],
    },
    lng: {
      type: Number,
      required: [true, "Address longitude is required"],
    },
    floor: {
      type: String,
      default: "",
    },
    unitNumber: {
      type: String,
      default: "",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

addressSchema.index({ userId: 1 });
addressSchema.index({ isDefault: 1 });
addressSchema.index({ userId: 1, isDefault: 1 });
addressSchema.index({ createdAt: -1 });

const Address = mongoose.model("Address", addressSchema);
export default Address;