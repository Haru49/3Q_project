var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", async function (req, res, next) {
    try {

        // ===== ADVANCED B：ログイン確認 START =====

        if (!req.session.userId) {
            return res.redirect("/auth/login");
        }

        // ===== ADVANCED B：END =====

        const id = Number(req.query.id);

        const question = await prisma.questions.findMany({
            where: {
                id: id
            }
        });

        if (question.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        // ===== ADVANCED B：削除権限の確認 START =====

        if (question[0].user_id !== req.session.userId) {
            return res.status(403).send("削除する権限がありません");
        }

        // ===== ADVANCED B：END =====

        res.render("delete", {
            question: question
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching data");
    }
});


// 質問の削除

router.post("/", async function (req, res, next) {
    try {

        // ===== ADVANCED B：ログイン確認 START =====

        if (!req.session.userId) {
            return res.status(401).send("ログインしてください");
        }

        // ===== ADVANCED B：END =====

        const id = Number(req.body.id);

        // ===== ADVANCED B：削除権限の確認 START =====

        const questions = await prisma.questions.findMany({
            where: {
                id: id
            }
        });

        if (questions.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        if (questions[0].user_id !== req.session.userId) {
            return res.status(403).send("削除する権限がありません");
        }

        // ===== ADVANCED B：END =====

        await prisma.questions.delete({
            where: {
                id: id,

                // ADVANCED B：本人の投稿だけを削除する
                user_id: req.session.userId
            }
        });

        res.redirect("/");

    } catch (error) {
        console.error(error);
        res.status(500).send("Error deleting data");
    }
});


// 回答の削除

router.post("/answer", async function (req, res, next) {
    try {

        // ===== ADVANCED B：ログイン確認 START =====

        if (!req.session.userId) {
            return res.status(401).send("ログインしてください");
        }

        // ===== ADVANCED B：END =====

        const answer_id = Number(req.body.answer_id);
        const question_id = Number(req.body.question_id);

        if (!Number.isInteger(question_id) || question_id <= 0 ||
            !Number.isInteger(answer_id) || answer_id <= 0) {

            return res.status(400).send("IDが正しくありません");
        }

        // ===== ADVANCED B：回答の削除権限確認 START =====

        const answers = await prisma.answers.findMany({
            where: {
                id: answer_id,
                question_id: question_id
            }
        });

        if (answers.length === 0) {
            return res.status(404).send("回答が見つかりません");
        }

        if (answers[0].user_id !== req.session.userId) {
            return res.status(403).send("削除する権限がありません");
        }

        // ===== ADVANCED B：END =====

        await prisma.answers.delete({
            where: {
                id: answer_id,
                question_id: question_id,

                // ADVANCED B：本人の回答だけを削除する
                user_id: req.session.userId
            }
        });

        res.redirect("/detail?id=" + question_id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error deleting answer");
    }
});

module.exports = router;