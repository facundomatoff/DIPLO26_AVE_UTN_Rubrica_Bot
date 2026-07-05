// IMPORTACIÓN MODERNA: Cargamos la librería en formato de módulo (.mjs) desde cdnjs
import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/5.4.149/pdf.min.mjs';

// CONFIGURACIÓN DEL WORKER: Se empareja exactamente a la misma versión y formato .mjs
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/5.4.149/pdf.worker.min.mjs';
console.log("🚀 PDF.js v5.4.149 inicializado correctamente como módulo ES6.");

// Elementos de la interfaz de la App
const fileInput = document.getElementById('fileInput');
const fileStatus = document.getElementById('fileStatus');
const trabajoTextArea = document.getElementById('trabajoEstudiante');

// Lógica de Extracción Nativa de Texto de Archivos PDF (Compatible con v5+)
fileInput.addEventListener('change', function(e) {
    const file = e.target.files[0]; // Captura el archivo seleccionado de forma segura
    if (!file) return;

    fileStatus.textContent = `Procesando y extrayendo texto de: ${file.name}...`;
    trabajoTextArea.value = ""; 

    if (file.name.endsWith('.pdf')) {
        const reader = new FileReader();
        reader.onload = async function(e) {
            const typedarray = new Uint8Array(e.target.result);
            try {
                const loadingTask = pdfjsLib.getDocument(typedarray);
                const pdf = await loadingTask.promise;
                let textoExtraido = "";

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map(item => item.str).join(" ");
                    textoExtraido += pageText + "\n";
                }

                if (textoExtraido.trim().length === 0) {
                    throw new Error("El archivo PDF no contiene caracteres digitales legibles (podría ser un escaneo tipo imagen).");
                }

                trabajoTextArea.value = textoExtraido;
                fileStatus.textContent = `✅ Archivo "${file.name}" cargado con éxito (${pdf.numPages} págs.)`;
            } catch (error) {
                fileStatus.textContent = `❌ Error: ${error.message}`;
                alert("Error al leer el PDF: Asegúrese de que sea un PDF con texto digital seleccionable.");
            }
        };
        reader.readAsArrayBuffer(file);
    } else {
        fileStatus.textContent = "❌ Formato inválido. Por favor, suba un archivo PDF.";
    }
});

// Lógica de Conexión al Agente LLM de Google Gemini (Alineado con Políticas de Navegador Abiertas)
document.getElementById('btnEvaluar').addEventListener('click', async function() {
    const apiKey = document.getElementById('apiKey').value.trim();
    const trabajo = trabajoTextArea.value.trim();
    const rubrica = document.getElementById('rubrica').value.trim();
    const btn = document.getElementById('btnEvaluar');
    const resultadoSeccion = document.getElementById('resultadoSeccion');
    const resultadoTexto = document.getElementById('resultadoTexto');

    if (!apiKey) { alert("Por favor, ingrese la API Key temporal de Gemini."); return; }
    if (!trabajo) { alert("Por favor, suba un archivo PDF o asegúrese de que el campo de texto no esté vacío."); return; }
    if (!rubrica) { alert("Por favor, defina los criterios de la rúbrica."); return; }

    btn.disabled = true;
    btn.textContent = "Gemini evaluando el trabajo... Por favor, espere.";
    resultadoSeccion.classList.add('hidden');

    const promptSistema = `
    Eres un profesor universitario titular, experto en evaluación educativa y pedagogía formativa. 
    Tu tarea es corregir y calificar el trabajo práctico de un estudiante utilizando exclusivamente la rúbrica provista.
    Debes expresarte con un tono formal, empático, constructivo y sumamente riguroso, simulando que tú mismo has corregido el examen a mano.

    INSTRUCCIONES DE FORMATO DE SALIDA:
    Presenta tu evaluación de manera clara respetando obligatoriamente esta estructura:

    1. **NOTA FINAL DEL TRABAJO**: [Indica la calificación numérica final calculada en base a la sumatoria de los criterios].
    2. **ANÁLISIS DETALLADO POR CRITERIO**: [Por cada criterio de la rúbrica, asigna el puntaje obtenido y justifica detalladamente con evidencias textuales encontradas en el escrito del alumno].
    3. **PUNTOS MEJOR REDACTADOS Y FORTALEZAS**: [Explica de forma clara y explícita cuáles secciones o ideas fueron las mejores desarrolladas, demostrando dominio conceptual].
    4. **OPORTUNIDADES DE MEJORA Y DEBILIDADES**: [Señala con tacto pero precisión qué partes carecen de claridad o tienen fallas conceptuales].
    5. **FEEDBACK FORMATIVO GLOBAL**: [Un comentario final motivador con consejos específicos para futuros trabajos prácticos].
    `;

    const promptUsuario = `
    RÚBRICA A APLICAR:
    ${rubrica}

    TEXTO ENTREGADO POR EL ESTUDIANTE (EXTRAÍDO DEL PDF):
    ${trabajo}
    `;

    try {
        const modelo = "gemini-2.5-flash-lite";
        //const modelo = "gemini-3.5-flash";
        const urlGemini = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${apiKey}`;

        const response = await fetch(urlGemini, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { text: `${promptSistema}\n\n${promptUsuario}` }
                        ]
                    }
                ],
                generationConfig: {
                    temperature: 0.2, // Baja temperatura para mantener consistencia académica
                    maxOutputTokens: 8192
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `Código de estado: ${response.status}`);
        }

        const data = await response.json();
        
        // Extracción del texto según la estructura de respuesta oficial de Gemini
        const evaluacionFinal = data.candidates[0].content.parts[0].text;

        resultadoTexto.textContent = evaluacionFinal;
        resultadoSeccion.classList.remove('hidden');

    } catch (error) {
        alert("Ocurrió un problema en la ejecución del LLM: " + error.message);
        console.error(error);
    } finally {
        btn.disabled = false;
        btn.textContent = "⚡ Ejecutar Agente de Evaluación con Gemini";
    }
});
