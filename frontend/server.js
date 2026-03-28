const express = require("express");
const axios = require("axios");
const session = require("express-session");

const app = express();
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true,
  })
);

const USER_SERVICE = "http://localhost:3001";
const COMPLAINT_SERVICE = "http://localhost:3002";

/* ================= HOME ================= */
app.get("/", (req, res) => {
  res.send(`
<html>
<head>
<link rel="stylesheet" href="/style.css">
</head>
<body>

<h1>Smart Complaint Management</h1>
<a href="/register">Register</a><br><br>
<a href="/login">Login</a><br><br>
<a href="/complaint">Create Complaint</a><br><br>
<a href="/complaints">View Complaints (Admin Only)</a>

</body>
</html>
`);
});

/* ================= REGISTER ================= */
app.get("/register", (req, res) => {
  res.send(`
<html>
<head>
<link rel="stylesheet" href="/style.css">
</head>
<body>

<h2>Register</h2>
<form method="POST">
  Name: <input name="name"><br><br>
  Email: <input name="email"><br><br>
  Password: <input name="password"><br><br>
  <button>Register</button>
</form>

</body>
</html>
`);
});

app.post("/register", async (req, res) => {
  try {
    await axios.post(`${USER_SERVICE}/users/register`, {
      ...req.body,
      role: "citizen"
    });
    res.send("Registered Successfully <a href='/login'>Login</a>");
  } catch {
    res.send("Error registering user");
  }
});

/* ================= LOGIN ================= */
app.get("/login", (req, res) => {
  res.send(`
<html>
<head>
<link rel="stylesheet" href="/style.css">
</head>
<body>

<h2>Login</h2>
<form method="POST">
  Email: <input name="email"><br><br>
  Password: <input name="password"><br><br>
  <button>Login</button>
</form>

</body>
</html>
`);
});

app.post("/login", async (req, res) => {
  try {
    const response = await axios.post(`${USER_SERVICE}/users/login`, req.body);

    // 🔥 IMPORTANT FIX
    req.session.user = response.data.user;

    res.send("Login Successful <a href='/'>Home</a>");
  } catch {
    res.send("Invalid login");
  }
});

/* ================= CREATE COMPLAINT ================= */
app.get("/complaint", (req, res) => {
  if (!req.session.user) return res.send("Login first");

  res.send(`
<html>
<head>
<link rel="stylesheet" href="/style.css">
</head>
<body>

<h2>Create Complaint</h2>
<form method="POST">
  Title: <input name="title"><br><br>
  Description: <input name="description"><br><br>
  Location: <input name="location"><br><br>
  <button>Submit</button>
</form>

</body>
</html>
`);
});

app.post("/complaint", async (req, res) => {
  try {
    const userId = req.session.user._id;

    await axios.post(`${COMPLAINT_SERVICE}/complaints`, {
      ...req.body,
      userId
    });

    res.send("Complaint submitted <a href='/'>Home</a>");
  } catch {
    res.send("Error creating complaint");
  }
});

/* ================= VIEW COMPLAINTS ================= */
app.get("/complaints", async (req, res) => {

  const user = req.session.user;

  // 🔥 ADMIN CHECK
  if (!user || user.role !== "admin") {
    return res.send("Access denied. Admin only.");
  }

  try {
    const response = await axios.get(`${COMPLAINT_SERVICE}/complaints`, {
      headers: { role: user.role }
    });

    let html = `
<html>
<head>
<link rel="stylesheet" href="/style.css">
</head>
<body>

<h1>All Complaints</h1>
`;
    response.data.forEach(c => {
      html += `
      <div style="border:1px solid black; margin:10px; padding:10px">
        <h3>${c.title}</h3>
        <p>${c.description}</p>
        <p>${c.location}</p>
        <p>Status: ${c.status}</p>

        ${
          c.status !== "Resolved"
            ? `
            <form method="POST" action="/update-status">
              <input type="hidden" name="id" value="${c._id}">
              <button>Mark as Resolved</button>
            </form>
            `
            : ""
        }
      </div>
      `;
    });

    res.send(html);

  } catch (err) {
    console.log(err.message);
    res.send("Error loading complaints");
  }
});

/* ================= UPDATE STATUS ================= */
app.post("/update-status", async (req, res) => {
  try {
    const user = req.session.user;

    if (!user || user.role !== "admin") {
      return res.send("Access denied");
    }

    await axios.put(
      `${COMPLAINT_SERVICE}/complaints/${req.body.id}`,
      { status: "Resolved" },
      { headers: { role: user.role } }
    );

    res.redirect("/complaints");

  } catch (err) {
    console.log(err.message);
    res.send("Error updating complaint");
  }
});

/* ================= SERVER ================= */
app.listen(4000, () => {
  console.log("Frontend running on port 4000");
});