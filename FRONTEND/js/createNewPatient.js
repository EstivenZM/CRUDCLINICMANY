export function createNewPatient() {
    let content = document.getElementById("contentDashboard")
    content.innerHTML = `
        <form>
            <div class="mb-3">
                <label for="nombre" class="form-label">Nombre completo</label>
                <input type="text" class="form-control" id="nameNewPatient" placeholder="Ej: Juan Pérez" required>
            </div>

            <div class="mb-3">
                <label for="correo" class="form-label">Correo electrónico</label>
                <input type="email" class="form-control" id="emailNewPatient" placeholder="ejemplo@email.com" required>
            </div>

            <button type="button" class="btn btn-primary" id="saveNewPatient">Guardar</button>
        </form>
    `




    let buttonSave = document.getElementById("saveNewPatient")

    buttonSave.addEventListener("click", async (e) => {
        e.preventDefault()
        let namePatient = document.getElementById("nameNewPatient").value
        let emailPatient = document.getElementById("emailNewPatient").value

        const newPatient={
            nombre_completo:namePatient,
            correo:emailPatient
        }
        await postPatient(newPatient)

    })
}



async function postPatient(newPatient) {
    try {
        const response = await fetch(`http://localhost:3000/pacientes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newPatient)
        });

        const data = await response.json()
        console.log("Paciente creado", data);

        window.location.hash ="#/dashboard/pacientes"


    } catch (error) {
        console.error("Error en POST:", error);
    }
}