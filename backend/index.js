const express = require('express');
const connectDB = require('./db');
const dotenv = require('dotenv');
var cors = require('cors');

dotenv.config();

connectDB();
const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "authToken"],
}));

app.use(express.json());
const PORT = process.env.PORT;

app.get('/', (req, res) => {
  res.send("Student LMS is running!");
})

app.use('/admin', require('./routes/admin'));

const announcementRoutes = require('./routes/announcement'); 
app.use('/admin/announcements', announcementRoutes);
app.use('/announcements', announcementRoutes);

app.use('/assignment', require('./routes/assignment'));
console.log("Loading AUTH ROUTES...");

app.use('/auth', require('./routes/auth'));
app.use('/course', require('./routes/course'));
app.use('/teacher', require('./routes/teacher'));
app.use('/student', require('./routes/student'));

app.listen(PORT, (req, res) => {
  console.log(`Listening at Port http://localhost:${PORT}`);
})