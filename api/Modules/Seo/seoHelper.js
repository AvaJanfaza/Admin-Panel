import Seo from "./seoMd.js";
import mongoose from "mongoose";

export const syncSeo = async (doc, type) => {
  if (!doc) return;
  const slug = doc.slug || doc.title?.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
  let path = "";
  let priority = 0.5;
  if (type === "Product") {
    path = `/product/${slug}`;
    priority = 0.8;
  } else if (type === "Category") {
    path = `/category/${slug}`;
    priority = 0.7;
  } else if (type === "Brand") {
    path = `/brand/${slug}`;
    priority = 0.6;
  } else if (type === "Blog") {
    path = `/blog/${slug}`;
    priority = 0.6;
  }

  const title = doc.title;
  const description = doc.description || "";
  const isPublished = doc.isPublished !== false;

  let seo;
  if (doc.seoId) {
    seo = await Seo.findByIdAndUpdate(
      doc.seoId,
      { path, title, description, isPublished },
      { new: true }
    );
  }

  if (!seo) {
    seo = await Seo.findOneAndUpdate(
      { referenceType: type, referenceId: doc._id },
      {
        path,
        title,
        description,
        isPublished,
        priority,
        changefreq: "weekly",
      },
      { new: true, upsert: true }
    );

    if (String(doc.seoId) !== String(seo._id)) {
      await mongoose.model(type).updateOne({ _id: doc._id }, { seoId: seo._id });
    }
  }
};

export const deleteSeoForEntity = async (entityId, type) => {
  await Seo.deleteOne({ referenceType: type, referenceId: entityId });
};
