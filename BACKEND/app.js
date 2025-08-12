import express from 'express';
import { createConnection } from 'mysql2/promise';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import csv from 'csv-parser';
import multer from 'multer';
import path from 'path';
dotenv.config();
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

//La carpeta que guardara TEMPORALMENTE los csv para leerlos
const upload = multer({ dest: 'uploads/' }); 


// Configurar multer para manejar archivos temporales

// Conexión a la base de datos
async function connectionBD() {
    return await createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT || 3306
    });
}
app.listen(PORT, () => {
    console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
});

// ---------------------------------- MEDICOS -------------------------------------
app.get('/medicos', async (req, res) => {
    let connection = await connectionBD()
    let [filas] = await connection.execute(`SELECT m.id_medico, m.nombre, e.descripcion AS especialidad FROM medicos m JOIN especialidades e ON m.id_especialidad = e.id_especialidad;`)
    await connection.end()
    res.json(filas)
})




// ---------------------------------- CITAS -------------------------------------
app.get('/citas', async (req, res) => {
    let connection = await connectionBD()
    let [filas] = await connection.execute(`SELECT * FROM citas`)
    await connection.end()
    res.json(filas)
})



app.post('/citas', async (req, res) => {
    try {
        const { fecha, hora, paciente_id, doctor_id, motivo } = req.body;

        //validacion que no este vacio
        if (!fecha || !hora || !paciente_id || !doctor_id || !motivo) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }

        //conexion a la base de datos
        const connection = await connectionBD();


        //insert en la tabla citas
        const query = `
            INSERT INTO citas (fecha, hora, paciente_id, doctor_id, motivo)
            VALUES (?, ?, ?, ?, ?)
        `;


        //Ejecuta el query de arriba (primera parametro) y el segudno es el array con los valores que remplaza los "?"
        const [result] = await connection.execute(query, [fecha, hora, paciente_id, doctor_id, motivo]);
        //[result] contiene informacion de la query, como el id que se genero del nuevo registro (insertId)


        //-------insertas una cita y luego quieres insertar también una factura para esa cita. Podrías hacer: ---------
        // const [result] = await connection.execute(query, [
        //     fecha, hora, paciente_id, doctor_id, motivo
        // ]);

        // const citaId = result.insertId;

        // await connection.execute(
        //     "INSERT INTO facturas (cita_id, total) VALUES (?, ?)",
        //     [citaId, totalFactura]
        // );

        await connection.end();

        res.status(201).json({ 
            message: 'Cita creada exitosamente', 
            citaId: result.insertId });
        
    } catch (error) {
        console.error('Error al crear la cita:', error);
        res.status(500).json({ error: 'Error al crear la cita' });
    }
});




// ---------------------------------- PACIENTES -------------------------------------
app.get('/pacientes', async (req, res) => {
    let connection = await connectionBD()
    let [filas] = await connection.execute(`SELECT * FROM pacientes`)
    await connection.end()
    res.json(filas)
})



app.post('/pacientes', async (req, res) => {
    try {
        const { nombre_completo, correo} = req.body;

        if (!nombre_completo || !correo ) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }

        const connection = await connectionBD();
        const query = `
            INSERT INTO pacientes (nombre_completo, correo) VALUES (?, ?)
        `;

        await connection.execute(query, [nombre_completo,correo]);
        await connection.end();



        res.status(201).json({ message: 'Paciente creado exitosamente' });



    } catch (error) {
        console.error('Error al crear el paciente:', error);
    }
});



app.delete('/pacientes/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const connection = await connectionBD();

        const [result] = await connection.execute(
            'DELETE FROM pacientes WHERE id_paciente = ?',[id]
        );

        await connection.end();

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'paciente no encontrado' });
        }

        res.json({ message: 'paciente eliminado exitosamente' });

    } catch (error) {
        console.error('Error al eliminar el paciente:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});



app.put('/pacientes/:id', async (req, res) => {
    try {
        const { id } = req.params; // ID que viene por la URL
        const { nombre_completo, correo } = req.body; // Datos que vienen del cliente

        // Validar campos
        if (!nombre_completo || !correo) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }

        const connection = await connectionBD();
        const query = `
            UPDATE pacientes 
            SET nombre_completo = ?, correo = ? 
            WHERE id_paciente = ?
        `;

        const [result] = await connection.execute(query, [nombre_completo, correo, id]);
        await connection.end();

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }

        res.json({ message: 'Paciente actualizado correctamente' });

    } catch (error) {
        console.error('Error al actualizar el paciente:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
});


app.get('/pacientes/:id', async (req, res) => {
    const { id } = req.params;
    const connection = await connectionBD();
    const [rows] = await connection.execute(
        'SELECT * FROM pacientes WHERE id_paciente = ?',
        [id]
    );
    await connection.end();

    if (rows.length === 0) {
        return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    res.json(rows[0]); // enviamos el objeto, no un array
});






// ---------------------------------- ADMIN -------------------------------------
app.get('/administrador', async (req, res) => {
    let connection = await connectionBD()
    let [filas] = await connection.execute(`SELECT * FROM administrador`)
    await connection.end()
    res.json(filas)
})









//-------------------CSV---------------------
//---------------------De la carpeta, traigame 1 archivo que debe venir en el campo del formulario llamado csvFile (coincide con el formData.append('csvFile',file))
app.post('/uploadcsv', upload.single('csvFile'), async (req, res) => {
    const table = req.body.table; //Del formData que se envio en el body, me saca el nombre de la tabla a la que va a insertar el CSV
    const file = req.file; //esto es el formData.append('csvFile', fileInput.files[0]) Basicamente el archivo


    //Valida que no este vacio
    if (!file) {
        return res.status(400).json({ error: 'No se subió ningún archivo' });
    }

    //Valida que si tenga alguna de las dos tablas
    //El array es el catalogo de opciones validas
    if (!['pacientes', 'medicos'].includes(table)) {
        return res.status(400).json({ error: 'Tabla no válida' });
    }

    //Variable que guarda las filas
    const results = [];

    fs.createReadStream(file.path) //abre el archivo temporal
      .pipe(csv()) //convierte CSV a objetos

      //data es el nombre del evento, que se dispara cada que llega una fila
      .on('data', (data) => results.push(data)) //Inserta cada fila del CSV

      //end es el evento que se dispara cuando ya no hay mas datos para leer 
      .on('end', async () => { //cuando termine de leer los datos
        try {

            //conecta a la bd
          const connection = await connectionBD();


          //row recorreo todas las filas (registros) que se guardo en results (el array de arriba)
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
                'INSERT INTO medicos (nombre, id_especialidad) VALUES (?, ?)',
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


