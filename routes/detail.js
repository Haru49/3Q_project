var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", async function (req, res, next) {
    try {

        const id = Number(req.query.id);

        const questions = await prisma.questions.findMany({
            where: {
                id: id
            }
        });

        if (questions.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        const answers = await prisma.answers.findMany({
            where: {
                question_id: id
            },

            // ===== ADVANCED D：いいね情報の取得 START =====

            include: {
                likes: true
            }

            // ===== ADVANCED D：END =====

        });

        res.render("detail.ejs", {
            questions: questions,
            answers: answers
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching data");
    }
});

router.post("/", async function (req, res, next) {
    try {

        // ===== ADVANCED B：ログイン確認 START =====

        if (!req.session.userId) {
            return res.status(401).send("ログインしてください");
        }

        // ===== ADVANCED B：END =====


        const content = (req.body.content || "").trim();
        const question_id = Number(req.body.question_id);


        // ===== ADVANCED B：回答者情報の取得 START =====

        const name = req.session.username;
        const user_id = req.session.userId;

        // ===== ADVANCED B：END =====


        if (name === "" || content === "" ||
            !Number.isInteger(question_id) || question_id <= 0) {

            return res.status(400).send("必須項目を入力してください");
        }

        const questions = await prisma.questions.findMany({
            where: {
                id: question_id
            }
        });

        if (questions.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }


        // ===== ADVANCED F：回答と通知の登録 START =====

        await prisma.$transaction(async function (tx) {

            const newAnswer = await tx.answers.create({
                data: {
                    name: name,
                    content: content,
                    question_id: question_id,

                    // ADVANCED B：回答者IDを保存
                    user_id: user_id
                }
            });

            const questionUserId = questions[0].user_id;

            // 質問者本人への自己通知を除外する

            if (questionUserId !== null &&
                questionUserId !== user_id) {

                await tx.notifications.create({
                    data: {
                        user_id: questionUserId,
                        question_id: question_id,
                        answer_id: newAnswer.id
                    }
                });

            }

        });

        // ===== ADVANCED F：END =====


        res.redirect("/detail?id=" + question_id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error creating answer");
    }
});

module.exports = router;