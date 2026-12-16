var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", function (req, res, next) {

    // ===== ADVANCED B：ログイン確認 START =====

    if (!req.session.userId) {
        return res.redirect("/auth/login");
    }

    // ===== ADVANCED B：END =====

    res.render("create");
});

router.post("/", async function (req, res, next) {
    try {

        // ===== ADVANCED B：ログイン確認 START =====

        if (!req.session.userId) {
            return res.status(401).send("ログインしてください");
        }

        // ===== ADVANCED B：END =====


        const title = (req.body.title || "").trim();
        const content = (req.body.content || "").trim();
        const category = (req.body.category || "").trim();


        // ===== ADVANCED B：投稿者情報の取得 START =====

        const name = req.session.username;
        const user_id = req.session.userId;

        // ===== ADVANCED B：END =====


        if (title === "" || content === "" || name === "" || category === "") {
            return res.status(400).send("必須項目を入力してください");
        }

        await prisma.questions.create({
            data: {
                title: title,
                content: content,
                name: name,
                category: category,

                // ADVANCED B：投稿者IDを保存
                user_id: user_id
            }
        });

        res.redirect("/");

    } catch (error) {
        console.error(error);
        res.status(500).send("Error creating data");
    }
});

module.exports = router;