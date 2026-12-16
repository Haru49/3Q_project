var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", async function (req, res, next) {
    try {

        const id = Number(req.query.id);

        const question = await prisma.questions.findMany({
            where: {
                id: id
            }
        });

        if(question.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        res.render("delete", {question: question});

    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching data");
    }
});

router.post("/", async function (req, res, next) {
    try {
        const id = Number(req.body.id);
        
        await prisma.questions.delete({
            where: {
                id: id
            }
        });
        
        res.redirect("/");
    } catch (error) {
        console.error(error);
        res.status(500).send("Error deleting data");
    }
});

router.post("/answer", async function (req, res, next) {
    try {
        const answer_id = Number(req.body.answer_id);
        const question_id = Number(req.body.question_id);

        if (!Number.isInteger(question_id) || question_id <= 0 || !Number.isInteger(answer_id) || answer_id <= 0) {
            return res.status(400).send("IDが正しくありません");
        }

        await prisma.answers.delete({
            where: {
                id: answer_id,
                question_id: question_id
            }
        });

        res.redirect("/detail?id=" + question_id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error deleting answer");
    }
});

module.exports = router;