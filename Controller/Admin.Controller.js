const { Op, literal } = require("sequelize");
const { User, Product, Order } = require("../Model");


const getDashboard = async (req, res, next) => {
  try {
    const currentYear = new Date().getFullYear();

    const startDate = new Date(currentYear, 0, 1);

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
        order: [["createdAt", "DESC"]],
        limit: 5
      }),

      // Total Sales (excluding cancelled orders)
      Order.sum("finalAmount", {
        where: {
          status: {
            [Op.ne]: "cancelled"
          }
        }
      }),

      // Monthly Sales
      Order.findAll({
        attributes: [
          [
            literal(
              'EXTRACT(MONTH FROM "Order"."created_at")'
            ),
            "month"
          ],
          [
            literal(
              'SUM("Order"."final_amount")'
            ),
            "totalSales"
          ]
        ],
        where: {
          status: {
            [Op.ne]: "cancelled"
          },
          createdAt: {
            [Op.gte]: startDate
          }
        },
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

    res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully",

      data: {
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

        monthlySales: monthlySales.map((item) => ({
          month: Number(item.month),
          totalSales: Number(item.totalSales)
        }))
      }
    });

  } catch (error) {
    next(error);
  }
};


const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      Number(req.query.page) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      attributes: {
        exclude: ["password"]
      },
      limit,
      offset,
      order: [["createdAt", "DESC"]]
    });

    res.status(200).json({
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

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user
    });

  } catch (error) {
    next(error);
  }
};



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

    // Prevent admin from blocking own account
    if (String(user.id) === String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot change your own account status"
      });
    }

    // Protect admin accounts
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

    res.status(200).json({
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


