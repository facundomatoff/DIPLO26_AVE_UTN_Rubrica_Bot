# BOT Evaluador de Trabajos Prácticos
Evaluador de Rúbrica mediante IA utilizando un Bot

# PoC: Agente Evaluador Académico Inteligente con Gemini

Este repositorio contiene la entrega final para el cumplimiento de las **Actividades 1 y 2** del **Módulo 2** de la **Diplomatura IAG AVE de UTN**. Consiste en una Prueba de Concepto (PoC) que materializa un **Agente de Evaluación Educativa** basado en Inteligencia Artificial Generativa.

La aplicación permite a un docente introducir una rúbrica analítica en formato texto, cargar el trabajo práctico de un alumno en formato digital (PDF), extraer su contenido y procesarlo mediante un modelo de lenguaje de última generación para obtener una retroalimentación formativa y una calificación justificada.

---

## 🚀 Arquitectura y Componentes Desarrollados

Para demostrar la viabilidad técnica de la solución sin incurrir en costes de infraestructura productiva, se optó por un enfoque **Serverless / Cliente-Servidor Estático**:

1. **Frontend Estático (HTML5 + CSS3 + JavaScript):** Hospedado de forma 100% gratuita en **GitHub Pages**. Toda la lógica de negocio y presentación se ejecuta del lado del cliente (navegador del usuario).
2. **Procesamiento de Documentos (PDF.js):** Integración de la librería de Mozilla en tiempo de ejecución para parsear, segmentar y extraer de forma nativa el texto de los PDFs de los alumnos, sin necesidad de enviar el documento a un servidor externo de backend.
3. **Orquestación del LLM (Google AI Studio - Free Tier):** Conexión directa vía HTTPS (`fetch`) utilizando el modelo de razonamiento avanzado **Google Gemini 3.0 Flash**.

---

## 🧠 Ingeniería de Prompts (Actividad 1)

El núcleo cognitivo del agente implementa técnicas avanzadas de *Prompt Engineering* estructuradas bajo un esquema de **Roles (System Prompt)** y **Contexto de Tarea (User Prompt)**:

* **System Prompt:** Moldea la personalidad del modelo para actuar bajo el rol estricto de un *Profesor Universitario*. Define las directrices de tono (formal, empático y constructivo), la rigurosidad matemática para la sumatoria de notas y la obligatoriedad de justificar cada criterio basándose exclusivamente en evidencias textuales encontradas en el examen.
* **User Prompt:** Inyecta de forma dinámica las variables capturadas en la interfaz de usuario: la Rúbrica definida por el docente y el Texto extraído del PDF del estudiante (Obtenido previamente en la Actividad 1)
* **Hiperparámetros de Control:** Se configuró una temperatura baja (`temperature: 0.2`) para mitigar la alucinación del LLM y garantizar consistencia y replicabilidad en las calificaciones académicas. Además, se forzó el uso de capacidades de razonamiento profundo mediante el parámetro `enable_thinking: true`.

---

## 🛠️ Guía de Evaluación para el Docente

Para validar el funcionamiento del sistema, siga estos sencillos pasos:

### Paso 1: Acceso a la Aplicación
Ingrese al enlace de producción generado por GitHub Pages:
👉 **[BOT Evaluador de Trabajos Prácticos](https://facundomatoff.github.io/DIPLO26_AVE_UTN_Rubrica_Bot/)**

### Paso 2: Configuración de la API Key Temporal
1. Busque el archivo dentro del entregable con el nombre **BOT_Google_Api_Key_Temporal** donde le adjunté la **API Key Temporal de Google Gemini 3.0 Flash**.
2. Copie la clave (con formato `AlzaSyxxxxxxxx...`) y péguela en el campo superior llamado **"🔑 API Key Temporal de Google AI Studio"**.
   * *Nota de Seguridad:* Esta clave se almacena únicamente en la memoria volátil de su navegador y expira en un mes. Ningún dato sensible es guardado en los servidores de GitHub.

### Paso 3: Carga del Examen del Alumno
1. Haga clic en el botón **"📁 Seleccionar Archivo PDF"** y suba cualquier entrega digital de un alumno en formato PDF.
2. El sistema extraerá automáticamente el texto legible y lo volcará en el área de edición inferior por si desea realizar ajustes manuales.

### Paso 4: Prompt del BOT
La aplicación cuenta con campo con el Prompt del BOT que se utiliza para guiar el proceso de evaluación a través de la Rúbrica.

### Paso 5: Definición de la Rúbrica
La aplicación requiere de la rúbrica analítica, la cual se enviará al BOT como prompt de usuario para ser procesado junto al prompt del Sistema.

### Paso 6: Ejecución del Agente
Haga clic en **"⚡ Ejecutar Agente de Evaluación con Gemini"**. El modelo activará sus capacidades de pensamiento profundo. En unos segundos, el sistema desplegará en pantalla el reporte final estructurado con:
* Nota final calculada.
* Justificación criterio por criterio.
* Puntos fuertes destacados.
* Oportunidades claras de mejora.

---

## 🛑 Ciclo de Vida del Proyecto
Esta aplicación fue construida con el único propósito de demostrar competencias en la conceptualización de prompts pedagógicos, orquestación de LLMs y desarrollo ágil de apps con IA para acreditar la materia. Una vez calificada y aprobada la entrega, **tanto el repositorio como la API Key temporal y el despliegue web serán dados de baja definitivamente**.

## 🛑 Uso de AI para Diseño y Codificación de esta Aplicación
Esta aplicación fue diseñada y codificada con la asistencia de AI de Modelos como Claude Sonnet, GPT y Gemini. Durante su implementación, el usuario se encontró con varios errores que los modelos no pudieron resolver y se necesitó de experiencia humana, para evitar entrar en ciclos reiterativos que no lograban resolver el problema, pero que consumian varios requests y tokens.


