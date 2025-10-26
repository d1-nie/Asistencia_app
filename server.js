//  Cargar variables de entorno y dependencias base
require('dotenv').config();
const path = require('path');
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

//  Crear la aplicación 
const app = express();
const PORT = process.env.PORT || 3000; // Puerto configurable desde .env

//  Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'frontend'))); // Servir archivos del frontend

//  conexión a MySQL con variables de entorno
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'asistencia_db'
});

// Probar conexión a la base de datos
db.connect(err => {
  if (err) {
    console.error(' Error al conectar con la base de datos:', err);
  } else {
    console.log('Conectado a la base de datos MySQL.');
  }
});

//  Ruta principal de prueba
app.get('/', (req, res) => {
  res.send(' Servidor funcionando correctamente');
});

// Ruta para registrar asistencia
app.post('/api/asistencia', (req, res) => {
  const { id_empleado, tipo } = req.body;

  if (!id_empleado || !tipo) {
    return res.status(400).json({ message: 'Faltan datos' });
  }

  const ahora = new Date();
  const horaActual = ahora.toTimeString().split(' ')[0];
  const fechaActual = ahora.toISOString().split('T')[0];

  if (tipo === 'entrada') {
    const sql = 'INSERT INTO registros (id_empleado, hora_llegada, fecha) VALUES (?, ?, ?)';
    db.query(sql, [id_empleado, horaActual, fechaActual], err => {
      if (err) return res.status(500).json({ message: 'Error al registrar entrada', error: err });
      res.json({ message: 'Entrada registrada correctamente' });
    });
  } else if (tipo === 'salida') {
    const sql = 'UPDATE registros SET hora_salida = ? WHERE id_empleado = ? AND fecha = ?';
    db.query(sql, [horaActual, id_empleado, fechaActual], (err, result) => {
      if (err) return res.status(500).json({ message: 'Error al registrar salida', error: err });
      if (result.affectedRows === 0) {
        return res.status(400).json({ message: 'No se encontró una entrada previa para este día' });
      }
      res.json({ message: 'Salida registrada correctamente' });
    });
  } else {
    res.status(400).json({ message: 'Tipo inválido (usa "entrada" o "salida")' });
  }
});

//  Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
