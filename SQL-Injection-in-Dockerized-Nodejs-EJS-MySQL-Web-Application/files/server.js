app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
  db.query(query, (err, result) => {
    if (result.length > 0) {
      res.send("Logged in");
    } else {
      res.send("Invalid credentials");
    }
  });
});