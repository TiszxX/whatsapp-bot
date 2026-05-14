const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();

/*
  BOT WHATSAPP - VISOR INTELIGENTE
  Endpoint compatible tipo CallMeBot:
  /send.php?phone=519XXXXXXXX&apikey=XXXX&text=Hola
*/

app.get("/send.php", async (req, res) => {
  const { phone, apikey, text } = req.query;

  // 🔐 Verificar API KEY
  if (apikey !== process.env.SECRET_KEY) {
    return res.status(401).send("API key inválida");
  }

  // ⚠️ Validar parámetros
  if (!phone || !text) {
    return res.status(400).send("Faltan parámetros");
  }

  // 📱 Limpiar número
  let cleanPhone = phone.replace(/\D/g, "");

  // quitar 0 inicial si existe
  if (cleanPhone.startsWith("0")) {
    cleanPhone = cleanPhone.substring(1);
  }

  // agregar código Perú si no está
  if (!cleanPhone.startsWith("51")) {
    cleanPhone = "51" + cleanPhone;
  }

  console.log("📤 Enviando a:", cleanPhone);
  console.log("💬 Mensaje:", text);

  try {
    // 📲 WhatsApp Cloud API (Meta)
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

    console.log("✅ Respuesta Meta:", response.data);
    res.send("Mensaje enviado correctamente");

  } catch (error) {
    console.error("❌ Error Meta:", error.response?.data || error.message);

    res.status(500).send(
      JSON.stringify(error.response?.data || { error: error.message })
    );
  }
});

// 🟢 Health check
app.get("/", (req, res) => {
  res.send("Servidor de WhatsApp funcionando correctamente 🚀");
});

// 🔐 Política de privacidad (REQUERIDO por Meta para modo Live)
app.get("/privacy", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Política de Privacidad</title>
      <style>
        body { font-family: Arial; max-width: 800px; margin: 40px auto; padding: 20px; }
        h1 { color: #1a1a2e; }
        h2 { color: #16213e; }
      </style>
    </head>
    <body>

      <h1>Política de Privacidad</h1>

      <p><strong>Aplicación:</strong> Visor Inteligente Bot</p>
      <p><strong>Última actualización:</strong> Mayo 2026</p>

      <h2>1. Descripción</h2>
      <p>Este sistema es un proyecto académico de tecnología asistiva para personas con discapacidad visual.</p>

      <h2>2. Datos recopilados</h2>
      <p>Solo se utiliza el número de teléfono del contacto de emergencia proporcionado por el usuario.</p>

      <h2>3. Uso de datos</h2>
      <p>Los datos se utilizan exclusivamente para enviar alertas de emergencia vía WhatsApp.</p>

      <h2>4. Compartición</h2>
      <p>No se comparten datos con terceros fuera de la API oficial de Meta.</p>

      <h2>5. Contacto</h2>
      <p>Email: astisza@hotmail.com</p>

    </body>
    </html>
  `);
});

// 🚀 Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Servidor iniciado en puerto", PORT);
});
