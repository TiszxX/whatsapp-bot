const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();

// Ruta compatible con CallMeBot:
// /send.php?phone=51938924366&apikey=4109433&text=Hola
app.get("/send.php", async (req, res) => {
  const { phone, apikey, text } = req.query;

  // Verificar API key
  if (apikey !== process.env.SECRET_KEY) {
    return res.status(401).send("API key inválida");
  }

  // Verificar parámetros requeridos
  if (!phone || !text) {
    return res.status(400).send("Faltan parámetros");
  }

  // Limpiar número: eliminar +, espacios, guiones, etc.
  let cleanPhone = phone.replace(/\D/g, "");

  // Si empieza con 0, eliminarlo
  if (cleanPhone.startsWith("0")) {
    cleanPhone = cleanPhone.substring(1);
  }

  // Si no empieza con el código de país de Perú (51), agregarlo
  if (!cleanPhone.startsWith("51")) {
    cleanPhone = "51" + cleanPhone;
  }

  console.log("Enviando mensaje a:", cleanPhone);
  console.log("Texto:", text);

  try {
    // Enviar mensaje usando WhatsApp Cloud API
    const response = await axios.post(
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

    console.log("Respuesta de Meta:", response.data);
    res.send("Mensaje enviado correctamente");
  } catch (error) {
    console.error(
      "Error de Meta:",
      error.response?.data || error.message
    );

    res.status(500).send(
      JSON.stringify(error.response?.data || { error: error.message })
    );
  }
});

// Ruta principal opcional para verificar que el servidor está activo
app.get("/", (req, res) => {
  res.send("Servidor de WhatsApp funcionando correctamente");
});

// Iniciar servidor
app.listen(process.env.PORT || 3000, () => {
  console.log("Servidor iniciado");
});
