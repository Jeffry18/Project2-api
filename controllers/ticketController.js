import Ticket from "../models/Ticket.js";
import { analyzeTicket } from "../services/aiService.js";

export const createTicket = async (req, res, next) => {
  try {
    const { subject, description } = req.body;

    // AI analysis
    const aiMeta = await analyzeTicket(subject, description);

    const ticket = await Ticket.create({
      subject,

      description,

      createdBy: req.user._id,

      organizationId: req.user.organizationId,

      aiMeta,
    });

    res.status(201).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const getTickets = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;

    const limit = Math.min(Number(req.query.limit) || 10, 50);

    const skip = (page - 1) * limit;

    const { status, category, sentiment, search } = req.query;

    const query = {
      organizationId: req.user.organizationId,
    };

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by AI category
    if (category) {
      query["aiMeta.category"] = category;
    }

    // Filter by sentiment
    if (sentiment) {
      query["aiMeta.sentiment"] = sentiment;
    }

    // Search subject and description
    if (search) {
      query.$or = [
        {
          subject: {
            $regex: search,
            $options: "i",
          },
        },

        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const tickets = await Ticket.find(query)

      .sort({ createdAt: -1 })

      .skip(skip)

      .limit(limit);

    const totalTickets = await Ticket.countDocuments(query);

    res.status(200).json({
      success: true,

      page,

      limit,

      totalTickets,

      totalPages: Math.ceil(totalTickets / limit),

      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (req, res, next) => {
  try {
    const ticket = await Ticket.findOne({
      _id: req.params.id,

      organizationId: req.user.organizationId,
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,

        message: "Ticket not found",
      });
    }

    res.status(200).json({
      success: true,

      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTicket = async (req, res, next) => {
  try {
    // Find ticket first
    const ticket = await Ticket.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Prevent protected fields
    const updates = { ...req.body };

    delete updates.organizationId;
    delete updates.createdBy;
    delete updates.aiMeta;
    delete updates._id;

    // Check if AI should run again
    const subjectChanged =
      updates.subject !== undefined && updates.subject !== ticket.subject;

    const descriptionChanged =
      updates.description !== undefined &&
      updates.description !== ticket.description;

    if (subjectChanged || descriptionChanged) {
      const aiMeta = await analyzeTicket(
        updates.subject ?? ticket.subject,
        updates.description ?? ticket.description,
      );

      ticket.aiMeta = aiMeta;
    }

    // Update editable fields
    if (updates.subject !== undefined) ticket.subject = updates.subject;

    if (updates.description !== undefined)
      ticket.description = updates.description;

    if (updates.status !== undefined) ticket.status = updates.status;

    await ticket.save();

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findOneAndDelete({
      _id: req.params.id,

      organizationId: req.user.organizationId,
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,

        message: "Ticket not found",
      });
    }

    res.status(200).json({
      success: true,

      message: "Ticket deleted",
    });
  } catch (error) {
    next(error);
  }
};
