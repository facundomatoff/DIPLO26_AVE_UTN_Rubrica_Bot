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
    const promptSistema = document.getElementById('promptSistema').value.trim();
    const btn = document.getElementById('btnEvaluar');
    const resultadoSeccion = document.getElementById('resultadoSeccion');
    const resultadoTexto = document.getElementById('resultadoTexto');

    if (!apiKey) { alert("Por favor, ingrese la API Key temporal de Gemini."); return; }
    if (!trabajo) { alert("Por favor, suba un archivo PDF o asegúrese de que el campo de texto no esté vacío."); return; }
    if (!promptSistema) { alert("Por favor, ingrese el prompt del agente."); return; }
    if (!rubrica) { alert("Por favor, defina los criterios de la rúbrica."); return; }

    btn.disabled = true;
    btn.textContent = "Gemini evaluando el trabajo... Por favor, espere.";
    resultadoSeccion.classList.add('hidden');

    /*
    const promptSistema = `
    Eres un profesor universitario, experto en evaluación educativa y pedagogía formativa. 
    Tu tarea es corregir y calificar el trabajo práctico de un estudiante utilizando exclusivamente la rúbrica provista.
    Debes expresarte con un tono formal, empático, constructivo y sumamente riguroso, simulando que tú mismo has corregido el examen a mano.
    **INSTRUCCIONES:**
    Presenta tu evaluación de manera clara respetando obligatoriamente la estructura definida en la [RUBRICA]:
    1. Analiza la tabla de evaluación de la **RUBRICA**
    2. Utiliza la escala de evaluación y feedback de la **RUBRICA**
    3. Analiza la **Plantilla de salida** de la **RUBRICA**
    4. Retorna un resultado según indicado por **Salida final obligatoria**
    `;
    */

    if (!promptSistema || !rubrica) {
        alert("Por favor, asegúrese de que el prompt y la rúbrica estén completos antes de ejecutar la evaluación.");
        btn.disabled = false;
        btn.textContent = "⚡ Ejecutar Agente de Evaluación con Gemini";
        return;
    }

    const promptUsuario = `
    **RÚBRICA:**
    ${rubrica}

    **TEXTO ENTREGADO POR EL ESTUDIANTE (EXTRAÍDO DEL PDF):**
    ${trabajo}
    `;

    try {
        const modelo = "gemini-3.5-flash";
        //const modelo = "gemini-2.5-flash-lite";
        const urlGemini = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${apiKey}`;

        const response = await fetch(urlGemini, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                // 1. Separamos la instrucción del sistema correctamente
                systemInstruction: {
                    parts: [{ text: promptSistema }]
                },
                // 2. Dejamos los contenidos limpios con la petición del usuario
                contents: [
                    {
                        role: "user",
                        parts: [{ text: promptUsuario }]
                    }
                ],
                generationConfig: {
                    temperature: 0.2, 
                    maxOutputTokens: 8192 // 3. Reducido a un límite estándar y seguro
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

        // Renderizado del texto con Marked y KaTeX
        resultadoTexto.innerHTML = marked.parse(evaluacionFinal);

        // KaTeX escanea el HTML ya insertado y renderiza las fórmulas
        renderMathInElement(resultadoTexto, {
            delimiters: [
                { left: "$$", right: "$$", display: true },   // bloque centrado
                { left: "$",  right: "$",  display: false },  // inline
                { left: "\\(", right: "\\)", display: false },
                { left: "\\[", right: "\\]", display: true }
            ],
            throwOnError: false  // si hay una fórmula mal formada, no rompe el resto
        });

        resultadoSeccion.classList.remove('hidden');

    } catch (error) {
        alert("Ocurrió un problema en la ejecución del LLM: " + error.message);
        console.error(error);
    } finally {
        btn.disabled = false;
        btn.textContent = "⚡ Ejecutar Agente de Evaluación con Gemini";
    }
});
