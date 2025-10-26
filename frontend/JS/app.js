
const entradaBtn = document.getElementById("entradaBtn");
const salidaBtn = document.getElementById("salidaBtn");
const idEmpleadoSelect = document.getElementById("id_empleado");
const mensajeDiv = document.getElementById("mensaje");

async function registrarAsistencia(tipo) {
  const id_empleado = idEmpleadoSelect.value;

  if (!id_empleado) {
    mensajeDiv.textContent = "⚠️ Por favor selecciona un empleado.";
    mensajeDiv.style.color = "yellow";
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/api/asistencia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_empleado, tipo }),
    });

    const data = await response.json();
    if (response.ok) {
      mensajeDiv.textContent = `✅ ${data.message}`;
      mensajeDiv.style.color = "#00ff7f";
    } else {
      mensajeDiv.textContent = `❌ ${data.message}`;
      mensajeDiv.style.color = "red";
    }
  } catch (error) {
    console.error("Error:", error);
    mensajeDiv.textContent = "❌ Error al conectar con el servidor.";
    mensajeDiv.style.color = "red";
  }
}

entradaBtn.addEventListener("click", () => registrarAsistencia("entrada"));
salidaBtn.addEventListener("click", () => registrarAsistencia("salida"));
