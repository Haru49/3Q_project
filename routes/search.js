var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/", async function (req, res, next) {
    try {
        const keyword = (req.body.keyword || "").trim();
        const category = (req.body.category || "").trim();

        const where = {};

        if (keyword !== "") {
            where.OR = [
                { title: { contains: keyword } },
                { content: { contains: keyword } }
            ];
        }

        if (category !== "") {
            where.category = category;
        }

        const questions = await prisma.questions.findMany({
            where: where,
            orderBy: {
                date: "desc"
            }
        });

        res.render("search", {
            questions: questions,
            keyword: keyword,
            category: category
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error searching data");
    }
});

module.exports = router;