const express = require('express');
const cors = require('cors');
require('dotenv').config();
const router = require('./routes/leadRoutes');

const app = express();

app.use(cors());
app.use(express.json());
console.log(process.env.DB_PASSWORD);
app.use('/', router)

app.listen(5000, () => {
  console.log("Server running on port 5000");
});