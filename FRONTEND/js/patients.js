export async function getPatients() {
    try {
        const response = await fetch("http://localhost:3000/pacientes");
        const data = await response.json();
        return data
    } catch (error) {
        console.error("Error en GET:", error);
    }
}

async function deletePatient(id) {
    try {
        const response = await fetch(`http://localhost:3000/pacientes/${id}`, {
            method: "DELETE"
        })

        const data = await response.json()
        console.log(data);
        window.location.hash = "#/dashboard/pacientes"


    } catch (error) {
        console.log("ERROR", error);
    }
}


async function viewEditPatient(id) {
    const response = await fetch(`http://localhost:3000/pacientes/${id}`);
    const data = await response.json();
    return data
}


async function editPatient(id, newPatientEdit) {
    try {
        const response = await fetch(`http://localhost:3000/pacientes/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newPatientEdit)
        })

        const data = await response.json()
        return data

    } catch (error) {
        console.error("ERROR", error)

    }

}


//FUNCION QUE MUESTRA LOS PACIENTES
export async function viewClients() {
    let content = document.getElementById("contentDashboard")
    content.innerHTML = `
    <div class="w-100 d-flex justify-content-end">
        <button class="btn btn-primary" type="button" id="createNewPatient">Crear paciente</button>
    </div>
    <div class="container mt-5">
        <table class="table">
            <thead>
                <tr>
                <th scope="col">ID</th>
                <th scope="col">Nombre completo</th>
                <th scope="col">Correo</th>
                <th scope="col">Acciones</th>
                </tr>
            </thead>
            <tbody id="tbody">

            </tbody>
        </table>
    </div>
    `

    let tbody = document.getElementById("tbody")
    let data = await getPatients()
    data.forEach(client => {
        tbody.innerHTML += `    
    <tr>
      <th>${client.id_paciente}</th>
      <td>${client.nombre_completo}</td>
      <td>${client.correo}</td>
      <td><button class="btn btn-success put-btn" type="button" data-id="${client.id_paciente}">Editar</button><button class="btn btn-danger delete-btn" type="button" data-id="${client.id_paciente}">Borrar</button></td>
      
    </tr>`

    });



    let buttonCreate = document.getElementById("createNewPatient")
    buttonCreate.addEventListener("click", () => {
        window.location.hash = "#/dashboard/pacientes/crear"
    })

    //Hace un arreglo con todos los botones que tengan la clase delete-btn, busca el boton al que se dio click, coge el atributo data-id y lo borra
    document.querySelectorAll(".delete-btn").forEach(button => {
        button.addEventListener("click", async () => {
            const id = button.getAttribute("data-id");
            await deletePatient(id);
            await viewClients(); // Recarga la tabla
        });
    });




    //CUANDO EL USUARIO QUIERE EDITAR OTRO USUARIO
    document.querySelectorAll(".put-btn").forEach(button => {
        button.addEventListener("click", async () => {
            //Trae el id del usuario a editar
            const id = button.getAttribute("data-id");

            //RESULT TRAERA LA INFORMACION DEL PACIENTE CON EL MISMO ID
            let result = await viewEditPatient(id)

            let content = document.getElementById("contentDashboard")
            content.innerHTML = `
        <form>
            <div class="mb-3">
                <label for="nombre" class="form-label">Nombre completo</label>
                <input type="text" class="form-control" id="nameEditPatient" placeholder="${result.nombre_completo}" required>
            </div>

            <div class="mb-3">
                <label for="correo" class="form-label">Correo electrónico</label>
                <input type="email" class="form-control" id="emailEditPatient" placeholder="${result.correo}" required>
            </div>

            <button type="button" class="btn btn-primary" id="saveEditPatient">Guardar</button>
            <button type="button" class="btn btn-danger" id="cancelEditPatient">Cancelar</button>

        </form>`



            let buttonCancel = document.getElementById("cancelEditPatient")
            buttonCancel.addEventListener("click", () => {
                viewClients()
            })


            let buttonSave = document.getElementById("saveEditPatient")
            buttonSave.addEventListener("click", async () => {
                try {
                    //CAPTURA LOS VALORES DEL INPUT
                    let nameEditPatient = document.getElementById("nameEditPatient").value
                    let emailEditPatient = document.getElementById("emailEditPatient").value


                    //CREA LA NUEVA INFO DEL USUARIO, SI ALGUNA NO CAMBIA, CONSERVA LA QUE YA TENIA
                    const newPatientEdit = {
                        nombre_completo: nameEditPatient || result.nombre_completo,
                        correo: emailEditPatient || result.correo
                    }

                    await editPatient(id, newPatientEdit)
                    await viewClients()
                } catch (error) {
                    console.error("ERROR", error)
                }
            })
        });
    });





}






