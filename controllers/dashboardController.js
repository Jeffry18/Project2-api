import Ticket from "../models/Ticket.js";
import User from "../models/User.js";

export const getDashboard = async (req, res, next) => {
  try {
    const { role, organizationId, _id } = req.user;

    /*
    |--------------------------------------------------------------------------
    | ADMIN DASHBOARD
    |--------------------------------------------------------------------------
    */

    if (role === "admin") {
      const [
        openTickets,
        inProgressTickets,
        closedTickets,
        agents,
        users,
        highUrgencyTickets,
        recentTickets,
      ] = await Promise.all([
        Ticket.countDocuments({
          organizationId,
          status: "open",
        }),

        Ticket.countDocuments({
          organizationId,
          status: "in-progress",
        }),

        Ticket.countDocuments({
          organizationId,
          status: "closed",
        }),

        User.countDocuments({
          organizationId,
          role: "agent",
          isActive: true,
        }),

        User.countDocuments({
          organizationId,
          role: "user",
          isActive: true,
        }),

        Ticket.countDocuments({
          organizationId,
          status: {
            $in: ["open", "in-progress"],
          },
          "aiMeta.urgencyScore": {
            $gte: 80,
          },
        }),

        Ticket.find({
          organizationId,
        })
          .populate("createdBy", "name")
          .sort({
            createdAt: -1,
          })
          .limit(5),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          openTickets,
          inProgressTickets,
          closedTickets,
          agents,
          users,
          highUrgencyTickets,
          recentTickets,
        },
      });
    }

    /*
    |--------------------------------------------------------------------------
    | AGENT DASHBOARD
    |--------------------------------------------------------------------------
    */

    if (role === "agent") {
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      const [
        openTickets,
        inProgressTickets,
        closedToday,
        recentTickets,
      ] = await Promise.all([
        Ticket.countDocuments({
          organizationId,
          status: "open",
        }),

        Ticket.countDocuments({
          organizationId,
          status: "in-progress",
        }),

        Ticket.countDocuments({
          organizationId,
          status: "closed",
          resolvedAt: {
            $gte: today,
          },
        }),

        Ticket.find({
          organizationId,
        })
          .populate("createdBy", "name")
          .sort({
            createdAt: -1,
          })
          .limit(5),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          openTickets,
          inProgressTickets,
          closedToday,
          recentTickets,
        },
      });
    }

    /*
    |--------------------------------------------------------------------------
    | USER DASHBOARD
    |--------------------------------------------------------------------------
    */

    const [
      myOpenTickets,
      myClosedTickets,
      recentTickets,
    ] = await Promise.all([
      Ticket.countDocuments({
        organizationId,
        createdBy: _id,
        status: "open",
      }),

      Ticket.countDocuments({
        organizationId,
        createdBy: _id,
        status: "closed",
      }),

      Ticket.find({
        organizationId,
        createdBy: _id,
      })
        .sort({
          createdAt: -1,
        })
        .limit(5),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        myOpenTickets,
        myClosedTickets,
        recentTickets,
      },
    });
  } catch (error) {
    next(error);
  }
};