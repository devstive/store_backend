
const { Op, literal } = require("sequelize");
const { User, Product, Order, Payment } = require("../Model");

const getDashboard = async (req, res, next) => {
  try {
    const currentYear = new Date().getFullYear();
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear + 1, 0, 1);

    const [
      totalUsers,
      totalProducts,
      totalOrders,
      totalCustomers,
      totalSuppliers,
      totalPendingOrders,
      totalDeliveredOrders,
      totalCancelledOrders,
      recentOrders,
      salesResult,
      monthlySales
    ] = await Promise.all([
      User.count(),

      Product.count(),

      Order.count(),

      User.count({
        where: { role: "customer" }
      }),

      User.count({
        where: { role: "supplier" }
      }),

      Order.count({
        where: { status: "pending" }
      }),

      Order.count({
        where: { status: "delivered" }
      }),

      Order.count({
        where: { status: "cancelled" }
      }),

      // Recent Orders
      Order.findAll({
        attributes: [
          "id",
          "orderNumber",
          "totalAmount",
          "discountAmount",
          "finalAmount",
          "status",
          "createdAt",
          "userId"
        ],

        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "fullName", "email"]
          }
        ],

        order: [["createdAt", "DESC"]],
        limit: 5
      }),

      // Total Sales: Paid Payments Only
      Payment.sum("amount", {
        where: {
          status: "paid"
        }
      }),

      // Monthly Sales: Paid Payments Only
      Payment.findAll({
        attributes: [
          [
            literal(
              'EXTRACT(MONTH FROM "Order"."created_at")'
            ),
            "month"
          ],
          [
            literal(
              'COALESCE(SUM("Payment"."amount"), 0)'
            ),
            "totalSales"
          ]
        ],

        where: {
          status: "paid"
        },

        include: [
          {
            model: Order,
            attributes: [],
            required: true,
            where: {
              createdAt: {
                [Op.gte]: startDate,
                [Op.lt]: endDate
              }
            }
          }
        ],

        group: [
          literal(
            'EXTRACT(MONTH FROM "Order"."created_at")'
          )
        ],

        order: [
          [literal("month"), "ASC"]
        ],

        raw: true
      })
    ]);

    // Monthly Sales Map
    const salesMap = new Map(
      monthlySales.map((item) => [
        Number(item.month),
        Number(item.totalSales || 0)
      ])
    );

    // Return all 12 months
    const completeMonthlySales = Array.from(
      { length: 12 },
      (_, index) => ({
        month: index + 1,
        totalSales: salesMap.get(index + 1) || 0
      })
    );

    return res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully",

      data: {
        year: currentYear,

        statistics: {
          totalUsers,
          totalProducts,
          totalOrders,
          totalCustomers,
          totalSuppliers,
          totalSales: Number(salesResult || 0)
        },

        orderStatistics: {
          pending: totalPendingOrders,
          delivered: totalDeliveredOrders,
          cancelled: totalCancelledOrders
        },

        recentOrders,

        monthlySales: completeMonthlySales
      }
    });

  } catch (error) {
    next(error);
  }
};


// Get All Users
const getAllUsers = async (req, res, next) => {
  try {
    const requestedPage = Number(req.query.page);
    const requestedLimit = Number(req.query.limit);

    const page =
      Number.isInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const limit =
      Number.isInteger(requestedLimit) && requestedLimit > 0
        ? Math.min(requestedLimit, 100)
        : 10;

    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      attributes: {
        exclude: ["password"]
      },

      limit,
      offset,

      order: [["createdAt", "DESC"]]
    });

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: rows,

      pagination: {
        totalUsers: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit
      }
    });

  } catch (error) {
    next(error);
  }
};


// Get Single User
const getSingleUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: {
        exclude: ["password"]
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user
    });

  } catch (error) {
    next(error);
  }
};


// Update User Status
const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or blocked"
      });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (String(user.id) === String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot change your own account status"
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be blocked here"
      });
    }

    await user.update({
      status,
      isActive: status === "active"
    });

    return res.status(200).json({
      success: true,
      message: `User ${status} successfully`,

      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status,
        isActive: user.isActive
      }
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  getDashboard,
  getAllUsers,
  getSingleUser,
  updateUserStatus
};




