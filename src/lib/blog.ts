export type EntradaBlog = {
  slug: string;
  titulo: string;
  tema: string;
  resumen: string;
  imagen: string;
  alt: string;
  posicion?: string;
  secciones: { titulo: string; parrafos: string[] }[];
  fuentes: { nombre: string; url: string }[];
};

export const entradas: EntradaBlog[] = [
  {
    slug: "leer-una-parcela-de-inventario",
    titulo: "Cómo leer una parcela de inventario forestal",
    tema: "Trabajo de campo",
    resumen: "Una planilla registra 18 árboles. Para saber qué dice esa cifra sobre el bosque, hacen falta tres datos que suelen estar en la cabecera de la hoja.",
    imagen: "/forestal/copas-desde-el-suelo.webp",
    alt: "Troncos de árboles vistos desde el suelo hasta sus copas",
    secciones: [
      {
        titulo: "Empieza por los límites de la parcela",
        parrafos: [
          "Imagina que encuentras dos planillas con el mismo total de árboles. Una corresponde a una parcela de 20 por 20 metros y otra a una de 20 por 40. La segunda cubre el doble de superficie. Antes de comparar resultados, busca la superficie medida, la fecha de la visita y el criterio que decidió qué árboles entraban en la cuenta.",
          "Ese último dato cambia la lectura. Si la brigada contó los troncos a partir de diez centímetros de diámetro, la cifra deja fuera a los más delgados. Una parcela con abundante regeneración puede tener pocos árboles que superen ese umbral.",
        ],
      },
      {
        titulo: "Ponle una unidad al resultado",
        parrafos: [
          "Volvamos a la primera planilla. Sus 20 por 20 metros suman 400 metros cuadrados, equivalentes a 0,04 hectáreas. Si el equipo registró 18 árboles en esa superficie, dividir 18 entre 0,04 da una densidad de 450 árboles por hectárea para esa parcela y ese diámetro mínimo.",
          "En tu informe, conserva los dos valores. El conteo de 18 permite revisar el trabajo original y la densidad facilita comparar parcelas de distinto tamaño. Para estimar una propiedad entera hace falta conocer la distribución de todas las parcelas y el diseño de muestreo.",
        ],
      },
      {
        titulo: "Deja pistas para la próxima visita",
        parrafos: [
          "El DAP es el diámetro a la altura del pecho. La FAO usa 1,30 metros como referencia y detalla cómo proceder ante formas irregulares del tronco. Si la brigada tomó la medida por encima de un ensanchamiento, anotar el punto exacto permite repetirla en el mismo lugar.",
          "Una ficha que conserva el código de parcela, las coordenadas y las observaciones del equipo ayuda a resolver una duda frecuente al volver al bosque. Cuando dos diámetros difieren, ¿creció el árbol o cambió el punto donde se midió?",
        ],
      },
    ],
    fuentes: [
      { nombre: "FAO · Inventario forestal y diseño del muestreo", url: "https://www.fao.org/sustainable-forest-management-toolbox/modules/forest-inventory/es" },
      { nombre: "FAO · Manual de campo, apéndice sobre medición de árboles", url: "https://www.fao.org/4/ae578s/AE578S06.htm" },
    ],
  },
  {
    slug: "bosque-de-ribera",
    titulo: "Qué observar en el bosque que bordea una quebrada",
    tema: "Bosques y agua",
    resumen: "La sombra, las raíces y las huellas de la lluvia ayudan a leer una ribera. Así puedes documentar un tramo y volver a observarlo en otra época del año.",
    imagen: "/forestal/bosque-arroyo.webp",
    alt: "Un arroyo discurre entre rocas y árboles de un bosque",
    posicion: "50% 72%",
    secciones: [
      {
        titulo: "Mira la orilla antes de mirar el agua",
        parrafos: [
          "Desde un puente puedes ver dos tramos de una misma quebrada. En uno, las copas se tocan sobre el cauce. En el otro, el sol llega hasta el agua y hay un claro en la orilla. Si tuvieras que regresar en seis meses, ¿qué anotarías para reconocer los cambios?",
          "El bosque de ribera es la vegetación arbolada que acompaña al curso de agua. Sus raíces ayudan a sujetar el suelo y sus copas dan sombra. Entre los tallos y la hojarasca puede quedar retenida parte del sedimento que arrastra el agua de lluvia al bajar por la ladera.",
        ],
      },
      {
        titulo: "Sigue las huellas de la lluvia",
        parrafos: [
          "Busca en la margen un surco que baje de un camino, una acumulación de arena cerca de la orilla o un tramo de raíces expuestas. Marca cada observación en un croquis sencillo. Así podrás distinguir lo que viste directamente de lo que aún falta comprobar aguas arriba.",
          "Un ejemplo sería anotar «agua marrón junto al puente después del aguacero». La corriente puede arrastrar suelo desde la ladera y también levantar partículas que estaban en el propio lecho. El color, por sí solo, deja abierta la pregunta sobre su procedencia.",
        ],
      },
      {
        titulo: "Elige un punto al que puedas volver",
        parrafos: [
          "Desde un acceso seguro, toma una foto que incluya una referencia estable, como el puente o una roca grande. Guarda la fecha, la dirección de la toma, el tramo observado y si había llovido. En la siguiente visita podrás encuadrar esa misma margen.",
          "Al comparar las dos imágenes, fíjate en detalles concretos. ¿El claro sigue teniendo la misma extensión? ¿La arena se acumuló en el mismo sitio? Esas preguntas ayudan a decidir qué conviene medir en una visita de seguimiento.",
        ],
      },
    ],
    fuentes: [
      { nombre: "Servicio Forestal de Estados Unidos · Funciones del bosque de ribera", url: "https://research.fs.usda.gov/centers/nac/riparianforestbuffers" },
      { nombre: "Servicio Geológico de Estados Unidos · Turbidez y partículas en el agua", url: "https://www.usgs.gov/water-science-school/science/turbidity-and-water" },
    ],
  },
  {
    slug: "preparar-la-ficha-gremial",
    titulo: "Cómo preparar tu ficha para el censo gremial",
    tema: "Vida gremial",
    resumen: "Cuándo marcar «Re censo», qué documento tener a mano y cómo contar tu experiencia forestal con ejemplos que quepan en el formulario.",
    imagen: "/forestal/colinas-boscosas.webp",
    alt: "Panorámica de colinas cubiertas de bosque",
    posicion: "50% 16%",
    secciones: [
      {
        titulo: "Marca «Re censo» solo si ya eres socio",
        parrafos: [
          "La ficha del censo sirve para dos trámites. Si ya eres parte de APERTESUFORAVEN y quieres actualizar tus datos, marca la casilla «Re censo»: no requiere pago y puedes indicar tu número de socio si lo tienes a mano. Si solicitas incorporarte por primera vez, deja la casilla sin marcar: la ficha se toma como solicitud de nuevo ingreso y puedes contar cómo conociste la asociación.",
          "Antes de empezar, reúne tu cédula, el año de graduación y una copia legible del título en PDF, JPG o PNG de hasta 3 MB. El formulario también pide tu edad, ubicación actual, correo electrónico y teléfono. Comprueba que sigues teniendo acceso a los datos de contacto que vas a escribir.",
        ],
      },
      {
        titulo: "Cuenta qué has hecho en el terreno",
        parrafos: [
          "En el perfil académico puedes indicar el título que obtuviste, la institución y tu área de formación. Reserva el espacio de cursos adicionales para estudios como un taller de cartografía o una capacitación en viveros. En el perfil profesional, escoge una tarea que hayas realizado y cuenta qué parte estuvo a tu cargo.",
          "Por ejemplo, alguien que trabajó en inventarios podría escribir «Medí diámetros en parcelas permanentes y revisé las planillas de la brigada». Las habilidades amplían esa descripción con algo concreto, como el manejo de GPS o la identificación de especies. Añade las instituciones o empresas donde adquiriste esa experiencia.",
        ],
      },
      {
        titulo: "Aclara tu disponibilidad y conserva la referencia",
        parrafos: [
          "La ficha distingue tu situación laboral, la posibilidad de empezar a trabajar de inmediato y la prestación de asesorías. Puedes tener un empleo y ofrecer consultorías puntuales. Responde cada pregunta según tus condiciones actuales.",
          "Al guardar la ficha recibirás una referencia. Consérvala para consultar el trámite. Si marcaste «Re censo», no hay pago pendiente. Para el nuevo ingreso, el aporte equivale a USD 5 en bolívares a la tasa del BCV del día: cuando la página muestre el importe y los datos de Pago Móvil, podrás hacer la transferencia desde tu banco. Después, usa el botón de WhatsApp y adjunta el comprobante para que tesorería lo revise.",
        ],
      },
    ],
    fuentes: [
      { nombre: "APERTESUFORAVEN · Abrir el censo gremial", url: "/registro" },
    ],
  },
];
