export const RANGOS = [
  [0,'Aprendiz de brújula'],[1,'Lector de mapas'],[2,'Sellapasaportes'],[4,'Agente de escala'],[6,'Rastreador'],
  [8,'Agente de largo recorrido'],[10,'Navegante'],[12,'Cartógrafo jefe'],[15,'Meridiano de plata'],[18,'Meridiano de oro'],
].map(([casos, nombre]) => ({ casos, nombre }));

// `huella` describe el lugar sin nombrarlo: sirve para deducir el escondite.
export const LUGARES = {
  hotel:{nombre:'Hotel',icono:'llave',testigos:['Recepcionista','Botones'],huella:'hay llaves numeradas y un ascensor antiguo'},
  mercado:{nombre:'Mercado',icono:'cesta',testigos:['Frutera','Vendedor de especias'],huella:'huele a especias y todo el mundo regatea'},
  museo:{nombre:'Museo',icono:'columna',testigos:['Vigilante','Restauradora'],huella:'no dejan tocar nada y hay marcos dorados'},
  biblioteca:{nombre:'Biblioteca',icono:'libro',testigos:['Bibliotecario','Estudiante'],huella:'huele a papel viejo y alguien pide silencio'},
  aeropuerto:{nombre:'Aeropuerto',icono:'avion',testigos:['Piloto','Azafata de tierra'],huella:'anuncian retrasos por megafonía'},
  estacion:{nombre:'Estación',icono:'tren',testigos:['Revisora','Maquinista'],huella:'suena un silbato y hay un reloj enorme sobre los andenes'},
  cafe:{nombre:'Café',icono:'taza',testigos:['Camarero','Clienta habitual'],huella:'tintinean las cucharillas'},
  banco:{nombre:'Banco',icono:'moneda',testigos:['Cajera','Director de la sucursal'],huella:'hay una puerta redonda de acero'},
  teatro:{nombre:'Teatro',icono:'mascara',testigos:['Apuntador','Taquillera'],huella:'hay telones de terciopelo y una trampilla'},
  jardin:{nombre:'Jardín botánico',icono:'hoja',testigos:['Jardinera','Paseante'],huella:'hace calor bajo un techo de cristal lleno de hojas'},
};

// {P} = pista en infinitivo
export const FRASES_PISTA = ['Me dijo que quería {P}.','Por teléfono contó que pensaba {P}.','Llevaba una guía subrayada y soñaba con {P}.',
  'Tenía mucha prisa por {P}.','Me confesó que su plan era {P}.','Preguntó cuántos días hacen falta para {P}.'];
export const FRASES_MONEDA = ['Quería cambiar dinero a {X}.','Se le cayó la cartera: solo llevaba {X}.'];
export const FRASES_IDIOMA = ['Practicaba frases en {X}.','Llevaba un diccionario de {X}.'];
export const FRASES_BANDERA = ['Su avión llevaba pintada una bandera {X}.','En su maleta había una pegatina con una bandera {X}.'];
export const ENTRADAS = {
  serio:['Tomo nota de todo, agente.','Seré breve.','Lo recuerdo perfectamente.'],
  charlatan:['¡Siéntese, que esto es largo!','No soy de cotillear, pero…','¡Ya era hora de que preguntaran!'],
  despistado:['¿Eso fue hoy? Creo que sí.','Perdone, estaba en las nubes.','A ver si me acuerdo…'],
};
export const NADIE = ['Por aquí no ha pasado nadie sospechoso.','No me suena de nada. ¿Seguro que es esta ciudad?','Lo más raro que he visto hoy es a usted.','Ni una pluma, agente. Se ha equivocado de vuelo.'];
export const CERCA = ['¡Está en la ciudad! Se metió en un sitio donde {H}.','Pasó corriendo. Oí que se escondía donde {H}.','Dejó una pluma en el suelo y fue hacia un lugar donde {H}.'];

export const ESPECIALES = {
  golpe1:{titulo:'El golpe del eclipse',objeto:'la corona del Sol, robada en pleno eclipse',texto:'Durante dos minutos de oscuridad ha desaparecido una corona en exposición. La Bandada empieza a pensar a lo grande.'},
  golpe2:{titulo:'El gran apagón',objeto:'el diamante Faro del Norte',texto:'Una ciudad entera a oscuras y una vitrina vacía. En el suelo, una pluma negra y blanca: la Urraca está cerca.'},
  final:{titulo:'El nido de la Urraca',objeto:'la primera brújula de la Oficina Meridiano',texto:'Ha entrado en nuestra propia sede. Ofelia Cuervo, la Urraca, se ha llevado la brújula que dio nombre a la Oficina. Esta vez es personal.'},
};
export const AVISOS = ['Ha desaparecido {O}. Nadie se lo explica y todos señalan una pluma en el suelo.','Alguien se ha llevado {O} a plena luz del día.','A primera hora faltaba {O}. La Bandada ha vuelto a volar.'];
