const { UserModel } = require("../models/userModel.js");

module.exports = (role) => async (req, res, next) => {
    try {
        const user = await UserModel.findById(req.id).select("role");
        if (!user || user.role !== role) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }
        next();
    } catch (error) {
        next(error);
    }
};
