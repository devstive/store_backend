const {User,Product,Order,OrderItem,Inventory} = require("../Model");


const getDashboard = async (req, res, next) => {
    try {
        const supplierId = req.user.id;

        const [
            totalProducts,
            totalOrders,
            totalInventory
        ] = await Promise.all([
            Product.count({
                where: { supplierId }
            }),

            OrderItem.count({
                where: { supplierId }
            }),

            Inventory.count({
                where: { supplierId }
            })
        ]);

        res.status(200).json({
            success: true,
            message: "Supplier dashboard fetched successfully",
            data: {
                totalProducts,
                totalOrders,
                totalInventory
            }
        });

    } catch (error) {
        next(error);
    }
};


const getProfile = async (req, res, next) => {
    try {
        const supplier = await User.findByPk(req.user.id, {
            attributes: {
                exclude: ["password"]
            }
        });

        if (!supplier || supplier.role !== "supplier") {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Supplier profile fetched successfully",
            data: supplier
        });

    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const { name, phone } = req.body;

        const supplier = await User.findByPk(req.user.id);

        if (!supplier || supplier.role !== "supplier") {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        }

        await supplier.update({
            ...(name !== undefined && { name }),
            ...(phone !== undefined && { phone })
        });

        res.status(200).json({
            success: true,
            message: "Supplier profile updated successfully",
            data: {
                id: supplier.id,
                name: supplier.name,
                email: supplier.email,
                phone: supplier.phone
            }
        });

    } catch (error) {
        next(error);
    }
};

const getMyProducts = async (req, res, next) => {
    try {
        const products = await Product.findAll({
            where: {
                supplierId: req.user.id
            },
            order: [["createdAt", "DESC"]]
        });

        res.status(200).json({
            success: true,
            message: "Supplier products fetched successfully",
            total: products.length,
            data: products
        });

    } catch (error) {
        next(error);
    }
};


const getMyOrders = async (req, res, next) => {
    try {
        const orders = await OrderItem.findAll({
            where: {
                supplierId: req.user.id
            },
            include: [
                {
                    model: Order
                },
                {
                    model: Product
                }
            ],
            order: [["createdAt", "DESC"]]
        });

        res.status(200).json({
            success: true,
            message: "Supplier orders fetched successfully",
            total: orders.length,
            data: orders
        });

    } catch (error) {
        next(error);
    }
};

const getMyInventory = async (req, res, next) => {
    try {
        const inventory = await Inventory.findAll({
            where: {
                supplierId: req.user.id
            },
            order: [["createdAt", "DESC"]]
        });

        res.status(200).json({
            success: true,
            message: "Supplier inventory fetched successfully",
            total: inventory.length,
            data: inventory
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getDashboard,
    getProfile,
    updateProfile,
    getMyProducts,
    getMyOrders,
    getMyInventory
};
