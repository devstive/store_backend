const cors = require("cors");
const env = require("./env");

const allowedOrigins = env.CLIENT_URL
  .split(",")
  .map((url) => url.trim());

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without origin (Postman, server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },

  credentials: true,

  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS",],
  allowedHeaders: [
    "Content-Type","Authorization",],
};

module.exports = cors(corsOptions);

