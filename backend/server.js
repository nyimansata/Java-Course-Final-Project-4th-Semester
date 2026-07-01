const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { Sequelize, DataTypes } = require("sequelize");
const { spawn } = require("child_process");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || "smartstudy-secret";

app.use(cors());
app.use(express.json());

const isSqlite = !process.env.MYSQL_HOST;
const sequelize = isSqlite
  ? new Sequelize({
      dialect: "sqlite",
      storage: path.join(__dirname, "../database.sqlite"),
      logging: false,
    })
  : new Sequelize(
      process.env.DATABASE_URL || "smartstudy",
      process.env.MYSQL_USER || "root",
      process.env.MYSQL_PASSWORD || "",
      {
        host: process.env.MYSQL_HOST || "localhost",
        dialect: "mysql",
        logging: false,
      },
    );

const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
});

const Subject = sequelize.define("Subject", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  difficulty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
  weeklyHours: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 6 },
});

const Assignment = sequelize.define("Assignment", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  subjectId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  dueDate: { type: DataTypes.DATEONLY, allowNull: false },
  estimatedHours: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
  },
  difficulty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
});

const Exam = sequelize.define("Exam", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  subjectId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  examDate: { type: DataTypes.DATEONLY, allowNull: false },
});

const ScheduleEntry = sequelize.define("ScheduleEntry", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  suggestedDay: { type: DataTypes.STRING, allowNull: false },
  recommendedHours: { type: DataTypes.INTEGER, allowNull: false },
  priorityScore: { type: DataTypes.FLOAT, allowNull: false },
});

User.hasMany(Subject, { foreignKey: "userId" });
Subject.belongsTo(User, { foreignKey: "userId" });
User.hasMany(Assignment, { foreignKey: "userId" });
Assignment.belongsTo(User, { foreignKey: "userId" });
User.hasMany(Exam, { foreignKey: "userId" });
Exam.belongsTo(User, { foreignKey: "userId" });
User.hasMany(ScheduleEntry, { foreignKey: "userId" });
ScheduleEntry.belongsTo(User, { foreignKey: "userId" });

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token missing" });

  jwt.verify(token, JWT_SECRET, (error, user) => {
    if (error) return res.status(403).json({ error: "Token invalid" });
    req.user = user;
    next();
  });
}

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res
        .status(400)
        .json({ error: "Please provide name, email, and password." });

    const existing = await User.findOne({ where: { email } });
    if (existing)
      return res.status(409).json({ error: "Email already exists." });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ error: "User not found." });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials." });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/subjects", authenticateToken, async (req, res) => {
  const subjects = await Subject.findAll({
    where: { userId: req.user.id },
    order: [["id", "DESC"]],
  });
  res.json(subjects);
});

app.post("/api/subjects", authenticateToken, async (req, res) => {
  try {
    const subject = await Subject.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ subject });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/assignments", authenticateToken, async (req, res) => {
  const assignments = await Assignment.findAll({
    where: { userId: req.user.id },
    order: [["id", "DESC"]],
  });
  res.json(assignments);
});

app.post("/api/assignments", authenticateToken, async (req, res) => {
  try {
    const assignment = await Assignment.create({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json({ assignment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/exams", authenticateToken, async (req, res) => {
  const exams = await Exam.findAll({
    where: { userId: req.user.id },
    order: [["id", "DESC"]],
  });
  res.json(exams);
});

app.post("/api/exams", authenticateToken, async (req, res) => {
  try {
    const exam = await Exam.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ exam });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/schedules", authenticateToken, async (req, res) => {
  try {
    const schedules = await ScheduleEntry.findAll({
      where: { userId: req.user.id },
      order: [["id", "DESC"]],
    });
    res.json({ schedules });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/schedule", authenticateToken, async (req, res) => {
  try {
    const [subjects, assignments, exams] = await Promise.all([
      Subject.findAll({ where: { userId: req.user.id } }),
      Assignment.findAll({ where: { userId: req.user.id } }),
      Exam.findAll({ where: { userId: req.user.id } }),
    ]);

    const payload = {
      subjects: subjects.map((item) => item.toJSON()),
      assignments: assignments.map((item) => item.toJSON()),
      exams: exams.map((item) => item.toJSON()),
    };

    const python = spawn(
      process.execPath,
      [path.join(__dirname, "../python/scheduler.py")],
      { cwd: path.join(__dirname, "..") },
    );
    let output = "";
    let errorOutput = "";

    python.stdout.on("data", (data) => {
      output += data.toString();
    });

    python.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    python.on("close", async (code) => {
      if (code !== 0) {
        return res
          .status(500)
          .json({ error: errorOutput || "Python scheduler failed" });
      }

      try {
        const parsed = JSON.parse(output);
        await ScheduleEntry.destroy({ where: { userId: req.user.id } });
        const scheduleEntries = await ScheduleEntry.bulkCreate(
          parsed.schedule.map((entry) => ({
            userId: req.user.id,
            title: entry.title,
            type: entry.type,
            suggestedDay: entry.suggestedDay,
            recommendedHours: entry.recommendedHours,
            priorityScore: entry.priorityScore,
          })),
        );
        res.json({ schedule: scheduleEntries.map((entry) => entry.toJSON()) });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    python.stdin.write(JSON.stringify(payload));
    python.stdin.end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    app.listen(PORT, () => {
      console.log(`SmartStudy backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to database:", error);
    process.exit(1);
  }
}

startServer();
