const express = require("express");
const axios = require("axios");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

let accessToken = "";

// 🧪 TEST ROOT (IMPORTANT POUR RENDER)
app.get("/", (req, res) => {
  res.send("Trail backend OK ✔️");
});

// 🔐 STRAVA AUTH
app.get("/auth", (req, res) => {
  const redirect = `https://www.strava.com/oauth/authorize?client_id=${process.env.STRAVA_CLIENT_ID}&response_type=code&redirect_uri=https://trail-backend-kz4g.onrender.com/callback&approval_prompt=force&scope=activity:read_all`;
  res.redirect(redirect);
});

// 🔁 CALLBACK
app.get("/callback", async (req, res) => {
  try {
    const code = req.query.code;

    const response = await axios.post(
      "https://www.strava.com/oauth/token",
      null,
      {
        params: {
          client_id: process.env.STRAVA_CLIENT_ID,
          client_secret: process.env.STRAVA_CLIENT_SECRET,
          code,
          grant_type: "authorization_code",
        },
      }
    );

    accessToken = response.data.access_token;

    console.log("🔥 ACCESS TOKEN:", accessToken);

    res.send("Connexion Strava réussie ✔️ tu peux fermer cette page");
  } catch (err) {
    console.error("STRAVA ERROR:", err.response?.data || err.message);
    res.status(500).send("Erreur Strava ❌");
  }
});

// 📊 ACTIVITIES
app.get("/activities", async (req, res) => {
  try {
    const response = await axios.get(
      "https://www.strava.com/api/v3/athlete/activities",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    res.json(response.data);
  } catch (e) {
    res.status(500).json({ error: "Strava error" });
  }
});

// 🚀 PORT RENDER / LOCAL
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});