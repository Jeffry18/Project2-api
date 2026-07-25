import Ticket from "../models/Ticket.js";
import { analyzeTicket } from "../services/aiService.js";
import { calculateUrgency } from "../utils/urgencyCalculator.js";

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

    // Users can only view their own tickets
    if (req.user.role === "user") {
      query.createdBy = req.user._id;
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by AI category
    if (category) {
      query["aiMeta.category"] = category;
    }

    // Filter by AI sentiment
    if (sentiment) {
      query["aiMeta.sentiment"] = sentiment;
    }

    // Search by subject or description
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

    // Fetch all matching tickets
    const tickets = await Ticket.find(query)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .populate("resolvedBy", "name email");

    // Calculate dynamic urgency
    const enhancedTickets = tickets.map((ticket) => {
      const ticketObject = ticket.toObject();

      ticketObject.currentUrgency = calculateUrgency(ticket);

      return ticketObject;
    });

    // Sort by urgency, then newest
    enhancedTickets.sort((a, b) => {
      if (b.currentUrgency !== a.currentUrgency) {
        return b.currentUrgency - a.currentUrgency;
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    // Paginate after sorting
    const paginatedTickets = enhancedTickets.slice(skip, skip + limit);

    const totalTickets = enhancedTickets.length;

    res.status(200).json({
      success: true,
      page,
      limit,
      totalTickets,
      totalPages: Math.ceil(totalTickets / limit),
      data: paginatedTickets,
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
    const ticket = await Ticket.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | USER WORKFLOW
    |--------------------------------------------------------------------------
    */

    if (req.user.role === "user") {
      // User can only edit their own ticket
      if (!ticket.createdBy.equals(req.user._id)) {
        return res.status(403).json({
          success: false,
          message: "You can only edit your own tickets.",
        });
      }

      // Ticket must still be open
      if (ticket.status !== "open") {
        return res.status(403).json({
          success: false,
          message:
            "This ticket can no longer be edited because work has already started.",
        });
      }

      // Users cannot modify workflow fields
      if (
        req.body.status !== undefined ||
        req.body.resolution !== undefined ||
        req.body.resolvedBy !== undefined ||
        req.body.resolvedAt !== undefined ||
        req.body.reopenedCount !== undefined
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You are not allowed to update the ticket workflow.",
        });
      }

      let aiRequired = false;

      if (
        req.body.subject !== undefined &&
        req.body.subject.trim() !== ticket.subject
      ) {
        ticket.subject = req.body.subject.trim();
        aiRequired = true;
      }

      if (
        req.body.description !== undefined &&
        req.body.description.trim() !== ticket.description
      ) {
        ticket.description = req.body.description.trim();
        aiRequired = true;
      }

      if (aiRequired) {
        ticket.aiMeta = await analyzeTicket(
          ticket.subject,
          ticket.description
        );
      }

      await ticket.save();

      return res.status(200).json({
        success: true,
        message: "Ticket updated successfully.",
        data: ticket,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | ADMIN / AGENT WORKFLOW
    |--------------------------------------------------------------------------
    */

    const { status, resolution } = req.body;

    // Prevent editing original ticket content
    if (
      req.body.subject !== undefined ||
      req.body.description !== undefined
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Original ticket content cannot be modified.",
      });
    }

    // Status update
    if (status !== undefined) {
      ticket.status = status;
    }

    // Closing a ticket
    if (status === "closed") {
      if (!resolution || !resolution.trim()) {
        return res.status(400).json({
          success: false,
          message:
            "Resolution is required before closing the ticket.",
        });
      }

      ticket.resolution = resolution.trim();
      ticket.resolvedBy = req.user._id;
      ticket.resolvedAt = new Date();
    }

    /*
    |--------------------------------------------------------------------------
    | Future: Reopen Ticket
    |--------------------------------------------------------------------------
    |
    | When implementing reopen:
    |
    | if (
    |   ticket.status === "closed" &&
    |   status === "in-progress"
    | ) {
    |   ticket.reopenedCount += 1;
    | }
    |
    | Keep existing resolution history.
    |
    */

    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Ticket updated successfully.",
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
