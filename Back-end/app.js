const express = require('express');
const connectToDb = require('./Config/connectToDb');
const { errorHandler, notFound } = require('./middlewares/error');
const cors = require("cors");
const helmet = require("helmet");
const hpp = require("hpp");
require('dotenv').config();

// Connection To Db


// Init App
const app = express();

// Middleware
app.use(express.json({limit:"100kb"}));

// Set security HTTP headers
app.use(helmet());

// Prevent Http Parameter Pollution
app.use(hpp());



// Support URL-encoded form bodies (e.g., form submissions)
app.use(express.urlencoded({ extended: true, limit:"100kb" }));

// Cors Policy
// Cors Policy - تعديل هذا الجزء بدقة
app.use(cors({
    origin: [
        "https://shadialhamdo.com", 
        "https://www.shadialhamdo.com",
        process.env.FRONTEND_URL // لإبقاء التوافق مع أي رابط آخر تضعه في البيئة
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

const {rateLimit} = require('express-rate-limit');
if (process.env.TRUST_PROXY_HOPS) app.set('trust proxy',Number(process.env.TRUST_PROXY_HOPS));
const authLimiter=rateLimit({windowMs:15*60*1000,limit:20,standardHeaders:'draft-7',legacyHeaders:false});
const contactLimiter=rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:'draft-7',legacyHeaders:false,skip:req=>req.method!=='POST'});
app.use('/api/auth',authLimiter);
app.use('/api/password',authLimiter);
app.use('/api/messages',contactLimiter);
// Routes Middleware
app.use('/api/auth', require('./routes/authRoute'));
app.use('/api/projects', require('./routes/projectsRoute'));
app.use('/api/users', require('./routes/usersRoute'));
app.use('/api/messages', require('./routes/messagesRoute'));
app.use('/api/cv', require('./routes/cvRoute'));
app.use('/api/categories', require('./routes/categoriesRoute'));
app.use('/api/password', require('./routes/passwordRoute'));

app.get("/healthz", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});
// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);
// Running The Server
const PORT = process.env.PORT || 5000;
if (require.main === module) {
    connectToDb().then(()=>app.listen(PORT,()=>console.log(`Server is Running On Port ${PORT}`))).catch(()=>{console.error("Database startup failed");process.exit(1)});
}

module.exports = app;