  function m(ini, n, c, on, role) { return { ini: ini, n: n, c: c, on: !!on, role: role || "" }; }

  var DEFAULT_ROOMS = [
    { id: "calculo-ii", name: "Cálculo II", desc: "Integrales, series y repaso del parcial.", mine: true, meta: "Diego subió uno hoy" },
    { id: "equipo-de-diseno", name: "Equipo de diseño", desc: "Documentos del proyecto y revisiones de la semana.", mine: false, meta: "Ayer" },
    { id: "lectura-de-fisica", name: "Lectura de física", desc: "Capítulos del libro y dudas para la IA.", mine: true, meta: "Hace 3 días" },
    { id: "club-de-lectura", name: "Club de lectura", desc: "Un libro al mes y notas compartidas.", mine: false, meta: "Hace 1 semana" }
  ];
  var INVITES = {
    "algebra-lineal": { name: "Álgebra lineal", desc: "Matrices, determinantes y espacios vectoriales.", by: "Diego", ini: "DM", c: "b", members: 5 },
    "proyecto-final": { name: "Proyecto final", desc: "Rúbrica y entregas del curso.", by: "Sofía", ini: "SL", c: "c", members: 3 }
  };

  var PDF = "Integrales_por_partes.pdf";
  var SER = "Series_y_convergencia.pdf";
  var SEEDS = {
    "calculo-ii": {
      ambient: true,
      read: 3,
      pin: 3,
      requests: [{ ini: "CM", n: "Camila Ruiz", c: "b" }],
      members: [m("VR", "Valeria", "a", true, "Creadora"), m("DM", "Diego", "b", true), m("SL", "Sofía", "c", true), m("AL", "Ana", "a", false)],
      files: [PDF, "Guia_parcial.docx", SER, "Apuntes_semana_3.docx", "Ejercicios_resueltos.pdf", "Formulario_integrales.pdf", "Parcial_anterior.pdf", "Resumen_series.docx"],
      msgs: [
        { a: "DM", t: "15:38", d: -1, x: "Subí mis apuntes de integrales a la sala para que los tengamos todos.", f: PDF, r: { "🎉": ["SL", "VR"] } },
        { a: "SL", t: "15:41", d: -1, x: "Gracias, Diego. ¿Alguien revisó el ejercicio 4 de @Integrales_por_partes.pdf?" },
        { a: "VR", t: "15:42", x: "Lo voy a consultar con la IA y les cuento. Subo la guía del parcial en un rato." },
        { a: "DM", t: "15:44", x: "Perfecto, y repasamos a las 5." }
      ],
      qa: [{ q: "¿Cuándo conviene usar integración por partes?", v: 0 }, { q: "¿Cómo resuelvo el ejercicio 4?", v: 0 }],
      kb: [
        { file: PDF, page: 4, q: "¿Cuándo conviene usar integración por partes?",
          kw: ["conviene", "cuando", "usar", "aplica", "aplicar", "partes", "producto"],
          text: "Se aplica integración por partes cuando el integrando es un producto de funciones de distinto tipo, por ejemplo x·eˣ. Se elige u de modo que su derivada simplifique la integral.",
          ans: ["Cuando el integrando es un producto de funciones, como x·eˣ. Elige u de modo que su derivada simplifique la integral.",
                "Conviene si la integral es un producto de funciones de distinto tipo, por ejemplo x·eˣ; escoge u para que al derivarla se simplifique."] },
        { file: PDF, page: 5, q: "¿Cómo elijo u?",
          kw: ["liate", "elegir", "elijo", "escoger", "escojo"],
          text: "Para elegir u sigue el orden LIATE: logarítmica, inversa trigonométrica, algebraica, trigonométrica y exponencial. La primera de la lista que aparezca es la mejor opción para u.",
          ans: ["Sigue el orden LIATE (logarítmica, inversa, algebraica, trigonométrica, exponencial): la primera que aparezca en el integrando es tu u.",
                "Usa LIATE para escoger u: va primero la función que aparezca antes en logarítmica, inversa, algebraica, trigonométrica y exponencial."] },
        { file: PDF, page: 7, q: "¿Cómo resuelvo el ejercicio 4?",
          kw: ["ejercicio", "4", "resuelvo", "resolver", "resuelve"],
          text: "Ejercicio 4. ∫ x ln x dx: toma u = ln x y dv = x dx. Entonces du = dx/x y v = x²/2, y la integral queda reducida a una potencia.",
          ans: ["Toma u = ln x y dv = x dx. Entonces du = dx/x y v = x²/2, y la integral queda reducida a una potencia.",
                "Elige u = ln x y dv = x dx: así du = dx/x, v = x²/2 y solo queda integrar una potencia."] },
        { file: SER, page: 3, q: "¿Cuándo converge una serie?",
          kw: ["serie", "series", "converge", "convergencia", "convergente", "geometrica", "suma", "razon"],
          text: "Una serie geométrica Σ arⁿ converge si |r| < 1 y su suma vale a/(1 − r). Si |r| ≥ 1, la serie diverge.",
          ans: ["Una serie geométrica converge cuando |r| < 1 y suma a/(1 − r); si |r| ≥ 1, diverge.",
                "Si la razón cumple |r| < 1, la serie geométrica converge y su suma es a/(1 − r)."] },
        { file: SER, page: 8, q: "¿Qué dice el criterio del cociente?",
          kw: ["cociente", "criterio", "diverge", "absolutamente", "limite"],
          text: "Criterio del cociente: si lím |aₙ₊₁/aₙ| < 1, la serie converge absolutamente; si es mayor que 1, diverge; si vale 1, el criterio no decide.",
          ans: ["Si el límite de |aₙ₊₁/aₙ| es menor que 1, la serie converge absolutamente; si es mayor que 1, diverge; si vale 1, no decide.",
                "Con el criterio del cociente: límite menor que 1 converge, mayor que 1 diverge y igual a 1 no permite concluir."] },
        { file: "Guia_parcial.docx", page: 1, q: "¿Qué cubre el parcial?",
          kw: ["parcial", "cubre", "examen", "temas", "duracion", "minutos", "evaluacion", "entra"],
          text: "El parcial cubre integración por partes, sustitución trigonométrica y convergencia de series. Duración: 90 minutos; se permite una hoja de fórmulas.",
          ans: ["El parcial cubre integración por partes, sustitución trigonométrica y convergencia de series. Dura 90 minutos y se permite una hoja de fórmulas.",
                "Entran integración por partes, sustitución trigonométrica y series. Son 90 minutos, con una hoja de fórmulas."] },
        { file: "Apuntes_semana_3.docx", page: 2, q: "¿Qué dice el teorema fundamental?",
          kw: ["area", "teorema", "definida", "fundamental", "derivada"],
          text: "Repaso: la integral definida mide el área bajo la curva y el teorema fundamental del cálculo conecta derivada e integral.",
          ans: ["La integral definida mide el área bajo la curva, y el teorema fundamental del cálculo conecta derivada e integral.",
                "El teorema fundamental une derivada e integral: la integral definida es el área bajo la curva."] }
      ]
    },
    "equipo-de-diseno": {
      read: 0,
      members: [m("MP", "María", "b", true, "Creadora"), m("JR", "Jorge", "c", true), m("AL", "Ana", "a", false), m("VR", "Valeria", "a", true), m("PB", "Pablo", "b", false), m("LU", "Lucía", "c", true)],
      files: ["Brief_proyecto.pdf", "Guia_de_estilo.pdf", "Paleta_y_tipografia.pdf", "Wireframes_v2.pdf", "Feedback_semana_2.docx", "Checklist_accesibilidad.pdf", "Moodboard.pdf", "Entrega_cliente.docx", "Notas_reunion_14.docx", "Sistema_de_componentes.pdf", "Roadmap_Q2.pdf"],
      msgs: [
        { a: "MP", t: "10:12", x: "Subí la guía de estilo actualizada.", f: "Guia_de_estilo.pdf" },
        { a: "JR", t: "10:20", x: "Perfecto, la reviso antes de la reunión." }
      ],
      qa: [],
      kb: [
        { file: "Guia_de_estilo.pdf", page: 2, q: "¿Qué tipografía usa el proyecto?",
          kw: ["tipografia", "inter", "fuente", "espaciado", "titulares", "display"],
          text: "La tipografía principal es Inter; los titulares cortos usan una familia display. El espaciado sigue una escala de 4 px.",
          ans: ["La tipografía principal es Inter, y los titulares cortos usan una familia display. El espaciado sigue una escala de 4 px.",
                "Inter para el texto y una familia display solo en titulares cortos; todo el espaciado va en múltiplos de 4 px."] },
        { file: "Checklist_accesibilidad.pdf", page: 1, q: "¿Qué pide el checklist de accesibilidad?",
          kw: ["accesibilidad", "contraste", "foco", "tactiles", "controles", "checklist"],
          text: "Todo texto debe cumplir contraste 4.5:1; los controles táctiles miden al menos 44 px y el foco debe ser visible.",
          ans: ["Contraste mínimo de 4.5:1 en el texto, controles táctiles de al menos 44 px y foco siempre visible.",
                "Pide contraste 4.5:1, objetivos táctiles de 44 px como mínimo y un foco visible."] }
      ]
    },
    "lectura-de-fisica": {
      members: [m("VR", "Valeria", "a", true, "Creadora"), m("SL", "Sofía", "c", true), m("TM", "Tomás", "b", false)],
      files: ["Capitulo_3_Cinematica.pdf", "Problemas_cap3.pdf", "Formulas_basicas.docx"],
      msgs: [
        { a: "SL", t: "18:20", d: -1, x: "¿Alguien sacó el problema 2 del capítulo 3?" },
        { a: "VR", t: "18:32", d: -1, x: "Aún no, lo pregunto a la IA." }
      ],
      qa: [],
      kb: [
        { file: "Capitulo_3_Cinematica.pdf", page: 5, q: "¿Qué fórmulas da el MRUA?",
          kw: ["mrua", "velocidad", "aceleracion", "desplazamiento", "formulas", "rectilineo"],
          text: "En el movimiento rectilíneo uniformemente acelerado, la velocidad cambia de forma lineal: v = v₀ + at, y el desplazamiento es x = x₀ + v₀t + ½at².",
          ans: ["La velocidad es v = v₀ + at y el desplazamiento x = x₀ + v₀t + ½at².",
                "Con aceleración constante: v = v₀ + at y x = x₀ + v₀t + ½at²."] },
        { file: "Problemas_cap3.pdf", page: 2, q: "¿Cómo se resuelve el problema 2?",
          kw: ["problema", "2", "coche", "reposo", "resuelve", "resuelvo"],
          text: "Problema 2: un coche parte del reposo con a = 3 m/s². A los 5 s alcanza v = 15 m/s y ha recorrido 37,5 m.",
          ans: ["El coche parte del reposo con a = 3 m/s²: a los 5 s alcanza 15 m/s y ha recorrido 37,5 m.",
                "Con a = 3 m/s² desde el reposo, a los 5 s lleva v = 15 m/s y ha recorrido 37,5 m."] }
      ]
    },
    "club-de-lectura": {
      read: 0,
      members: [m("CR", "Carlos", "a", true, "Creador"), m("NT", "Nuria", "b", false), m("EB", "Elena", "c", true), m("VR", "Valeria", "a", true, "Administrador"), m("IV", "Iván", "b", false)],
      files: ["Notas_del_mes.docx"],
      msgs: [{ a: "CR", t: "20:05", d: -7, x: "Ya está la fecha de la próxima reunión en las notas." }],
      qa: [],
      kb: [
        { file: "Notas_del_mes.docx", page: 1, q: "¿Qué leemos este mes?",
          kw: ["leemos", "libro", "reunion", "mes", "citas", "jueves", "paramo"],
          text: "Este mes leemos «Pedro Páramo»: la reunión es el último jueves y cada persona trae tres citas favoritas.",
          ans: ["Este mes leemos «Pedro Páramo». La reunión es el último jueves y cada persona trae tres citas favoritas.",
                "Toca «Pedro Páramo»; nos vemos el último jueves del mes con tres citas favoritas cada uno."] }
      ]
    },
    "algebra-lineal": {
      members: [m("DM", "Diego", "b", true, "Creador"), m("VR", "Valeria", "a", true), m("MC", "Marcos", "c", false), m("PA", "Paula", "a", true), m("RF", "Rafa", "b", false)],
      files: ["Matrices_y_determinantes.pdf", "Espacios_vectoriales.pdf"],
      msgs: [{ a: "DM", t: "09:10", x: "Bienvenida, Valeria. Aquí van los apuntes de los primeros temas." }],
      qa: [],
      kb: [
        { file: "Matrices_y_determinantes.pdf", page: 3, q: "¿Cuándo es invertible una matriz?",
          kw: ["invertible", "matriz", "determinante", "inversa"],
          text: "Una matriz cuadrada es invertible si y solo si su determinante es distinto de cero.",
          ans: ["Una matriz cuadrada es invertible si y solo si su determinante es distinto de cero.",
                "Cuando su determinante no vale cero, la matriz cuadrada tiene inversa."] },
        { file: "Espacios_vectoriales.pdf", page: 2, q: "¿Qué es una base?",
          kw: ["base", "independiente", "genera", "vectores", "espacio", "lineal"],
          text: "Un conjunto de vectores es una base si es linealmente independiente y genera todo el espacio.",
          ans: ["Una base es un conjunto de vectores linealmente independiente que genera todo el espacio.",
                "Son los vectores independientes que, combinados, generan el espacio completo."] }
      ]
    },
    "proyecto-final": {
      members: [m("SL", "Sofía", "c", true, "Creadora"), m("VR", "Valeria", "a", true), m("LE", "Leo", "b", false)],
      files: ["Rubrica_entrega.pdf"],
      msgs: [{ a: "SL", t: "09:40", x: "Dejé la rúbrica en la sala para que la leamos antes del lunes." }],
      qa: [],
      kb: [
        { file: "Rubrica_entrega.pdf", page: 1, q: "¿Cuánto vale la entrega final?",
          kw: ["entrega", "vale", "nota", "rubrica", "codigo", "documentacion", "presentacion", "porcentaje"],
          text: "La entrega final vale el 40 % de la nota: 20 % código, 10 % documentación y 10 % presentación oral.",
          ans: ["La entrega final vale el 40 % de la nota: 20 % código, 10 % documentación y 10 % presentación oral.",
                "Pesa un 40 % de la nota, repartido en código (20 %), documentación (10 %) y presentación oral (10 %)."] }
      ]
    }
  };

export { m, DEFAULT_ROOMS, INVITES, SEEDS };
