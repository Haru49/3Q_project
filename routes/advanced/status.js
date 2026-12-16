var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/", async function (req, res, next) {
    try {

        // ① フォームからデータを受け取る
        const id = Number(req.body.id);
        const resolved = req.body.resolved;

        // ② IDの入力チェック
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send("IDが正しくありません");
        }

        // ③ 状態の入力チェック
        if (resolved !== "true" && resolved !== "false") {
            return res.status(400).send("状態が正しくありません");
        }

        // ④ Boolean型に変換する
        const newResolved = resolved === "true";

        // ⑤ DB内の質問の状態を更新する
        await prisma.questions.update({
            where: {
                id: id
            },
            data: {
                resolved: newResolved
            }
        });

        // ⑥ 質問詳細ページに戻る
        res.redirect("/detail?id=" + id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error updating status");
    }
});

module.exports = router;