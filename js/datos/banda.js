export const RASGOS = {
  pelo: { nombre: 'Pelo', valores: {
    negro: ['Tenía el pelo negro como el carbón.', 'Se peinaba una melena negrísima.'],
    rubio: ['Era una persona rubia.', 'Dejó un pelo rubio en la silla.'],
    pelirrojo: ['Era pelirrojo su pelo, de eso no hay duda.', 'Su cabeza parecía una hoguera de tan pelirroja.'],
    canoso: ['Tenía el pelo lleno de canas.', 'Lucía unas canas muy elegantes.'],
    azul: ['Llevaba el pelo teñido de azul.', 'Dejó el lavabo manchado de tinte azul.'] } },
  aficion: { nombre: 'Afición', valores: {
    ajedrez: ['Movía piezas de ajedrez en un tablero de bolsillo.', 'Me dio jaque mate en seis jugadas.'],
    escalada: ['Llevaba cuerda y magnesio de escalar.', 'Trepó por la fachada en vez de usar la escalera.'],
    opera: ['Tarareaba una ópera entera.', 'Cantó un aria en el ascensor.'],
    papiroflexia: ['Convirtió mi recibo en una grulla de papel.', 'Hacía figuras de papiroflexia sin mirar.'],
    buceo: ['Olía a neopreno y a sal: bucea, seguro.', 'Me preguntó dónde rellenar unas botellas de buceo.'] } },
  antojo: { nombre: 'Antojo', valores: {
    chocolate: ['Tenía los dedos manchados de chocolate.', 'Pidió chocolate caliente tres veces.'],
    picante: ['Echaba guindilla hasta en el café.', 'Se comió el plato más picante sin pestañear.'],
    queso: ['Llevaba un queso entero en la maleta.', 'Preguntó qué queso teníamos antes de decir hola.'],
    helado: ['Se tomó un helado de tres bolas.', 'Dejó un rastro de helado derretido.'],
    aceitunas: ['Dejó un montoncito de huesos de aceituna.', 'Llevaba aceitunas en el bolsillo.'] } },
  sena: { nombre: 'Seña', valores: {
    tatuaje: ['Le vi un tatuaje de un ancla.', 'Se subió la manga y asomó un ancla tatuada.'],
    gafas: ['Llevaba unas gafas redondas.', 'Limpiaba sin parar sus gafas redondas.'],
    cicatriz: ['Tenía una cicatriz en la ceja.', 'Una cicatriz le partía la ceja en dos.'],
    guantes: ['No se quitó los guantes blancos ni para comer.', 'Pasaba el dedo por los muebles con guantes blancos.'],
    lunar: ['Tenía un lunar en la mejilla.', 'Me fijé en el lunar de su mejilla.'] } },
  vehiculo: { nombre: 'Vehículo', valores: {
    moto: ['Se marchó en una moto ruidosísima.', 'Dejó un casco de moto en el mostrador.'],
    globo: ['Aterrizó en un globo, tan tranquilamente.', 'Preguntó dónde se puede aparcar un globo.'],
    velero: ['Llegó en un velero.', 'Pagó el amarre de su velero en efectivo.'],
    descapotable: ['Conducía un descapotable.', 'Se quejó de la lluvia: había dejado abierto el descapotable.'],
    bicicleta: ['Iba en bicicleta a todas partes.', 'Llevaba el pantalón sujeto con pinzas de bicicleta.'] } },
};
const m = (id, nombre, alias, pelo, aficion, antojo, sena, vehiculo, peinado, bio) =>
  ({ id, nombre, alias, rasgos: { pelo, aficion, antojo, sena, vehiculo }, peinado, bio });
// peinado: corto | largo | mono | rizado | cresta | flequillo | calvo-corona
export const BANDA = [
m('vencejo','Bruna Salcedo','la Vencejo','negro','escalada','chocolate','cicatriz','moto','corto','Dicen que no ha pisado el suelo desde 2019.'),
m('buho','Anselmo Tejedor','el Búho','canoso','ajedrez','queso','gafas','bicicleta','calvo-corona','Solo roba de noche. De día da clases de física.'),
m('flamenco','Rosaura Lindes','la Flamenco','pelirrojo','opera','helado','lunar','descapotable','largo','Huye siempre a la pata coja si hay público.'),
m('pinguino','Olaf Brisa','el Pingüino','negro','buceo','helado','guantes','velero','corto','Va de esmoquin hasta a la piscina.'),
m('colibri','Mina Pascal','la Colibrí','azul','papiroflexia','chocolate','lunar','bicicleta','flequillo','Tarda en robar menos que tú en leer esta frase.'),
m('avestruz','Teodoro Llanes','el Avestruz','rubio','escalada','aceitunas','tatuaje','moto','cresta','Cuando lo descubren, cierra los ojos y cree que nadie lo ve.'),
m('garza','Leonor Quiroga','la Garza','canoso','papiroflexia','queso','guantes','globo','mono','Fue bibliotecaria. Sigue pidiendo silencio en los atracos.'),
m('gallo','Fermín Aldaba','el Gallo','pelirrojo','ajedrez','picante','cicatriz','descapotable','cresta','No puede evitar presumir a las seis de la mañana.'),
m('cuco','Darío Montés','el Cuco','rubio','opera','queso','gafas','velero','flequillo','Se cuela en casas ajenas y redecora.'),
m('loro','Paquita Verdemar','la Loro','azul','opera','aceitunas','tatuaje','globo','rizado','Confiesa todos sus delitos, pero nadie le deja terminar.'),
m('pelicano','Gaspar Bocanegra','el Pelícano','canoso','buceo','aceitunas','cicatriz','velero','rizado','Nadie sabe cuánto le cabe en los bolsillos.'),
m('golondrina','Inés Marcial','la Golondrina','negro','ajedrez','picante','lunar','globo','mono','Vuelve cada primavera al lugar del crimen.'),
m('pavo','Casimiro del Real','el Pavo Real','azul','ajedrez','helado','guantes','descapotable','cresta','Manda su foto a la prensa antes de cada golpe.'),
m('carpintero','Tomasa Roble','la Pájaro Carpintero','pelirrojo','escalada','queso','gafas','moto','corto','Entra por la pared. Las puertas le parecen vulgares.'),
m('gaviota','Nico Salitre','el Gaviota','rubio','buceo','picante','lunar','bicicleta','largo','Te quita el bocadillo mientras te pregunta la hora.'),
m('canario','Delfina Trino','la Canario','rubio','opera','chocolate','guantes','bicicleta','rizado','La detuvieron una vez por cantar. Literalmente.'),
m('condor','Ulises Peñalver','el Cóndor','negro','escalada','queso','tatuaje','globo','largo','Mide el tiempo en montañas.'),
m('lechuza','Marcela Umbría','la Lechuza','canoso','papiroflexia','picante','gafas','moto','flequillo','Gira tanto la cabeza que da un poco de miedo.'),
m('petirrojo','Benito Cereceda','el Petirrojo','pelirrojo','papiroflexia','aceitunas','tatuaje','bicicleta','rizado','Deja una nota de disculpa muy bien doblada.'),
m('martinpescador','Coral Ribera','la Martín Pescador','azul','buceo','chocolate','cicatriz','velero','corto','Ha robado tres peceras. Con peces.'),
m('urraca','Ofelia Cuervo','la Urraca','negro','papiroflexia','aceitunas','guantes','descapotable','largo','Jefa de La Bandada. Si brilla, ya es suyo.'),
];
export const LADRON = Object.fromEntries(BANDA.map(x => [x.id, x]));
