require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db.config");

const PORT = process.env.PORT || 5000;

// START SERVER AFTER DB CONNECT
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port http://localhost:${PORT}`);
    });
};

startServer();
