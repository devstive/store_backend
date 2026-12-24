const { Op, literal } = require("sequelize");

const {
  User,
  Product,
  Order,
  Payment,
  Inventory,
  Return,
  Notification,
} = require("../Model");

// ======================================
// ADMIN DASHBOARD
// ======================================

const getDashboard = async (req, res, next) => {
  try {
    const currentYear = new Date().getFullYear();

    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear + 1, 0, 1);

    const lowStockCondition = literal(
      '"Inventory"."quantity" <= "Inventory"."low_stock_limit"'
    );

    const [
      totalUsers,
      totalProducts,
      totalOrders,
      totalCustomers,
      totalSuppliers,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      totalSales,
      monthlySales,
      recentOrders,
      lowStockItems,
      totalReturns,
      pendingReturns,
      unreadNotifications,
    ] = await Promise.all([
      User.count(),

      Product.count(),

      Order.count(),

      User.count({
        where: { role: "customer" },
      }),

      User.count({
        where: { role: "supplier" },
      }),

      Order.count({
        where: { status: "pending" },
      }),

      Order.count({
        where: { status: "delivered" },
      }),

      Order.count({
        where: { status: "cancelled" },
      }),

      // Total Sales: Paid Payments Only
      Payment.sum("amount", {
        where: { status: "paid" },
      }),

      // Monthly Sales
      Payment.findAll({
        attributes: [
          [
            literal(
              'EXTRACT(MONTH FROM "Payment"."paid_at")'
            ),
            "month",
          ],
          [
            literal(
              'COALESCE(SUM("Payment"."amount"), 0)'
            ),
            "totalSales",
          ],
        ],

        where: {
          status: "paid",
          paidAt: {
            [Op.gte]: startDate,
            [Op.lt]: endDate,
          },
        },

        group: [
          literal(
            'EXTRACT(MONTH FROM "Payment"."paid_at")'
          ),
        ],

        order: [[literal("month"), "ASC"]],
        raw: true,
      }),

      // Recent Orders
      Order.findAll({
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "fullName", "email"],
          },
        ],

        order: [["createdAt", "DESC"]],
        limit: 5,
      }),

      // Low Stock Products
      Inventory.findAll({
        where: lowStockCondition,

        attributes: [
          "id",
          "productId",
          "variantId",
          "quantity",
          "lowStockLimit",
        ],

        order: [["quantity", "ASC"]],
        limit: 10,
      }),

      // Total Returns
      Return.count(),

      // Pending Returns
      Return.count({
        where: { status: "requested" },
      }),

      // Unread Notifications
      Notification.count({
        where: { isRead: false },
      }),
    ]);

    // Monthly Sales Formatting
    const salesMap = new Map(
      monthlySales.map((item) => [
        Number(item.month),
        Number(item.totalSales || 0),
      ])
    );

    const completeMonthlySales = Array.from(
      { length: 12 },
      (_, index) => ({
        month: index + 1,
        totalSales: salesMap.get(index + 1) || 0,
      })
    );

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",

      statistics: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalCustomers,
        totalSuppliers,
        totalSales: Number(totalSales || 0),
      },

      orderStatistics: {
        pending: pendingOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
      },

      inventoryStatistics: {
        lowStockCount: lowStockItems.length,
        lowStockItems,
      },

      returnStatistics: {
        totalReturns,
        pendingReturns,
      },

      unreadNotifications,

      recentOrders,

      monthlySales: completeMonthlySales,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET ALL USERS
// ======================================

const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      attributes: {
        exclude: ["password"],
      },

      limit,
      offset,

      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",

      data: rows,

      pagination: {
        totalUsers: count,
        currentPage: page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET SINGLE USER
// ======================================

const getSingleUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: {
        exclude: ["password"],
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE USER STATUS
// ======================================

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["active", "blocked"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use active or blocked.",
      });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (Number(req.user.id) === Number(user.id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot change your own status",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin account status cannot be changed",
      });
    }

    await user.update({
      status,
      isActive: status === "active",
    });

    return res.status(200).json({
      success: true,
      message: "User status updated successfully",

      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// EXPORT CONTROLLERS
// ======================================

module.exports = {
  getDashboard,
  getAllUsers,
  getSingleUser,
  updateUserStatus,
};
