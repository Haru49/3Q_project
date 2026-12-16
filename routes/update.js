var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", async function (req, res, next) {
    try {
        const id = Number(req.query.id);

        const question_id = await prisma.questions.findMany({
            where: {
                id: id
            }
        })

        if(question_id.length === 0) {
            return res.status(404).send("質問が見つかりません");
        }

        res.render("update", {question: question_id});

    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching data");
    }
});

router.post("/", async function (req, res, next) {
    try {
        const id = Number(req.body.id);

        const title = (req.body.title || "").trim();
        const content = (req.body.content || "").trim();
        const category = (req.body.category || "").trim();

        if (title === "" || content === "" || category === "") {
            return res.status(400).send("必須項目を入力してください");
        }

        await prisma.questions.update({
            where: {
                id: id
            },
            data: {
                title: title,
                content: content,
                category: category
            }
        })

        res.redirect("/detail?id=" + id);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error updating data");
    }
});

module.exports = router;