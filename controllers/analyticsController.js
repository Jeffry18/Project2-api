import Ticket from "../models/Ticket.js";
import mongoose from "mongoose";

export const getAnalytics = async (req, res, next) => {
  try {
    const orgId = new mongoose.Types.ObjectId(req.user.organizationId);

    // Total tickets
    const totalTickets = await Ticket.countDocuments({
      organizationId: orgId,
    });

    // Status statistics
    const statusStats = await Ticket.aggregate([
      {
        $match: {
          organizationId: orgId,
        },
      },
      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    // Category statistics
    const categoryStats = await Ticket.aggregate([
      {
        $match: {
          organizationId: orgId,
        },
      },
      {
        $group: {
          _id: "$aiMeta.category",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    // Average urgency
    const urgencyStats = await Ticket.aggregate([
      {
        $match: {
          organizationId: orgId,
        },
      },
      {
        $group: {
          _id: null,
          averageUrgency: {
            $avg: "$aiMeta.urgencyScore",
          },
        },
      },
    ]);
    
    // Recent tickets
    const recentTickets = await Ticket.find({
      organizationId: orgId,
    })
      .select("subject status aiMeta.category aiMeta.urgencyScore createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    // Convert status array to object
    const statusMap = {
      open: 0,
      "in-progress": 0,
      closed: 0,
    };

    statusStats.forEach((item) => {
      statusMap[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      data: {
        totalTickets,
        openTickets: statusMap.open,
        inProgressTickets: statusMap["in-progress"],
        closedTickets: statusMap.closed,
        averageUrgency: Math.round(urgencyStats[0]?.averageUrgency || 0),
        statusStats,
        categoryStats,
        recentTickets,
      },
    });
  } catch (error) {
    next(error);
  }
};
