// ===== ADVANCED D：いいね機能 START =====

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

        const user_id = req.session.userId;
        const answer_id = Number(req.body.answer_id);
        const question_id = Number(req.body.question_id);
        const action = req.body.action;

        // 入力内容の確認

        if (!Number.isInteger(answer_id) || answer_id <= 0 ||
            !Number.isInteger(question_id) || question_id <= 0) {

            return res.status(400).send("IDが正しくありません");
        }

        if (action !== "like" && action !== "unlike") {
            return res.status(400).send("操作が正しくありません");
        }

        // 回答が存在するか確認

        const answers = await prisma.answers.findMany({
            where: {
                id: answer_id,
                question_id: question_id
            }
        });

        if (answers.length === 0) {
            return res.status(404).send("回答が見つかりません");
        }

        // いいねの登録

        if (action === "like") {

            await prisma.likes.createMany({
                data: [{
                    user_id: user_id,
                    answer_id: answer_id
                }],
                skipDuplicates: true
            });

        // いいねの解除

        } else {

            await prisma.likes.deleteMany({
                where: {
                    user_id: user_id,
                    answer_id: answer_id
                }
            });

        }

        res.redirect("/detail?id=" + question_id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error processing like");
    }
});

module.exports = router;

// ===== ADVANCED D：END =====