var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/", async function (req, res, next) {
    try {
        const keyword = (req.body.keyword || "").trim();
        const category = (req.body.category || "").trim();
        
        // ===== ADVANCED E：追加の検索条件を受け取る START =====
        const resolved = req.body.resolved || "";
        const sort = req.body.sort || "date";
        // ===== ADVANCED E：END =====


        // 基本機能：検索条件の作成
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


        // ===== ADVANCED E：解決状態による絞り込み START =====
        if (resolved === "true" || resolved === "false") {
            where.resolved = resolved === "true";
        }
        // ===== ADVANCED E：END =====

        // ===== ADVANCED E：並べ替え条件の作成 START =====
        let orderBy = {
            date: "desc"
        };
        if (sort === "answers") {
            orderBy = {
                answers: {
                    _count: "desc"
                }
            };
        }
        // ===== ADVANCED E：END =====

        // DBから条件に一致する質問を取得する
        const questions = await prisma.questions.findMany({
            where: where,
            // ADVANCED E：並べ替え条件を変更
            orderBy: orderBy,
            // ===== ADVANCED E：回答件数の取得 START =====
            include: {
                _count: {
                    select: {
                        answers: true
                    }
                }
            }
            // ===== ADVANCED E：END =====
        });

        // EJSに検索結果を渡す
        res.render("search", {
            questions: questions,
            keyword: keyword,
            category: category,
            // ===== ADVANCED E：追加データの受け渡し START =====
            resolved: resolved,
            sort: sort
            // ===== ADVANCED E：END =====
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error searching data");
    }
});

module.exports = router;