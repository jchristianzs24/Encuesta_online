document.querySelectorAll('.scale-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const parent = this.closest('.scale-question');
        const hiddenInput = parent.querySelector('input[type="hidden"]');
        parent.querySelectorAll('.scale-btn').forEach(b => b.classList.remove('selected'));
        this.classList.add('selected');
        hiddenInput.value = this.getAttribute('data-value');
    });
});

document.getElementById('surveyForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const hiddenInputs = this.querySelectorAll('input[type="hidden"]');
    for (let input of hiddenInputs) {
        if (!input.value) {
            alert('Por favor, selecciona una opción para todas las escalas.');
            return;
        }
    }

    const formData = new FormData(this);
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });

    try {
        // Enviar a nuestro servidor proxy (server.js)
        const response = await fetch('/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            const container = document.querySelector('.container');
            container.innerHTML = `
                <div id="successMessage">
                    <h2>¡Gracias por tu respuesta!</h2>
                    <p>Que tengas un buen día.</p>
                    <button class="reset-btn" onclick="location.reload()">Enviar otra respuesta</button>
                </div>
            `;
        } else {
            throw new Error('Error en el servidor al procesar la encuesta.');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Hubo un error al enviar la encuesta: ' + error.message);
    }
});
