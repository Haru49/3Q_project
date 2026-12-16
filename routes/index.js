var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", async function (req, res, next) {
  try {
    const questions = await prisma.questions.findMany({
        orderBy: {
            date: "desc"
        }
    });

    res.render("index", {questions: questions});

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching data");
  }
});

module.exports = router;