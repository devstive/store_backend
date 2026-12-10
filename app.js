const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());

// Parse JSON data
app.use(express.json());

// Parse URL encoded data
app.use(express.urlencoded({
  extended: true
}));

// Serve uploaded images
app.use(
  "/uploads",express.static(path.join(__dirname, "uploads"))
);


const Routes = require("./Routes/index.Routes");

app.use("/api/v1", Routes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "E-commerce API is running successfully"
  });
});


const NotFound = require("./Middleware/NotFound");

app.use(NotFound);

const ErrorHandler = require("./Middleware/ErrorHandler");

app.use(ErrorHandler);

module.exports = app;
