import express from 'express';
import multer from 'multer';
import csv from 'csv-parser';
import fs from 'fs';
import { connectionBD } from './your-db-connection-file.js'; // Ajusta según tu estructura

const upload = multer({ dest: 'uploads/' }); // Carpeta temporal para archivos subidos

const app = express();

app.post('/uploadcsv', upload.single('csvFile'), async (req, res) => {
    const table = req.body.table; // 'pacientes' o 'medicos'
    const file = req.file; //esto es el formData.append('csvFile', fileInput.files[0])

    if (!file) {
        return res.status(400).json({ error: 'No se subió ningún archivo' });
    }

    if (!['pacientes', 'medicos'].includes(table)) {
        return res.status(400).json({ error: 'Tabla no válida' });
    }

    const results = [];

    fs.createReadStream(file.path) //abre el archivo temporal
      .pipe(csv()) //convierte CSV a objetos
      .on('data', (data) => results.push(data)) //Inserta cada fila del CSV
      .on('end', async () => {
        try {
          const connection = await connectionBD();

          for (const row of results) {
            if (table === 'pacientes') {
              // Suponiendo que CSV tiene columnas nombre_completo y correo
              await connection.execute(
                'INSERT INTO pacientes (nombre_completo, correo) VALUES (?, ?)',
                [row.nombre_completo, row.correo]
              );
            } else if (table === 'medicos') {
              // Suponiendo que CSV tiene columnas nombre y id_especialidad
              await connection.execute(
                'INSERT INTO medico (nombre, id_especialidad) VALUES (?, ?)',
                [row.nombre, row.id_especialidad]
              );
            }
          }

          await connection.end();

          // Borrar archivo temporal
          fs.unlinkSync(file.path);

          res.json({ message: `Datos insertados correctamente en ${table}` });

        } catch (error) {
          console.error(error);
          res.status(500).json({ error: 'Error al procesar el archivo' });
        }
      });
});















const form = document.getElementById('csvForm');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const table = document.getElementById('tableSelect').value;
  const fileInput = document.getElementById('csvFile');
  const file = fileInput.files[0];

  if (!table || !file) {
    alert('Debes seleccionar tabla y archivo CSV');
    return;
  }

  const formData = new FormData();
  formData.append('table', table);
  formData.append('csvFile', file);

  try {
    const response = await fetch('http://localhost:3000/upload-csv', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();
    alert(result.message || 'Carga realizada');

  } catch (error) {
    console.error('Error al subir CSV:', error);
    alert('Error al subir CSV');
  }
});
