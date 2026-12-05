import { doesFor, whatFor } from "@/lib/map-data.js";

export function codeLanguage(filePath = "") {
  const extension = filePath.split(".").pop()?.toLowerCase();
  return ({
    js: "JavaScript", jsx: "React JSX", ts: "TypeScript", tsx: "React TSX", css: "CSS", scss: "SCSS",
    html: "HTML", json: "JSON", md: "Markdown", mdx: "MDX", yml: "YAML", yaml: "YAML", py: "Python",
    rb: "Ruby", go: "Go", rs: "Rust", java: "Java", sh: "Shell", mjs: "JavaScript", cjs: "JavaScript",
    vue: "Vue", svelte: "Svelte", svg: "SVG", pdf: "PDF", png: "PNG", jpg: "JPEG", jpeg: "JPEG", gif: "GIF", webp: "WebP", avif: "AVIF",
  })[extension] || "Text";
}

export function alternateExplanation(item, lang, version = 1) {
  const type = item?.tag || item?.layer || "default";
  if (version === 2) {
    const purpose = doesFor(item, lang) || whatFor(item, lang);
    return lang === "es"
      ? `Paso a paso: primero aparece una necesidad relacionada con ${item.title}. Después, esta parte hace su trabajo. El resultado es sencillo: ${purpose}`
      : `Step by step: first there is a need related to ${item.title}. Then this part does its job. The result is simple: ${purpose}`;
  }
  if (version === 3) {
    const identity = whatFor(item, lang);
    return lang === "es"
      ? `La forma más corta de entenderlo: ${item.title} existe para resolver una tarea concreta. ${identity} Sin esta parte, esa tarea tendría que resolverse en otro lugar.`
      : `The shortest way to understand it: ${item.title} exists to solve one specific task. ${identity} Without this part, that task would need to be handled somewhere else.`;
  }
  if (type === "component") {
    const name = item.title;
    const key = name.toLowerCase();
    const variants = [
      [/chat|conversation|messagebox/, [`${name} es como una conversación de ayuda: mantiene juntas las preguntas y respuestas para poder seguir el hilo.`, `${name} is like a help conversation: it keeps questions and answers together so the thread is easy to follow.`]],
      [/guide|tour|onboarding/, [`${name} es como una persona que te acompaña durante una visita y te explica cada zona cuando llegas a ella.`, `${name} is like someone accompanying you on a tour and explaining each area as you reach it.`]],
      [/repo.*tree|file.*tree|explorer/, [`${name} es como el índice de un archivador: abre carpetas hasta llegar al documento que buscas.`, `${name} is like the index of a filing cabinet: open folders until you reach the document you need.`]],
      [/edge|connector|connection|link/, [`${name} es como una flecha dibujada entre dos notas: enseña de forma directa que están relacionadas.`, `${name} is like an arrow drawn between two notes: it directly shows that they are related.`]],
      [/^(?!.*lane).*(chip|node|item)/, [`${name} es como una etiqueta sobre un mapa: representa una parte concreta y permite abrir más información.`, `${name} is like a label on a map: it represents one specific part and opens more information.`]],
      [/lane|section|group/, [`${name} es como una estantería: mantiene juntas las piezas que pertenecen al mismo tipo.`, `${name} is like a shelf: it keeps pieces of the same type together.`]],
      [/app|root|shell/, [`${name} es como la estructura de una casa: sostiene y conecta las distintas habitaciones de la aplicación.`, `${name} is like the structure of a house: it supports and connects the application's different rooms.`]],
      [/search|finder|command/, [`${name} es como el buscador de una biblioteca: escribes una pista y te acerca a lo que necesitas.`, `${name} is like a library search desk: you enter a clue and it brings you closer to what you need.`]],
      [/button|action|cta/, [`${name} es como un interruptor: al pulsarlo le dices a la aplicación que haga algo concreto.`, `${name} is like a switch: pressing it tells the application to do one specific thing.`]],
      [/card|tile/, [`${name} es como una ficha de catálogo: coloca junta la información importante para revisarla rápidamente.`, `${name} is like a catalog card: it keeps the important information together for quick scanning.`]],
      [/modal|dialog|drawer/, [`${name} es como una pequeña ventana de conversación encima de la tarea que ya estabas haciendo.`, `${name} is like a small conversation window placed over the task you were already doing.`]],
      [/input|field|textarea/, [`${name} es como una casilla de un formulario en papel: ahí escribes un dato concreto.`, `${name} is like one box on a paper form: it is where you enter one specific value.`]],
      [/form/, [`${name} es como un cuestionario que reúne, paso a paso, toda la información necesaria.`, `${name} is like a questionnaire that gathers all the required information step by step.`]],
      [/nav|menu|sidebar|breadcrumb/, [`${name} es como un mapa del edificio: te enseña a dónde puedes ir y dónde estás.`, `${name} is like a building map: it shows where you can go and where you are.`]],
      [/table|grid|list/, [`${name} es como una hoja ordenada: coloca muchos elementos juntos para compararlos con facilidad.`, `${name} is like an organized sheet: it places many items together so they are easy to compare.`]],
      [/avatar|profile|user/, [`${name} funciona como una foto en una tarjeta de identificación: permite reconocer a una persona rápidamente.`, `${name} works like the photo on an ID card: it helps identify a person quickly.`]],
      [/badge|tag|status|pill/, [`${name} es como una pegatina pequeña: resume un estado o categoría con muy poco espacio.`, `${name} is like a small sticker: it summarizes a status or category in very little space.`]],
      [/select|dropdown|combobox/, [`${name} es como una lista de opciones preparada: solo tienes que abrirla y escoger una.`, `${name} is like a prepared list of choices: open it and pick one.`]],
      [/tabs?/, [`${name} se parece a las pestañas de una carpeta: cambia la sección visible sin cerrar lo demás.`, `${name} is like tabs in a folder: it changes the visible section without closing everything else.`]],
      [/tooltip|popover/, [`${name} es como una nota breve que aparece justo cuando necesitas una aclaración.`, `${name} is like a short note that appears exactly when you need clarification.`]],
      [/toast|alert|notice|message/, [`${name} es como un aviso rápido: confirma qué ha pasado y después desaparece o espera una acción.`, `${name} is like a quick notice: it confirms what happened and then disappears or waits for an action.`]],
    ];
    const match = variants.find(([pattern]) => pattern.test(key));
    if (match) return match[1][lang === "es" ? 0 : 1];
  }
  const es = {
    component: `${item.title} reúne una función visual concreta para poder usarla de la misma manera en todo el producto.`,
    page: `${item.title} es como una habitación: reúne varias piezas para que la persona pueda hacer una tarea completa.`,
    data: `${item.title} funciona como un mensajero: busca la información y se la entrega a la pantalla que la necesita.`,
    config: `${item.title} es como una lista de instrucciones: le dice al proyecto qué necesita y cómo debe arrancar.`,
    doc: `${item.title} es el manual del proyecto: explica las decisiones para que cualquier persona pueda orientarse.`,
    workflow: `${item.title} es como un robot de revisión: comprueba automáticamente que los cambios funcionen bien.`,
    tokens: `${item.title} es como una caja de colores y medidas compartida: ayuda a que toda la interfaz se vea igual.`,
    entry: `${item.title} es la puerta de entrada: desde aquí empieza a funcionar la aplicación.`,
    tool: `${item.title} ahorra trabajo manual: realiza una tarea repetitiva de forma automática.`,
    story: `${item.title} enseña ejemplos de cómo puede verse y comportarse una pieza de la interfaz.`,
    default: `${item?.title || "Esta parte"} es una pieza del proyecto. Trabaja junto a otras piezas para que la aplicación funcione.`,
  };
  const en = {
    component: `Think of ${item.title} as a LEGO piece: it is built once and can be used on several screens.`,
    page: `${item.title} is like a room: it brings several pieces together so a person can complete a task.`,
    data: `${item.title} works like a messenger: it fetches information and delivers it to the screen that needs it.`,
    config: `${item.title} is like an instruction list: it tells the project what it needs and how to start.`,
    doc: `${item.title} is the project manual: it explains decisions so anyone can find their way around.`,
    workflow: `${item.title} is like a review robot: it automatically checks that changes work correctly.`,
    tokens: `${item.title} is like a shared box of colors and measurements that keeps the interface consistent.`,
    entry: `${item.title} is the front door: this is where the application starts running.`,
    tool: `${item.title} saves manual work by completing a repetitive task automatically.`,
    story: `${item.title} shows examples of how an interface piece can look and behave.`,
    default: `${item?.title || "This part"} is one piece of the project. It works with other pieces to make the application run.`,
  };
  const messages = lang === "es" ? es : en;
  return messages[type] || messages.default;
}
