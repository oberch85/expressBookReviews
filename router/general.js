const express = require('express');
const axios = require('axios'); // ✅ for async HTTP requests
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// ✅ Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  const userExists = users.find(user => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "Username already exists." });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered." });
});


// -------------------------------------------------------------------
// (1) Get list of books using Promise callbacks or async/await + Axios
// -------------------------------------------------------------------

public_users.get('/', async (req, res) => {
  try {
    const response = await axios.get('http://localhost:5000/');
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books", error: err.message });
  }
});

// OR using Promises (callback style):
/*
public_users.get('/', (req, res) => {
  axios.get('http://localhost:5000/')
    .then(response => res.status(200).json(response.data))
    .catch(err => res.status(500).json({ message: "Error fetching books", error: err.message }));
});
*/


// -------------------------------------------------------------------
// (2) Get book details based on ISBN using async/await + Axios
// -------------------------------------------------------------------

public_users.get('/isbn/:isbn', async (req, res) => {
  const { isbn } = req.params;
  try {
    const response = await axios.get(`http://localhost:5000/isbn/${isbn}`);
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(404).json({ message: "Book not found", error: err.message });
  }
});


// -------------------------------------------------------------------
// (3) Get book details based on Author using async/await + Axios
// -------------------------------------------------------------------

public_users.get('/author/:author', async (req, res) => {
  const { author } = req.params;
  try {
    const response = await axios.get(`http://localhost:5000/author/${author}`);
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(404).json({ message: "Author not found", error: err.message });
  }
});


// -------------------------------------------------------------------
// (4) Get book details based on Title using async/await + Axios
// -------------------------------------------------------------------

public_users.get('/title/:title', async (req, res) => {
  const { title } = req.params;
  try {
    const response = await axios.get(`http://localhost:5000/title/${title}`);
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(404).json({ message: "Title not found", error: err.message });
  }
});


// -------------------------------------------------------------------
// (5) Get book reviews (local, not via Axios for simplicity)
// -------------------------------------------------------------------

public_users.get('/review/:isbn', (req, res) => {
  const { isbn } = req.params;
  const book = books[isbn];

  if (book) {
    return res.status(200).json(book.reviews);
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});


module.exports.general = public_users;
