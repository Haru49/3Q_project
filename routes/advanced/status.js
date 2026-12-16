// ===== ADVANCED G：解決状態の管理 =====

var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/", async function (req, res, next) {
    try {

        // ===== ADVANCED B：ログイン確認 START =====

        if (!req.session.userId) {
            return res.status(401).send("ログインしてください");
        }

        // ===== ADVANCED B：END =====

        const id = Number(req.body.id);
        const resolved = req.body.resolved;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send("IDが正しくありません");
        }

        if (resolved !== "true" && resolved !== "false") {
            return res.status(400).send("状態が正しくありません");
        }

        const newResolved = resolved === "true";

        // ===== ADVANCED B：状態変更の権限確認 START =====

        const questions = await prisma.questions.findMany({
            where: {
                id: id
            }
        });

        if (questions.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        if (questions[0].user_id !== req.session.userId) {
            return res.status(403).send("変更する権限がありません");
        }

        // ===== ADVANCED B：END =====

        await prisma.questions.update({
            where: {
                id: id,

                // ADVANCED B：本人の質問だけを更新する
                user_id: req.session.userId
            },
            data: {
                resolved: newResolved
            }
        });

        res.redirect("/detail?id=" + id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error updating status");
    }
});

module.exports = router;