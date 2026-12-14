require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static('.'));

// Las credenciales se leen desde un archivo privado .env
const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const BASE_ID = process.env.AIRTABLE_BASE_ID;
const TABLE_ID = process.env.AIRTABLE_TABLE_ID;
const N8N_WEBHOOK = process.env.N8N_WEBHOOK_URL;


app.post('/submit', async (req, res) => {
    try {
        // Validación básica en el servidor
        if (!req.body.id_estudiante) return res.status(400).send({ error: 'ID requerido' });

        // 1. Airtable (Seguro: el token NO está en el cliente)
        await axios.post(`https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}`, {
            fields: {
                "IdEstudiante": req.body.id_estudiante,
                "NivelSatisfaccion": parseInt(req.body.nivel_satisfaccion),
                "ClaridadContenido": parseInt(req.body.claridad_contenido),
                "AplicabilidadPractica": parseInt(req.body.aplicabilidad_practica),
                "ComentariosAdicionales": req.body.comentarios_adicionales
            }
        }, { headers: { 'Authorization': `Bearer ${AIRTABLE_API_KEY}`, 'Content-Type': 'application/json' } });

        // 2. n8n
        await axios.post(N8N_WEBHOOK, req.body);

        res.status(200).send({ success: true });
    } catch (error) {
        console.error('Error interno:', error.message);
        res.status(500).send({ success: false, error: 'Error interno del servidor' });
    }
});

app.listen(3000, () => console.log('Servidor SEGURO activo en http://localhost:3000'));
