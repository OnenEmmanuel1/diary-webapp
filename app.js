const dotenv = require('dotenv').config()
const express = require('express')
const session = require('express-session');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts'); 
const securedRoute = require('./routes/scuredroutes')
const localAuth = require('./routes/localAuth')
const googleAuth = require('./routes/googleAuth')
// const flash = require('connect-flash')
// const flashmessage = require('./middlewere/flashMessage')



const app = express()
app.use(cookieParser());

app.use(express.urlencoded({extended:true}))
app.use(express.static('public'))
app.set('view engine', 'ejs')

// express layout setup
app.use(expressLayouts);
app.set('layout', 'dashboardlayout');


// Session setup
app.use(session({
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    maxAge: 1000 * 60 * 60
  }
}));

// app.use(flash())
// app.use(flashmessage)
// Passport setup
app.use(passport.initialize());
app.use(passport.session());

app.get('/',(req,res)=>{
    res.render('home',{ layout: false })
})

app.use(localAuth)
app.use(securedRoute)
app.use(googleAuth)

const port = process.env.PORT
app.listen(port,()=>{
    console.log(`app running on port ${port}`);
})