// ===== ADVANCED F：通知機能 START =====

var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();


// 通知一覧の取得

router.get("/", async function (req, res, next) {
    try {

        if (!req.session.userId) {
            return res.redirect("/auth/login");
        }

        const notifications = await prisma.notifications.findMany({
            where: {
                user_id: req.session.userId
            },
            include: {
                questions: true,
                answers: true
            },
            orderBy: {
                date: "desc"
            }
        });

        res.render("notifications", {
            notifications: notifications
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching notifications");
    }
});


// 通知を既読にする

router.post("/read", async function (req, res, next) {
    try {

        if (!req.session.userId) {
            return res.status(401).send("ログインしてください");
        }

        const id = Number(req.body.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send("IDが正しくありません");
        }

        const result = await prisma.notifications.updateMany({
            where: {
                id: id,
                user_id: req.session.userId
            },
            data: {
                is_read: true
            }
        });

        if (result.count === 0) {
            return res.status(404).send("通知が見つかりません");
        }

        res.redirect("/notifications");

    } catch (error) {
        console.error(error);
        res.status(500).send("Error updating notification");
    }
});

module.exports = router;

// ===== ADVANCED F：END =====