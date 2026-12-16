// ===== ADVANCED C：ベストアンサー機能 START =====

var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/", async function (req, res, next) {
    try {

        // ログイン確認

        if (!req.session.userId) {
            return res.status(401).send("ログインしてください");
        }

        const question_id = Number(req.body.question_id);
        const answer_id = Number(req.body.answer_id);

        // IDの確認

        if (!Number.isInteger(question_id) || question_id <= 0 ||
            !Number.isInteger(answer_id) || answer_id <= 0) {

            return res.status(400).send("IDが正しくありません");
        }

        // 質問の取得

        const questions = await prisma.questions.findMany({
            where: {
                id: question_id
            }
        });

        if (questions.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        // 質問者本人か確認する

        if (questions[0].user_id !== req.session.userId) {
            return res.status(403).send("選択する権限がありません");
        }

        // 対象の質問に所属する回答か確認する

        const answers = await prisma.answers.findMany({
            where: {
                id: answer_id,
                question_id: question_id
            }
        });

        if (answers.length === 0) {
            return res.status(404).send("回答が見つかりません");
        }

        // ベストアンサーをDBに保存する

        await prisma.questions.update({
            where: {
                id: question_id,
                user_id: req.session.userId
            },
            data: {
                best_answer_id: answer_id
            }
        });

        res.redirect("/detail?id=" + question_id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error selecting best answer");
    }
});

module.exports = router;

// ===== ADVANCED C：END =====