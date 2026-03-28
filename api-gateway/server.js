require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(cors());
app.use(express.json());

/* USER SERVICE */
app.use(
  "/users",
  createProxyMiddleware({
    target: process.env.USER_SERVICE_URL,
    changeOrigin: true
  })
);

/* COMPLAINT SERVICE */
app.use(
  "/complaints",
  createProxyMiddleware({
    target: process.env.COMPLAINT_SERVICE_URL,
    changeOrigin: true
  })
);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});