// index.js
const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Initialize session middleware for /customer routes
app.use("/customer", session({
    secret: "fingerprint_customer",
    resave: true,
    saveUninitialized: true
}));

// 🔒 Authentication middleware for protected routes
app.use("/customer/auth/*", function auth(req, res, next) {
    // Check if user is logged in and has a valid access token
    if (req.session.authorization) {
        let token = req.session.authorization['accessToken'];

        // Verify JWT token
        jwt.verify(token, "access", (err, user) => {
            if (!err) {
                req.user = user; // Attach decoded user info
                next(); // Proceed to next middleware/route
            } else {
                return res.status(401).json({ message: "User not authenticated" });
            }
        });
    } else {
        return res.status(401).json({ message: "User not logged in" });
    }
});

// Mount routers
app.use("/customer", customer_routes);
app.use("/", genl_routes);

// Start the server
const PORT = 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
