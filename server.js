const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();

// Ruta compatible con CallMeBot:
// /send.php?phone=51938924366&apikey=4109433&text=Hola
app.get("/send.php", async (req, res) => {
  const { phone, apikey, text } = req.query;

  // Verifica que la API key coincida con la del ESP32
  if (apikey !== process.env.SECRET_KEY) {
    return res.status(401).send("API key inválida");
  }

  // Convierte +51938924366 -> 51938924366
  const cleanPhone = phone.replace(/\D/g, "");

  try {
    // Envía el mensaje usando WhatsApp Cloud API
    await axios.post(
      `https://graph.facebook.com/v23.0/${process.env.PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: cleanPhone,
        type: "text",
        text: {
          body: text
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.send("Mensaje enviado correctamente");
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).send("Error al enviar mensaje");
  }
});

// Inicia el servidor
app.listen(process.env.PORT || 3000, () => {
  console.log("Servidor iniciado");
});
