export async function insertCSV() {
  let content = document.getElementById("contentDashboard")
  content.innerHTML = `
<form id="csvForm">
  <div class="mb-3">
    <label for="tableSelect" class="form-label">Selecciona la tabla destino</label>
    <select id="tableSelect" class="form-select" required>
      <option value="" disabled selected>-- Selecciona --</option>
      <option value="pacientes">Pacientes</option>
      <option value="medicos">Médicos</option>
    </select>
  </div>

  <div class="mb-3">
    <label for="csvFile" class="form-label">Selecciona archivo CSV</label>
    <input type="file" id="csvFile" class="form-control" accept=".csv" required>
  </div>

  <button type="button" class="btn btn-primary" id="sendCSV">Subir CSV</button>
</form>
    `



  let button = document.getElementById('sendCSV');

  button.addEventListener('click', async (e) => {
    e.preventDefault();

    const table = document.getElementById('tableSelect').value;
    const fileInput = document.getElementById('csvFile');
    //El archivo se guarda en .files que es similar a un arreglo
    const file = fileInput.files[0]; //Accede al primer archivo seleccionado


    //Validacion de qe no este vacio
    if (!table || !file) {
      alert('Debes seleccionar tabla y archivo CSV');
      return;
    }

    const formData = new FormData();
    //Se guarda por clave valor
    formData.append('table', table);
    formData.append('csvFile', file);

    try {
      const response = await fetch('http://localhost:3000/uploadcsv', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      console.log(result);
      alert(result.message || 'Carga realizada');

    } catch (error) {
      console.error('Error al subir CSV:', error);
      alert('Error al subir CSV');
    }
  });

}