/* Todo el contenido del juego: modos, medidas, sucesos y personajes.
   Aquí no hay reglas; las reglas están en motor.js. */
const Datos = (() => {
  'use strict';

  const MODOS = {
    primera: {
      n: 'Primera legislatura', nivel: 'Normal', trimestres: 16,
      donde: 'Cuatro años por delante y un pueblo que te mira.',
      nota: 'Empiezas con la caja saneada y la muralla en pie. Los socavones ya estaban ahí.',
      caja: 150000, pop: 52, serv: 48, mur: 62, soc: 36, fies: 55, hab: 1698,
      ingresos: 430000, fijos: 395000, deuda: -600000
    },
    reeleccion: {
      n: 'Segundo mandato', nivel: 'Difícil', trimestres: 16,
      donde: 'Te votaron otra vez. No sabes si fue una promesa o una condena.',
      nota: 'Arrastras deuda, los socavones han crecido y en el pueblo ya te conocen demasiado.',
      caja: 70000, pop: 44, serv: 44, mur: 50, soc: 46, fies: 45, hab: 1664,
      ingresos: 418000, fijos: 392000, deuda: -600000
    },
    corto: {
      n: 'Mandato corto', nivel: 'Exprés', trimestres: 8,
      donde: 'Dos años: lo que queda después de una moción que no salió.',
      nota: 'Poco tiempo, mucha lista de cosas pendientes. Para echar una partida rápida.',
      caja: 180000, pop: 55, serv: 50, mur: 60, soc: 40, fies: 55, hab: 1698,
      ingresos: 440000, fijos: 400000, deuda: -600000
    }
  };

  const CATS = {
    servicios: { n: 'Servicios', corto: 'Servicios' },
    muralla: { n: 'Muralla y patrimonio', corto: 'Muralla' },
    calles: { n: 'Calles y socavones', corto: 'Calles' },
    fiestas: { n: 'Fiestas y vida', corto: 'Fiestas' },
    pueblo: { n: 'Pueblo y empleo', corto: 'Pueblo' },
    cuentas: { n: 'Cuentas', corto: 'Cuentas' }
  };

  /* Medidas. efe: caja (una vez), mant (cada trimestre, negativo = ahorro),
     pop, serv, mur, soc (gravedad), fies, hab, goteo (lo que crecen los socavones cada trimestre). */
  const MEDIDAS = [
    { id: 'pediatra', cat: 'servicios', n: 'Pediatra dos días por semana', coste: 60000, efe: { serv: 16, pop: 5 },
      txt: 'Dos días. Es lo que hay. Pero es más de lo que había.', quien: 'La concejala de Sanidad, con la lista de espera en la mano' },
    { id: 'medico', cat: 'servicios', n: 'Médico a jornada completa', coste: 120000, mant: 6000, efe: { serv: 28, pop: 6 },
      txt: 'Consultorio abierto de lunes a viernes. La gente deja de ir a Talavera para una receta.', quien: 'El centro de salud, que lleva años pidiéndolo' },
    { id: 'bus', cat: 'servicios', n: 'Bus directo a Talavera los sábados', coste: 35000, mant: 2000, efe: { serv: 12, pop: 4 },
      txt: 'Dos viajes por la mañana y dos por la tarde. Los chavales dejan de depender del padre.', quien: 'La asociación de vecinos' },
    { id: 'colegio', cat: 'servicios', n: 'Arreglar el tejado del colegio', coste: 70000, efe: { serv: 14, pop: 4 },
      txt: 'Cubierta nueva, y los cubos del pasillo se van a la chatarra.', quien: 'El AMPA, que ya ha recogido firmas dos veces' },
    { id: 'guarderia', cat: 'servicios', n: 'Guardería en el antiguo bar', coste: 85000, mant: 3000, efe: { serv: 18, pop: 6, hab: 6 },
      txt: 'Doce plazas. Parece poco; es la diferencia entre quedarse y mudarse.', quien: 'Tres familias que se van a Talavera en junio' },
    { id: 'fibra', cat: 'servicios', n: 'Traer fibra hasta la plaza', coste: 45000, efe: { serv: 10, pop: 3 },
      txt: 'Las zanjas las pone el ayuntamiento; la teleco pone el cable y se lleva la gloria.', quien: 'El técnico que trabaja desde casa' },
    { id: 'cajero', cat: 'servicios', n: 'Un cajero en la plaza', coste: 12000, mant: 1500, efe: { serv: 6, pop: 3 },
      txt: 'El banco cerró la oficina y se llevó el cajero. Ahora lo pone el pueblo.', quien: 'La panadera, que ya no sabe dónde cobrar' },
    { id: 'padel', cat: 'servicios', n: 'Pista de pádel municipal', coste: 55000, efe: { fies: 8, pop: 3 }, caja: 3000,
      txt: 'Se paga sola los fines de semana. Los lunes amanece con latas.', quien: 'Los del club, que llevan cuatro años con el proyecto' },
    { id: 'muralla-apeo', cat: 'muralla', n: 'Apear el tramo que se cae', coste: 110000, efe: { mur: 20, pop: 4 },
      txt: 'Andamios, un arqueólogo y tres meses de coches mal aparcados.', quien: 'El arquitecto municipal, que no duerme desde marzo' },
    { id: 'muralla-restaura', cat: 'muralla', n: 'Restauración completa de la muralla', coste: 260000, efe: { mur: 40, pop: 8 }, caja: 5000,
      txt: 'La obra grande. Con la muralla entera, el pueblo empieza a salir en las guías.', quien: 'La Junta, que pone la mitad si el proyecto está bien hecho', unica: true },
    { id: 'torre', cat: 'muralla', n: 'Consolidar la torre de la iglesia', coste: 90000, efe: { mur: 12, pop: 4 },
      txt: 'El obispado pone la otra mitad. La campana vuelve a sonar a las doce.', quien: 'El párroco, que ya ha tenido que cerrar el campanario' },
    { id: 'plaza', cat: 'muralla', n: 'Adoquinar la Plaza Mayor', coste: 60000, efe: { mur: 8, fies: 6, pop: 3 },
      txt: 'Adoquín de verdad, con sus canaletas. Se acabó el barrizal de las fiestas.', quien: 'Los hosteleros de la plaza' },
    { id: 'socavon-hormigon', cat: 'calles', n: 'Inyección de hormigón en Pío XII', coste: 95000, efe: { soc: -30, pop: 5 },
      txt: 'Cierra la calle dos semanas. Los vecinos protestan y luego te dan la mano.', quien: 'El jefe de obra, con el plano de 1987 en la mano' },
    { id: 'socavon-estudio', cat: 'calles', n: 'Estudio geotécnico en serio', coste: 40000, efe: { soc: -6 }, goteo: -1,
      txt: 'Aburrido, caro y lo único que evita que el agujero vuelva cada primavera.', quien: 'El geólogo, que ya avisó en 2019' },
    { id: 'socavon-parche', cat: 'calles', n: 'Parchear con asfalto otra vez', coste: 16000, efe: { soc: -10, pop: -3 }, goteo: 1,
      txt: 'Barato, rápido y vuelve cada primavera con más ganas.', quien: 'La empresa de siempre, que ya tiene el bote preparado' },
    { id: 'socavon-colector', cat: 'calles', n: 'Colector nuevo bajo Pío XII', coste: 180000, efe: { soc: -50, serv: 6, pop: 8 },
      txt: 'La obra que hay que hacer. Duele, dura un verano y arregla el problema de raíz.', quien: 'El ingeniero de la Confederación' },
    { id: 'fiestas', cat: 'fiestas', n: 'Fiestas patronales como siempre', coste: 45000, efe: { fies: 30, pop: 6 },
      txt: 'Charanga, misa, vaquillas y verbena. Ni una novedad, ni una queja.', quien: 'La comisión de fiestas' },
    { id: 'fiestas-orquesta', cat: 'fiestas', n: 'Orquesta de verdad en las fiestas', coste: 75000, efe: { fies: 45, pop: 10 },
      txt: 'La que sale en la tele. Se hablará de estas fiestas hasta las siguientes.', quien: 'El de la peña, que ya ha llamado a la orquesta' },
    { id: 'feria-ajo', cat: 'fiestas', n: 'Feria del ajo y del queso', coste: 30000, efe: { fies: 18, pop: 4, caja: 8000 },
      txt: 'Casetas, un concurso de tortilla y tres autobuses de Talavera. Los puestos pagan su sitio.', quien: 'La cooperativa, que lleva el cartel hecho desde febrero' },
    { id: 'cancelar-fiestas', cat: 'fiestas', n: 'Suspender las fiestas este año', coste: 0, ahorro: 45000, efe: { fies: -40, pop: -12 },
      txt: 'Se ahorra. Se nota. Y se recuerda en las siguientes elecciones.', quien: 'Intervención, con los números en la mano' },
    { id: 'nave', cat: 'pueblo', n: 'Suelo industrial para una nave', coste: 80000, efe: { pop: 3, hab: 8 }, caja: 9000,
      txt: 'Doce empleos y un camión a las siete de la mañana. El polígono empieza a existir.', quien: 'El empresario de la cerámica, que quiere ampliar' },
    { id: 'vivero', cat: 'pueblo', n: 'Vivero de empresas en la antigua fábrica', coste: 65000, mant: 2000, efe: { pop: 4 }, caja: 5000,
      txt: 'Cuatro locales pequeños y un cartel. Dos funcionan, uno cierra y uno es una tienda de velas.', quien: 'La Cámara de Comercio' },
    { id: 'centro-datos', cat: 'pueblo', n: 'Centro de datos pequeño en el polígono', coste: 0, efe: { pop: -8 }, caja: 30000,
      txt: 'Paga como un grande y bebe del Tajo. Dieciocho empleos, dos de ellos del pueblo.', quien: 'Una empresa que ha llamado por teléfono' },
    { id: 'solar', cat: 'pueblo', n: 'Huerto solar en el monte', coste: 0, efe: { pop: -4 }, caja: 12000,
      txt: 'Doce mil al trimestre por unas placas que no dan ni un empleo. El monte no vuelve a ser el mismo.', quien: 'La empresa de renovables, con el contrato ya escrito' },
    { id: 'led', cat: 'cuentas', n: 'Cambiar las luminarias a LED', coste: 65000, mant: -6000, efe: { pop: 2 },
      txt: 'La factura de la luz baja una barbaridad. Se nota en el segundo recibo.', quien: 'El electricista municipal' },
    { id: 'auditoria', cat: 'cuentas', n: 'Auditoría de las cuentas', coste: 15000, efe: { pop: 2, caja: 18000 },
      txt: 'Sale un contrato de la luz que llevaba doce años renovándose solo. Se corta.', quien: 'Intervención, que ya sospechaba' }
  ];

  const PRIORIDADES = {
    calles: { n: 'Calles y socavones', txt: 'Las obras de Pío XII cuestan un 25 % menos este año.', des: 'calles', desc: 0.25 },
    servicios: { n: 'Servicios', txt: 'Lo que se gaste en médicos, bus y colegio rinde un 50 % más.', des: 'servicios', bonus: 0.5 },
    patrimonio: { n: 'Patrimonio', txt: 'La muralla y la iglesia cuestan un 25 % menos este año.', des: 'muralla', desc: 0.25 },
    fiestas: { n: 'Fiestas y vida', txt: 'Las fiestas cuestan un 25 % menos y levantan más el ánimo.', des: 'fiestas', desc: 0.25, bonus: 0.25 }
  };

  const TASAS = {
    baja: { n: 'Bajarlo un 8 %', txt: 'Se nota en el bolsillo. Se nota en la caja.', pop: 6, factor: 0.93 },
    congela: { n: 'Congelarlo', txt: 'Ni frío ni calor. Lo de siempre.', pop: 2, factor: 1 },
    sube: { n: 'Subirlo un 12 %', txt: 'Entra dinero. Y se entera todo el pueblo.', pop: -8, factor: 1.09 }
  };

  /* Sucesos. arte elige la ilustración; efe igual que en las medidas.
     cond(S) opcional para que solo salgan cuando toca. */
  const SUCESOS = [
    { id: 'muralla-cae', tit: 'Se cae un trozo de muralla', arte: 'muralla', peso: 16, cond: S => S.mur < 55,
      txt: 'Un vecino ha oído un crujido a las seis de la mañana y ha salido con la bata. Hay un boquete de tres metros en el tramo de poniente. Ya hay gente haciéndose fotos.',
      ops: [
        { t: 'Obra urgente, 60.000 €', efe: { caja: -60000, mur: 8, pop: 4 }, r: 'Los andamios están puestos el martes. Nadie te lo agradece, pero nadie se lleva un susto.' },
        { t: 'Vallar el tramo y esperar a la Junta', efe: { mur: -6, pop: -7 }, r: 'La valla lleva un cartel de "próximamente". El boquete ya tiene nombre en el pueblo.' },
        { t: 'Pedir a la Diputación que lo pague', efe: { caja: -15000, mur: 3, pop: 1 }, r: 'Te dan 45.000 € y una carta de agradecimiento. Con eso se tapa medio boquete.' }
      ] },
    { id: 'netflix', tit: 'Una productora quiere rodar en la plaza', arte: 'prensa', peso: 10, cuando: [4, 15],
      txt: 'Una serie de época busca "un pueblo con encanto y sin turistas". Han preguntado por la plaza, por la muralla y por si hay grúa. Pagan bien y ponen 80 figurantes del pueblo.',
      ops: [
        { t: 'Adelante: 80.000 € y el pueblo en la tele', efe: { caja: 80000, fies: 8, pop: 5 }, flag: 'rodaje', r: 'Tres semanas de camiones, focos y vecinos de figurantes. En el pueblo no se habla de otra cosa.' },
        { t: 'Solo si no cortan la calle', efe: { caja: 40000, pop: 1 }, r: 'Ruedan en el callejón. Sale menos pueblo, pero también menos follón.' },
        { t: 'No: ya tenemos bastante jaleo', efe: { pop: 2 }, r: 'Dices que no. El bar de la plaza no te lo perdona en un mes.' }
      ] },
    { id: 'ave', tit: 'El AVE pasa por delante y no para', arte: 'pueblo', peso: 9,
      txt: 'El tren que va de Madrid a Extremadura cruza el término a 250 por hora y no tiene parada. En Talavera tampoco para el que debería. Alguien ha puesto una pancarta en el paso a nivel.',
      ops: [
        { t: 'Manifestación en el apeadero', efe: { pop: 8, caja: -20000 }, r: 'Cuatrocientos vecinos, dos autobuses y una foto que sale en el periódico. La Junta te apunta en su lista.' },
        { t: 'Carta al ministerio, por registro', efe: { pop: -2 }, r: 'Recibes acuse de recibo. Lo enmarcas, para que se vea que al menos lo intentaste.' },
        { t: 'Poner una parada de autobús a la nada', efe: { caja: -12000, pop: 3 }, r: 'Una marquesina nueva en mitad del campo, con su banco y su papelera. Es absurdo y al pueblo le hace gracia.' }
      ] },
    { id: 'sequia', tit: 'El Tajo baja seco', arte: 'agua', peso: 9, cuando: [2, 15],
      txt: 'La Confederación avisa: restricciones. Las fuentes se apagan y el Alberche va como en agosto, pero estamos en abril. Los regantes de la vega ya han llamado dos veces.',
      ops: [
        { t: 'Restricciones en fuentes y riego', efe: { fies: -8, pop: -3 }, r: 'El pueblo lo entiende, aunque la plaza pierda el ruido del agua.' },
        { t: 'Traer agua en camiones para el ganado', efe: { caja: -35000, serv: 4 }, r: 'Ocho camiones y un recibo que llega en junio. Los ganaderos te dan la mano.' }
      ] },
    { id: 'medico', tit: 'El médico solo viene dos días', arte: 'pueblo', peso: 10, cond: S => S.serv < 60,
      txt: 'La gerencia del área dice que no hay médicos. Pepino tiene consultorio tres días; a partir de septiembre, dos. En Talavera dicen que es "temporal".',
      ops: [
        { t: 'Pagarle las guardias con dinero municipal', efe: { caja: -45000, mant: 4000, serv: 14 }, r: 'El consultorio vuelve a abrir los cinco días. Sale caro y no es competencia tuya, pero la gente respira.' },
        { t: 'Repartir con el consultorio de Talavera', efe: { serv: 6 }, r: 'Un acuerdo raro: dos tardes aquí, dos allí. Funciona a medias.' },
        { t: 'Nada, aguantar', efe: { serv: -8, pop: -5 }, r: 'Aguantas. En septiembre hay cola desde las siete de la mañana.' }
      ] },
    { id: 'ninos', tit: 'El colegio pierde una unidad', arte: 'pueblo', peso: 8, cuando: [3, 15],
      txt: 'Educación ha contado los niños y sale 14 por aula. Con menos de 12, se cierra una línea. Las familias ya están mirando pisos en Talavera.',
      ops: [
        { t: 'Pagar el aula con dinero municipal', efe: { caja: -60000, mant: 8000, serv: 12, pop: 6 }, r: 'La Junta acepta si el ayuntamiento pone la mitad. El colegio sigue con dos líneas.' },
        { t: 'Aceptar y mandar los niños a Talavera', efe: { serv: -10, hab: -25, pop: -6 }, r: 'El autobús sale a las ocho menos cuarto. Tres familias se mudan antes de Navidad.' }
      ] },
    { id: 'pancarta', tit: 'Pancarta en la rotonda', arte: 'pueblo', peso: 8, cond: S => S.pop < 48,
      txt: '"PEPINO NO ES UN APARCAMIENTO", en letras rojas sobre una sábana. La ha puesto la asociación de vecinos. Ya ha salido en el grupo de WhatsApp del pueblo y en el de Talavera.',
      ops: [
        { t: 'Quitarla de noche', efe: { pop: -6 }, r: 'Amanece sin pancarta y con la foto de la grúa municipal corriendo por el pueblo.' },
        { t: 'Reunirte con ellos en el bar', efe: { caja: -10000, pop: 4 }, r: 'Dos horas, cuatro cafés y una lista de siete cosas. Te llevas la lista.' },
        { t: 'Hacer el aparcamiento de verdad', efe: { caja: -50000, pop: 7, serv: 4 }, r: 'Cuarenta plazas donde estaba el descampado. La pancarta desaparece sola.' }
      ] },
    { id: 'socavon-vecino', tit: 'Un vecino se cae en un socavón', arte: 'obra', peso: 14, cond: S => S.soc > 45,
      txt: 'Iba con el carrito de la compra por Pío XII y el suelo se lo ha tragado hasta la rodilla. Lo ha grabado su hija. El vídeo lleva 40.000 visitas y el título es "esto es Pepino".',
      ops: [
        { t: 'Arreglarlo esta semana', efe: { caja: -25000, soc: -8, pop: 3 }, r: 'El agujero está tapado el viernes. El vídeo sigue circulando, pero con final feliz.' },
        { t: 'Culpar al agua de la tubería', efe: { soc: 2, pop: -8 }, r: 'Nadie se lo cree. En el bar ya lo llaman "el alcalde del socavón".' }
      ] },
    { id: 'recibos', tit: 'Llegan los recibos de la basura', arte: 'dinero', peso: 9, cuando: [2, 15],
      txt: 'El recibo ha subido porque el consorcio cobra más. En el pueblo hay 40 vecinos en el bar con el papel en la mano y cara de pocos amigos.',
      ops: [
        { t: 'Explicarlo en un bando', efe: { pop: -3 }, r: 'Un bando de dos folios pegado en la puerta del ayuntamiento. Lo lee el que pasa.' },
        { t: 'Congelar el recibo este año', efe: { caja: -30000, pop: 6 }, r: 'El pueblo aplaude y la diferencia la paga el ayuntamiento. Es una bomba de relojería, pero aplaude.' },
        { t: 'Subirlo y arreglar el camión', efe: { caja: 30000, pop: -7, serv: 6 }, r: 'Camión nuevo, recibo más caro. En enero se acuerdan del recibo, no del camión.' }
      ] },
    { id: 'fibra', tit: 'Una teleco ofrece fibra', arte: 'obra', peso: 7, cuando: [2, 12],
      txt: 'Ponen fibra hasta la plaza si el ayuntamiento abre las zanjas. Son 400 metros y dos meses de acera levantada. En el polígono llevan años con 4 megas.',
      ops: [
        { t: 'Abrir las zanjas', efe: { caja: -40000, serv: 10, pop: 4 }, r: 'En marzo hay fibra. El del taller del polígono te manda una foto de su velocidad.' },
        { t: 'Que lo pague ella', efe: { serv: -2 }, r: 'La teleco dice que lo estudiará. Lleva estudiándolo desde 2021.' }
      ] },
    { id: 'jabali', tit: 'Un jabalí en la plaza', arte: 'bicho', peso: 7,
      txt: 'Ha entrado por el arroyo, ha cruzado el puente y está comiendo geranios delante del ayuntamiento. Hay dieciséis personas grabando y nadie llama a nadie.',
      ops: [
        { t: 'Llamar a Medio Ambiente', efe: { caja: -6000, pop: 2 }, r: 'Viene un técnico con un dardo. El jabalí se va dormido y el pueblo hace chistes una semana.' },
        { t: 'Batida con escopetas', efe: { pop: -5 }, r: 'Se resuelve en una tarde. También se entera la asociación ecologista de Toledo.' },
        { t: 'Hacerle una foto y subirla', efe: { pop: 3 }, r: 'La foto del jabalí con la iglesia al fondo da la vuelta al pueblo y a medio Twitter provincial.' }
      ] },
    { id: 'bar-cierra', tit: 'Cierra el bar de la plaza', arte: 'pueblo', peso: 8,
      txt: 'El dueño se jubila y no hay relevo. Es el único bar con terraza en la plaza. En el cartel de la puerta pone "se traspasa" y debajo, con boli, "razón aquí".',
      ops: [
        { t: 'Alquiler social a quien lo reabra', efe: { caja: -30000, mant: -1500, fies: 8, pop: 6 }, r: 'Una pareja de Talavera lo reabre en abril. Vuelve el ruido de las sillas a las once.' },
        { t: 'Dejarlo', efe: { fies: -8, pop: -5 }, r: 'La plaza se queda sin sombra y sin nadie. Se nota en las fiestas.' }
      ] },
    { id: 'junta-muralla', tit: 'La Junta ofrece dinero para la muralla', arte: 'muralla', peso: 8, cond: S => S.mur < 75,
      txt: 'Hay una convocatoria de patrimonio y el plazo acaba en tres semanas. Ponen 120.000 € si el ayuntamiento pone otros 120.000. El proyecto tiene que estar bien hecho, y eso no se improvisa.',
      ops: [
        { t: 'Aceptar y poner los 120.000', efe: { caja: -120000, mur: 26, pop: 7 }, r: 'Se firma con la Junta en la plaza, con foto y con banda de música. La muralla se ve entera desde la carretera.' },
        { t: 'Aceptar solo la redacción del proyecto', efe: { caja: -20000, mur: 5 }, r: 'Proyecto hecho, obra para más adelante. Al menos queda el papel.' },
        { t: 'Dejar pasar la convocatoria', efe: { pop: -4 }, r: 'La convocatoria se cierra. En el pleno siguiente te lo recuerdan dos veces.' }
      ] },
    { id: 'polideportivo', tit: 'El viento se lleva el tejado del polideportivo', arte: 'obra', peso: 8,
      txt: 'Cuarenta metros de chapa han amanecido en la era del vecino. El pabellón está cerrado y los del fútbol sala entrenan en la calle.',
      ops: [
        { t: 'Arreglarlo entero', efe: { caja: -55000, serv: 10, pop: 5 }, r: 'Tejado nuevo y una cubierta que aguanta el cierzo. El equipo vuelve a entrenar en casa.' },
        { t: 'Cubrir con una lona', efe: { caja: -12000, serv: 2, pop: -2 }, r: 'La lona aguanta dos inviernos. Al tercero vuelve a volar.' },
        { t: 'Cerrarlo hasta que haya dinero', efe: { serv: -8, pop: -6 }, r: 'El pabellón se queda cerrado. Los críos juegan en el aparcamiento del colegio.' }
      ] },
    { id: 'youtuber', tit: '"El pueblo más abandonado de Toledo"', arte: 'prensa', peso: 7,
      txt: 'Un youtuber con 200.000 seguidores ha subido un vídeo de Pepino. Doce minutos de persianas cerradas, el socavón y una señora que dice "aquí no hay futuro". Lleva 90.000 visitas.',
      ops: [
        { t: 'Invitarle a comer y enseñarle el pueblo', efe: { caja: -8000, pop: 6 }, r: 'Viene, come, se queda a dormir y hace un segundo vídeo: "me equivoqué con Pepino".' },
        { t: 'Contestarle en redes', efe: { pop: -7 }, r: 'Le contestas a las once de la noche. El pantallazo sale en el vídeo siguiente.' },
        { t: 'Ignorarlo', efe: { pop: -2 }, r: 'Se olvida en dos semanas. Menos mal.' }
      ] },
    { id: 'camion', tit: 'La Diputación regala un camión', arte: 'dinero', peso: 6,
      txt: 'Es un camión de limpieza del año pasado, con 90.000 kilómetros. La Diputación lo da "en condiciones de uso" y con una foto obligatoria de la entrega.',
      ops: [
        { t: 'Aceptarlo', efe: { caja: 15000, serv: 5, mant: 2000 }, r: 'El camión llega con un lazo. Gasta más de lo que limpia, pero limpia.' },
        { t: 'Rechazarlo, es del año pasado', efe: { pop: 2 }, r: 'Lo rechazas por dignidad. La Diputación se lo da al pueblo de al lado.' }
      ] },
    { id: 'concejal', tit: 'Un concejal dimite por WhatsApp', arte: 'prensa', peso: 7,
      txt: 'El concejal de Obras ha mandado un audio de cuatro minutos al grupo del equipo de gobierno y ha puesto "dimito" en el estado. Nadie sabe muy bien por qué.',
      ops: [
        { t: 'Reorganizar el equipo y seguir', efe: { caja: -10000, pop: 2 }, r: 'Repartes las competencias y aguantas el mes. La oposición pide explicaciones y se queda sin ellas.' },
        { t: 'Dejarlo todo como está', efe: { pop: -5 }, r: 'El área de Obras queda sin nadie al mando tres meses. Se nota en los baches.' }
      ] },
    { id: 'cajero', tit: 'El banco se lleva el cajero', arte: 'pueblo', peso: 7,
      txt: 'Cierra la oficina de la plaza y se lleva el cajero. La sucursal más cercana está en Talavera y solo abre por la mañana.',
      ops: [
        { t: 'Poner un cajero municipal', efe: { caja: -12000, mant: 1500, serv: 6, pop: 4 }, r: 'El cajero es del pueblo, con el escudo. La comisión la paga el ayuntamiento.' },
        { t: 'Enseñar Bizum a todo el que quiera', efe: { serv: -4, pop: -2 }, r: 'Taller en el centro de mayores, dos tardes. Vienen once personas, faltan cuarenta.' }
      ] },
    { id: 'zona-azul', tit: 'Zona azul en el centro', arte: 'pueblo', peso: 6,
      txt: 'El aparcamiento del centro está siempre lleno y hay coches de Talavera todo el día. La empresa propone zona azul: ellos ponen las máquinas y se llevan la mitad.',
      ops: [
        { t: 'Ponerla', efe: { caja: 18000, mant: 3000, pop: -6 }, r: 'Rotación de plazas y un ingreso fijo. Los del pueblo pagan por aparcar en su propia plaza y te lo dicen.' },
        { t: 'No ponerla', efe: { pop: 3 }, r: 'Nada cambia. El pueblo sigue aparcando donde puede y los de Talavera también.' }
      ] },
    { id: 'empresa', tit: 'Una empresa quiere el suelo gratis', arte: 'obra', peso: 8, cuando: [2, 14],
      txt: 'Una empresa de embalajes quiere una parcela en el polígono. Pide el suelo gratis y promete quince empleos. En la lista de la EPA del año pasado había once parados en el pueblo.',
      ops: [
        { t: 'Sí, con los quince empleos por escrito', efe: { caja: -20000, mant: 7000, pop: 5, hab: 15 }, r: 'Firman en marzo. En junio hay trece personas trabajando, once del pueblo.' },
        { t: 'Cobrar el suelo', efe: { caja: 45000, pop: -2 }, r: 'Cobras y la empresa se va al polígono de al lado. El suelo queda libre y el pueblo se entera.' }
      ] },
    { id: 'placas', tit: 'Una empresa de placas quiere el monte', arte: 'agua', peso: 6, cuando: [3, 14],
      txt: 'Ofrecen un alquiler por cuarenta hectáreas de monte bajo. No dan empleo, no molestan y cambian el paisaje para siempre. Los cazadores ya han llamado.',
      ops: [
        { t: 'Alquilar el monte', efe: { caja: 25000, mant: 4000, pop: -5 }, r: 'Las placas se ven desde la carretera. El alquiler entra cada trimestre, puntual.' },
        { t: 'No', efe: { pop: 2 }, r: 'Dices que no. El monte sigue igual y los cazadores te invitan a la montería.' }
      ] },
    { id: 'lluvia', tit: 'Llueve en las fiestas', arte: 'fiesta', peso: 8, cuando: [2, 15],
      txt: 'Tres días de fiesta y una borrasca. La verbena del sábado se ha quedado en cuatro valientes debajo de un paraguas y la charanga ha tocado para nadie.',
      ops: [
        { t: 'Poner una carpa el año que viene', efe: { caja: -18000, fies: 6, pop: 2 }, r: 'La carpa se compra y se guarda. Al año siguiente llueve otra vez y la carpa salva las fiestas.' },
        { t: 'Bailar bajo el agua', efe: { fies: -4, pop: 3 }, r: 'Los que se quedaron dicen que fue la mejor verbena de su vida. Eran once.' }
      ] },
    { id: 'residencia', tit: 'Quieren hacer una residencia de mayores', arte: 'pueblo', peso: 6, cuando: [4, 14],
      txt: 'Una cooperativa busca suelo para treinta plazas. Pepino tiene 340 vecinos por encima de 65 años y la residencia más cercana está en Talavera, con lista de espera.',
      ops: [
        { t: 'Ceder el suelo', efe: { caja: -30000, serv: 10, pop: 5, hab: 10 }, r: 'La residencia abre dos años después. Los abuelos del pueblo dejan de hacer el viaje.' },
        { t: 'Vender el suelo al mejor postor', efe: { caja: 40000, pop: -3 }, r: 'Se vende. La cooperativa se va a otro pueblo y tú tienes el dinero en la caja.' }
      ] },
    { id: 'casa-medico', tit: 'La casa del médico lleva años cerrada', arte: 'pueblo', peso: 5,
      txt: 'Es del ayuntamiento y tiene goteras. Podría ser alquiler para gente joven, o un consultorio nuevo, o seguir siendo un problema con tejado.',
      ops: [
        { t: 'Rehabilitarla para alquiler joven', efe: { caja: -45000, serv: 8, pop: 5, hab: 8 }, r: 'Dos pisos para menores de 35. Se llenan antes de acabar la obra.' },
        { t: 'Venderla', efe: { caja: 50000, pop: -4 }, r: 'Entra dinero y el pueblo pierde una casa. La compra alguien de Madrid para los fines de semana.' }
      ] }
  ];

  /* Frases para el informe final. Se eligen según cómo quede el pueblo. */
  const CIERRES = {
    socavones: {
      mal: 'Los socavones de Pío XII siguen ahí',
      medio: 'Los socavones de Pío XII están tapados, aunque nadie sabe por cuánto tiempo',
      bien: 'Los socavones de Pío XII, por fin, son historia'
    },
    logros: {
      pediatra: 'has traído el pediatra',
      medico: 'el consultorio abre los cinco días',
      bus: 'hay bus a Talavera los sábados',
      guarderia: 'la guardería está llena',
      muralla: 'la muralla aguanta de pie',
      fiestas: 'las fiestas han vuelto a ser las de antes',
      caja: 'dejas la caja en positivo',
      colegio: 'el colegio no ha perdido el aula',
      residencia: 'los abuelos ya no van a Talavera'
    },
    nada: 'y el pueblo sigue esperando'
  };

  return { MODOS, CATS, MEDIDAS, PRIORIDADES, TASAS, SUCESOS, CIERRES };
})();
if (typeof module !== 'undefined') module.exports = Datos;
