// ===== ADVANCED A：ログイン・ユーザー管理 =====

var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const bcrypt = require("bcrypt");


// ===== 新規登録画面の表示 =====

router.get("/register", function (req, res, next) {
    res.render("register");
});


// ===== 新規ユーザーの登録（Create） =====

router.post("/register", async function (req, res, next) {
    try {

        // ① フォームからデータを受け取る
        const username = (req.body.username || "").trim();
        const password = req.body.password || "";

        // ② 入力チェック
        if (username === "" || password === "") {
            return res.status(400).send("必須項目を入力してください");
        }

        if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).send("パスワードの長さが正しくありません");
        }

        // ③ ユーザー名の重複を確認する
        const users = await prisma.users.findMany({
            where: {
                username: username
            }
        });

        if (users.length !== 0) {
            return res.status(400).send("既に使用されているユーザー名です");
        }

        // ④ パスワードをハッシュ化する
        const hashedPassword = await bcrypt.hash(password, 10);

        // ⑤ DBにユーザーを登録する
        await prisma.users.create({
            data: {
                username: username,
                password: hashedPassword
            }
        });

        // ⑥ ログイン画面へ移動する
        res.redirect("/auth/login");

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(400).send("既に使用されているユーザー名です");
        }

        console.error(error);
        res.status(500).send("Error registering user");
    }
});


// ===== ログイン画面の表示 =====

router.get("/login", function (req, res, next) {
    res.render("login");
});


// ===== ログイン処理（Read） =====

router.post("/login", async function (req, res, next) {
    try {

        // ① フォームからデータを受け取る
        const username = (req.body.username || "").trim();
        const password = req.body.password || "";

        // ② 入力チェック
        if (username === "" || password === "") {
            return res.status(400).send("必須項目を入力してください");
        }

        // ③ DBからユーザーを取得する
        const users = await prisma.users.findMany({
            where: {
                username: username
            }
        });

        if (users.length === 0) {
            return res.status(401).send("ユーザー名またはパスワードが違います");
        }

        // ④ パスワードを照合する
        const isMatch = await bcrypt.compare(
            password,
            users[0].password
        );

        if (isMatch === false) {
            return res.status(401).send("ユーザー名またはパスワードが違います");
        }

        // ⑤ Sessionを再生成してログイン情報を保存する
        req.session.regenerate(function (error) {

            if (error) {
                return next(error);
            }

            req.session.userId = users[0].id;
            req.session.username = users[0].username;

            // ⑥ 質問一覧へ戻る
            req.session.save(function (error) {

                if (error) {
                    return next(error);
                }

                res.redirect("/");
            });
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error logging in");
    }
});


// ===== ログアウト処理 =====

router.post("/logout", function (req, res, next) {

    // Sessionを削除する
    req.session.destroy(function (error) {

        if (error) {
            return next(error);
        }

        res.clearCookie("connect.sid");
        res.redirect("/");
    });
});

module.exports = router;