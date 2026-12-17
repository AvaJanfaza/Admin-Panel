import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Ticket from "./ticketMd.js";

// 1. Create a new support ticket
export const create = catchAsync(async (req, res, next) => {
  const { title, description, department, priority } = req.body;

  const ticket = await Ticket.create({
    userId: req.userId,
    title,
    department,
    priority,
    messages: [
      {
        senderId: req.userId,
        content: description,
      },
    ],
  });

  return res.status(201).json({
    success: true,
    message: "Ticket Created Successfully",
    data: ticket,
  });
});

// 2. Get all tickets (User gets owned tickets, admin gets all)
export const getAll = catchAsync(async (req, res, next) => {
  const condition =
    req.role === "admin" || req.role === "superAdmin"
      ? {}
      : { userId: req.userId };

  const features = new ApiFeatures(Ticket, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "userId", select: "fullName phoneNumber role" },
      { path: "messages.senderId", select: "fullName phoneNumber role" },
    ]);

  const result = await features.execute();
  return res.status(200).json(result);
});

// 3. Get single ticket details
export const getOne = catchAsync(async (req, res, next) => {
  const condition =
    req.role === "admin" || req.role === "superAdmin"
      ? { _id: req.params.id }
      : { _id: req.params.id, userId: req.userId };

  const ticketExists = await Ticket.findOne(condition);
  if (!ticketExists) {
    return next(new HandleERROR("Ticket not found or access denied", 404));
  }

  const features = new ApiFeatures(Ticket, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "userId", select: "fullName phoneNumber role" },
      { path: "messages.senderId", select: "fullName phoneNumber role" },
    ]);

  const result = await features.execute();
  return res.status(200).json(result);
});

// 4. Reply to a ticket
export const reply = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { content } = req.body;

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    return next(new HandleERROR("Ticket not found", 404));
  }

  // Authorization check
  if (
    ticket.userId.toString() !== req.userId.toString() &&
    req.role !== "admin" &&
    req.role !== "superAdmin"
  ) {
    return next(new HandleERROR("You don't have permission to reply to this ticket", 403));
  }

  // Push new message
  ticket.messages.push({
    senderId: req.userId,
    content,
    createdAt: new Date(),
  });

  // Automatically update status based on replier's role
  if (req.role === "admin" || req.role === "superAdmin") {
    ticket.status = "answered";
  } else {
    ticket.status = "pending";
  }

  const updatedTicket = await ticket.save();

  return res.status(200).json({
    success: true,
    message: "Reply added successfully",
    data: updatedTicket,
  });
});

// 5. Change ticket status (Admins can change to any status, Users can only close)
export const changeStatus = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    return next(new HandleERROR("Ticket not found", 404));
  }

  const isOwner = ticket.userId.toString() === req.userId.toString();
  const isAdminOrSuper = req.role === "admin" || req.role === "superAdmin";

  if (!isAdminOrSuper) {
    if (!isOwner) {
      return next(new HandleERROR("You don't have permission to modify this ticket", 403));
    }
    if (status !== "closed") {
      return next(new HandleERROR("Regular users can only close their tickets", 400));
    }
  }

  ticket.status = status;
  const updatedTicket = await ticket.save();

  return res.status(200).json({
    success: true,
    message: `Ticket status updated to ${status}`,
    data: updatedTicket,
  });
});

// 6. Delete a ticket (Admin/SuperAdmin only)
export const remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    return next(new HandleERROR("Ticket not found", 404));
  }

  if (req.role !== "admin" && req.role !== "superAdmin") {
    return next(new HandleERROR("You don't have permission to delete tickets", 403));
  }

  await Ticket.findByIdAndDelete(id);

  return res.status(200).json({
    success: true,
    message: "Ticket deleted successfully",
  });
});
