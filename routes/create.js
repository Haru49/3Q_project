var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", function (req, res, next) {
    res.render("create");
});

router.post("/", async function (req, res, next) {
    try {
        const title = (req.body.title || "").trim();
        const content = (req.body.content || "").trim();
        const name = (req.body.name || "").trim();
        const category = (req.body.category || "").trim();

        if (title === "" || content === "" || name === "" || category === "") {
            return res.status(400).send("必須項目を入力してください");
        }

        await prisma.questions.create({
            data: {
                title: title,
                content: content,
                name: name,
                category: category
            }
        });

        res.redirect("/");
    } catch (error) {
        console.error(error);
        res.status(500).send("Error creating data");
    }
});

module.exports = router;