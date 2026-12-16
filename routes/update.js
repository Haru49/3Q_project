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

        const question_id = await prisma.questions.findMany({
            where: {
                id: id
            }
        });

        if (question_id.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        // ===== ADVANCED B：編集権限の確認 START =====

        if (question_id[0].user_id !== req.session.userId) {
            return res.status(403).send("編集する権限がありません");
        }

        // ===== ADVANCED B：END =====

        res.render("update", {
            question: question_id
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

        const id = Number(req.body.id);

        const title = (req.body.title || "").trim();
        const content = (req.body.content || "").trim();
        const category = (req.body.category || "").trim();

        if (title === "" || content === "" || category === "") {
            return res.status(400).send("必須項目を入力してください");
        }

        // ===== ADVANCED B：編集権限の確認 START =====

        const questions = await prisma.questions.findMany({
            where: {
                id: id
            }
        });

        if (questions.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        if (questions[0].user_id !== req.session.userId) {
            return res.status(403).send("編集する権限がありません");
        }

        // ===== ADVANCED B：END =====

        await prisma.questions.update({
            where: {
                id: id,

                // ADVANCED B：本人の投稿だけを更新する
                user_id: req.session.userId
            },
            data: {
                title: title,
                content: content,
                category: category
            }
        });

        res.redirect("/detail?id=" + id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error updating data");
    }
});

module.exports = router;