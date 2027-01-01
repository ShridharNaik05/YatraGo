import User from "../models/user.js";
import Package from "../models/Package.js";
import Enquiry from "../models/Enquiry.js";
import Booking from "../models/Booking.js";

// Get Admin Dashboard Statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalStaff,
      totalPackages,
      activePackages,
      totalEnquiries,
      pendingEnquiries,
      contactedEnquiries,
      quotedEnquiries,
      acceptedEnquiries,
      rejectedEnquiries,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      completedBookings,
      revenueResult,
      recentBookings,
      recentEnquiries,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "staff" }),

      Package.countDocuments(),
      Package.countDocuments({ isActive: true }),

      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "pending" }),
      Enquiry.countDocuments({ status: "contacted" }),
      Enquiry.countDocuments({ status: "quoted" }),
      Enquiry.countDocuments({ status: "accepted" }),
      Enquiry.countDocuments({ status: "rejected" }),

      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "confirmed" }),
      Booking.countDocuments({ status: "cancelled" }),
      Booking.countDocuments({ status: "completed" }),

      // Revenue excludes pending and cancelled bookings
      Booking.aggregate([
        {
          $match: {
            status: { $in: ["confirmed", "completed"] },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
      ]),

      Booking.find()
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .limit(5),

      Enquiry.find()
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    res.status(200).json({
      success: true,
      message: "Admin dashboard statistics fetched successfully",

      admin: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },

      statistics: {
        users: {
          total: totalUsers,
          customers: totalCustomers,
          staff: totalStaff,
        },

        packages: {
          total: totalPackages,
          active: activePackages,
        },

        enquiries: {
          total: totalEnquiries,
          pending: pendingEnquiries,
          contacted: contactedEnquiries,
          quoted: quotedEnquiries,
          accepted: acceptedEnquiries,
          rejected: rejectedEnquiries,
        },

        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          confirmed: confirmedBookings,
          cancelled: cancelledBookings,
          completed: completedBookings,
        },

        revenue: {
          total: totalRevenue,
          currency: "INR",
        },
      },

      recentBookings,
      recentEnquiries,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch admin dashboard statistics",
      error: error.message,
    });
  }
};
