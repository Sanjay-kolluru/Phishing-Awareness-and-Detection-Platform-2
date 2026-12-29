const { analyzeUrl } = require("../detection/url");
const { analyzeMessage } = require("../detection/message");
const questions = require("../data/questions");
const Report = require("../models/Report");
const QuizResult = require("../models/QuizResult");

const isText = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const bad = (res, message) => res.status(400).json({ message });

exports.checkUrl = (req, res) => {
  const { url } = req.body || {};
  if (!isText(url, 2000)) return bad(res, "Enter a link of up to 2000 characters");
  res.json(analyzeUrl(url));
};

exports.checkMessage = (req, res) => {
  const { message } = req.body || {};
  if (!isText(message, 5000)) return bad(res, "Enter a message of up to 5000 characters");
  res.json(analyzeMessage(message));
};

exports.getQuiz = (req, res) => res.json(questions.map(({ id, text }) => ({ id, text })));

exports.submitQuiz = async (req, res) => {
  const { answers } = req.body || {};
  if (!Array.isArray(answers)) return bad(res, "Answers are required");
  const results = questions.map((q) => ({
    correct: answers.some((a) => a?.id === q.id && a.answer === q.answer),
    explanation: q.explanation,
  }));
  const score = results.filter((r) => r.correct).length;
  await QuizResult.create({ user: req.user._id, score, total: questions.length });
  res.json({ score, total: questions.length, results });
};

exports.addReport = async (req, res) => {
  const { url, note = "" } = req.body || {};
  if (!isText(url, 2000) || typeof note !== "string" || note.length > 1000) {
    return bad(res, "Enter a link, and keep the note under 1000 characters");
  }
  await Report.create({ url, note, user: req.user._id });
  res.status(201).json({ message: "Report received" });
};

exports.listReports = async (req, res) => {
  res.json(await Report.find().sort("-createdAt").limit(100).select("url note -_id"));
};
