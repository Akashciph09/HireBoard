const mongoose = require("mongoose");

let connection;

module.exports = () => {
    connection ??= mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000
    }).catch((error) => {
        connection = undefined;
        throw error;
    });
    return connection;
};
