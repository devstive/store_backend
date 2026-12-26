const createCrudController = (Model, resourceName) => {

    // GET ALL
    const getAll = async (req, res, next) => {
        try {
            const data = await Model.findAll();

            return res.status(200).json({
                success: true,
                message: `${resourceName} fetched successfully`,
                data
            });

        } catch (error) {
            next(error);
        }
    };

    // GET SINGLE
    const getOne = async (req, res, next) => {
        try {
            const data = await Model.findByPk(req.params.id);

            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: `${resourceName} not found`
                });
            }

            return res.status(200).json({
                success: true,
                data
            });

        } catch (error) {
            next(error);
        }
    };

    // CREATE
 const create = async (req, res, next) => {
    try {
        console.log("PRODUCT REQUEST BODY:", req.body);

        if (!req.body) {
            return res.status(400).json({
                success: false,
                message: "Product data is missing"
            });
        }

        const data = await Model.create(req.body);

        return res.status(201).json({
            success: true,
            message: `${resourceName} created successfully`,
            data
        });

    } catch (error) {
        next(error);
    }
};
    // UPDATE
    const update = async (req, res, next) => {
        try {
            const data = await Model.findByPk(req.params.id);

            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: `${resourceName} not found`
                });
            }

            await data.update(req.body);

            return res.status(200).json({
                success: true,
                message: `${resourceName} updated successfully`,
                data
            });

        } catch (error) {
            next(error);
        }
    };

    // DELETE
    const remove = async (req, res, next) => {
        try {
            const data = await Model.findByPk(req.params.id);

            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: `${resourceName} not found`
                });
            }

            await data.destroy();

            return res.status(200).json({
                success: true,
                message: `${resourceName} deleted successfully`
            });

        } catch (error) {
            next(error);
        }
    };

    return {
        getAll,
        getOne,
        create,
        update,
        remove
    };
};

module.exports = createCrudController;