
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// ===== ADVANCED A：Sessionの準備 START =====

require('dotenv/config');
var session = require('express-session');

// ===== DEPLOY：Sessionの永続化 START =====

const { Pool } = require('pg');
const PgSession = require('connect-pg-simple')(session);

const sessionPool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// ===== DEPLOY：END =====

// ===== ADVANCED A：END =====


// ===== ADVANCED F：Prismaの準備 START =====

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// ===== ADVANCED F：END =====


var indexRouter = require('./routes/index');
var searchRouter = require('./routes/search');
var createRouter = require('./routes/create');
var deleteRouter = require('./routes/delete');
var detailRouter = require('./routes/detail');
var updateRouter = require('./routes/update');

var statusRouter = require('./routes/advanced/status');

// ===== ADVANCED A：認証ルーター =====

var authRouter = require('./routes/advanced/auth');

// ===== ADVANCED C：ベストアンサールーター START =====

var bestAnswerRouter = require('./routes/advanced/bestAnswer');

// ===== ADVANCED C：END =====


// ===== ADVANCED D：いいねルーター START =====

var likesRouter = require('./routes/advanced/likes');

// ===== ADVANCED D：END =====


// ===== ADVANCED F：通知ルーター START =====

var notificationsRouter = require('./routes/advanced/notifications');

// ===== ADVANCED F：END =====


var app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());


// ===== ADVANCED A：Sessionの設定 START =====

// ===== DEPLOY：VercelのHTTPS接続への対応 START =====

if (process.env.VERCEL) {
    app.set('trust proxy', 1);
}

// ===== DEPLOY：END =====

app.use(session({

    // ===== DEPLOY：Sessionの永続化 START =====

    store: new PgSession({
        pool: sessionPool,
        tableName: 'session',
        createTableIfMissing: true,
        pruneSessionInterval: false
    }),

    // ===== DEPLOY：END =====

    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,

        // DEPLOY：VercelではHTTPS通信のみCookieを送信
        secure: Boolean(process.env.VERCEL),

        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// ===== ADVANCED A：END =====


// ===== ADVANCED A：ログイン情報をEJSに渡す =====

app.use(function(req, res, next) {
    res.locals.userId = req.session.userId || null;
    res.locals.username = req.session.username || null;
    next();
});

// ===== ADVANCED A：END =====


app.use(express.static(path.join(__dirname, 'public')));


// ===== ADVANCED F：未読通知件数の取得 START =====

app.use(async function(req, res, next) {
    try {

        res.locals.unreadCount = 0;

        if (req.session.userId &&
            req.method === "GET" &&
            req.path === "/") {

            res.locals.unreadCount = await prisma.notifications.count({
                where: {
                    user_id: req.session.userId,
                    is_read: false
                }
            });

        }

        next();

    } catch (error) {
        next(error);
    }
});

// ===== ADVANCED F：END =====


app.use('/', indexRouter);
app.use('/search', searchRouter);
app.use('/create', createRouter);
app.use('/delete', deleteRouter);
app.use('/detail', detailRouter);
app.use('/update', updateRouter);

app.use('/status', statusRouter);
app.use('/auth', authRouter);

// ===== ADVANCED C：ルーティング START =====

app.use('/bestAnswer', bestAnswerRouter);

// ===== ADVANCED C：END =====


// ===== ADVANCED D：ルーティング START =====

app.use('/likes', likesRouter);

// ===== ADVANCED D：END =====


// ===== ADVANCED F：ルーティング START =====

app.use('/notifications', notificationsRouter);

// ===== ADVANCED F：END =====


app.use(function(req, res, next) {
    next(createError(404));
});

app.use(function(err, req, res, next) {
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    res.status(err.status || 500);
    res.render('error');
});

module.exports = app;
