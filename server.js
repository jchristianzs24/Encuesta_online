require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

const fs = require('fs');
app.use(express.static(process.cwd()));

// Las credenciales se leen desde variables de entorno
const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const BASE_ID = process.env.AIRTABLE_BASE_ID;
const TABLE_ID = process.env.AIRTABLE_TABLE_ID;
const N8N_WEBHOOK = process.env.N8N_WEBHOOK_URL;

// Ruta explícita para servir el archivo index.html
app.get('/', (req, res) => {
    const file = path.join(process.cwd(), 'index.html');
    const altFile = path.join(process.cwd(), '..', 'index.html');
    
    if (fs.existsSync(file)) {
        res.sendFile(file);
    } else if (fs.existsSync(altFile)) {
        res.sendFile(altFile);
    } else {
        console.error('index.html no encontrado en:', file, 'ni en:', altFile);
        res.status(404).send('Error: index.html no encontrado');
    }
});

app.post('/submit', async (req, res) => {
    try {
        if (!req.body.id_estudiante) return res.status(400).send({ error: 'ID requerido' });

        await axios.post(`https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}`, {
            fields: {
                "IdEstudiante": req.body.id_estudiante,
                "NivelSatisfaccion": parseInt(req.body.nivel_satisfaccion),
                "ClaridadContenido": parseInt(req.body.claridad_contenido),
                "AplicabilidadPractica": parseInt(req.body.aplicabilidad_practica),
                "ComentariosAdicionales": req.body.comentarios_adicionales
            }
        }, { headers: { 'Authorization': `Bearer ${AIRTABLE_API_KEY}`, 'Content-Type': 'application/json' } });

        await axios.post(N8N_WEBHOOK, req.body);

        res.status(200).send({ success: true });
    } catch (error) {
        console.error('Error interno:', error.message);
        res.status(500).send({ success: false, error: 'Error interno del servidor' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor SEGURO activo en el puerto ${PORT}`));
