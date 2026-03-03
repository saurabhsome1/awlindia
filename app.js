const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const path = require('path');
const csrf = require('csurf');
const url = require('url');
const flash = require('connect-flash');
const moment = require('moment');
const dbConfig = require("./config/db.config");
const db = require("./models");
const Role = db.role;
const cors = require('cors');
const nodeCron = require('node-cron');
const shellJs = require('shelljs');
const compression = require('compression');



db.mongoose.set("strictQuery", false);
db.mongoose
  .connect(`mongodb://${dbConfig.USER}:${encodeURIComponent(dbConfig.PASSWORD)}@${dbConfig.HOST}:${dbConfig.PORT}/${dbConfig.DB}?authSource=${dbConfig.AUTH_DB}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("Successfully connect to MongoDB.");
    initial();
  })
  .catch(err => {
    console.error("Connection error", err);
  });


const webRoutes = require('./routes/web');

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'resource/views');

app.use(express.json());
app.use(compression());
app.use(express.static('public'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
app.use(bodyParser.urlencoded({
  extended: true
}))

// app.use(cors());
app.use(cors({
  origin: '*'
}));
// app.use(csrf({ cookie: true }));
const csrfInstance = csrf({
  cookie: true
});

app.use(session({
  name: "my-session-name",
  secret: 'keyboard cat',
  resave: true,
  saveUninitialized: false,
  cookie: {
    maxAge: 60000
  },
  // cookie: { secure: true, httpOnly: true }
}));
app.use(flash());
app.use((req, resp, next) => {
  if (req.path === '/payment/razorpay-payment') {
    // This skips CSRF - route will be unprotected
  } else {
    resp.locals.csrfToken = csrfInstance;
  }
  resp.locals.moment = moment;
  resp.locals.auth = req.session.auth ? req.session.auth : false;
  resp.locals.username = req.session.username ? req.session.username : '';
  resp.locals.roles = req.session.roles ? req.session.roles : '';
  resp.locals.role_permissions = req.session.role_permissions ? req.session.role_permissions : '';
  resp.locals.routeName = req.originalUrl.split('/')[1];
  resp.locals.query = req.query;
  resp.locals.message = req.flash();
  resp.locals.baseUrl = req.headers.host;
  resp.locals.pathname = url.parse(req.url).pathname;
  next();

});

app.use(webRoutes);

app.use((req, resp, next) => {
  resp.status(404).render('errors/404');
});

app.use((error, req, resp, next) => {
  resp.status(500).render('errors/500', {
    error: error
  });
});





app.listen(8001);

function initial() {
  Role.estimatedDocumentCount((err, count) => {
    if (!err && count === 0) {

      new Role({
        name: "Super Admin"
      }).save(err => {
        if (err) {
          console.log("error", err);
        }

        console.log("added 'admin' to roles collection");
      });
    }
  });

  db.user.estimatedDocumentCount(async (err, count) => {
    if (!err && count === 0) {
      let role = await Role.findOne({
        name: 'Super Admin'
      }).exec();

      new db.user({
          name: "Super Admin",
          email: 'admin@admin.com',
          password: 12345678,
          status: 1
        }).save()
        .then((result) => {
          new db.UserHasRole({
              UserId: result.id,
              RoleId: role._id,
            }).save()
            .then(() => {
              console.log("added admin account to users collection");
            })
            .catch((err) => {
              console.error("Error while assigning role to user:", err);
            });
        })
        .catch((err) => {
          console.error("Error while saving user:", err);
        });
    }
  })
}