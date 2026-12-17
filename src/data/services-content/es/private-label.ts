import type { ServiceContent } from '../types';

const privateLabelEs: ServiceContent = {
  slug: 'private-label',
  meta: {
    title: 'Péptidos de Marca Propia EE. UU. | Compuestos de Investigación de Marca Blanca',
    description: 'Péptidos de investigación de marca propia y marca blanca, fabricados en EE. UU. COA emitido bajo su marca. Mínimo 10 unidades por SKU de marca propia por pedido.',
    keywords: [],
  },
  hero: {
    eyebrow: 'Valor de Marca',
    h1: 'Péptidos de Investigación de Marca Propia y Marca Blanca',
    subtitle: 'Sus clientes recuerdan el nombre que aparece en el vial. Si ese nombre es el de otro, cada nuevo pedido les recuerda que podrían comprar directamente. La marca propia cambia quién es dueño de esa relación. Fabricamos compuestos de investigación en los Estados Unidos y los envasamos bajo su marca, y su diseño va en la etiqueta del vial. No necesita ninguna operación de fabricación por su parte. La entrada comienza en 10 unidades por SKU de marca propia por pedido.',
    ctaText: 'Consultar Sobre Marca Propia',
    ctaMsg: 'Hola, me interesan los péptidos de investigación de Marca Propia / Marca Blanca. Mi negocio y volumen objetivo: ',
  },
  intro: {
    heading: 'Lo Que Cambia para Sus Compradores Cuando la Marca Es Suya',
    body: [
      'Los compradores profesionales de este mercado no dan la pureza por sentada. Preguntan quién analizó el lote, qué método se utilizó y si la documentación coincide con el vial que tienen delante. Una marca que responde a esas preguntas con rapidez consigue un segundo pedido.',
      'Construir esa credibilidad solía implicar construir unas instalaciones. Síntesis, relaciones con laboratorios, llenado y acabado, impresión de etiquetas, control documental. Esa es la barrera que elimina este programa, y es la razón por la que un operador pequeño puede ahora poner en el mercado una línea de productos seria.',
      'Lo que obtiene a cambio es más difícil de copiar para un competidor que un precio. Los clientes que compran su marca tienen que evaluar otra distinta para marcharse. Los pedidos recurrentes dejan de ser una negociación desde cero. La línea que construye se vuelve comercialmente distinta de la de cualquier otro operador que venda el mismo compuesto subyacente.',
      'Usted elige los compuestos, la especificación en miligramos y la configuración del kit. El certificado de análisis se emite bajo su línea de productos, y nosotros nos mantenemos fuera de él.',
    ],
  },
  benefits: [
    {
      icon: 'Tag',
      title: 'Identidad de Marca Completa en el Producto',
      description: 'Su nombre, logotipo y diseño se imprimen en la etiqueta del vial, no solo en la caja en que se envía. El cliente que sostiene ese vial ve su marca en el producto.',
    },
    {
      icon: 'ShieldCheck',
      title: 'COA Emitido Bajo el Nombre de Su Marca',
      description: 'Freedom Diagnostic emite un certificado de análisis vinculado al lote que lleva la designación de su línea de productos. No figuramos en los certificados que llegan a sus clientes.',
    },
    {
      icon: 'Award',
      title: 'El Mismo Estándar de Pureza que el Catálogo',
      description: 'Cada lote de marca propia se somete al estándar de pureza ≥99,0%. No existe un estándar aparte para las producciones de marca, y ningún lote se envía sin un resultado conforme.',
    },
    {
      icon: 'Globe',
      title: 'Fabricación Íntegra en Estados Unidos',
      description: 'La síntesis y el envasado se realizan en el país, sin materias primas importadas en la cadena de producción.',
    },
    {
      icon: 'Package',
      title: 'Configuración Flexible de SKU',
      description: 'La selección de compuestos, los miligramos por vial, el tamaño del kit y el diseño son todos configurables. Las líneas con varios SKU son lo normal, no la excepción.',
    },
    {
      icon: 'Handshake',
      title: 'Un Proveedor Que No Entra en Su Mercado',
      description: 'Vendemos únicamente de empresa a empresa. No vendemos a su base de clientes y no aparecemos en sus documentos de cara al cliente. Sus compradores no tienen forma de llegar hasta nosotros rodeándole.',
    },
  ],
  howItWorks: [
    {
      number: '01',
      title: 'Solicitud y Evaluación de Volumen',
      description: 'Empezamos por dónde está realmente su negocio. El volumen de pedidos actual o previsto determina la elegibilidad, y lo revisamos durante la solicitud en lugar de después de que usted se haya comprometido con un diseño.',
    },
    {
      number: '02',
      title: 'Configuración de la Línea de Productos',
      description: 'Usted elige los compuestos, las especificaciones en miligramos y las configuraciones de kit. Nosotros asesoramos sobre lo que encaja en el mercado al que vende. Una línea que luce bien sobre el papel puede seguir siendo inadecuada para sus compradores.',
    },
    {
      number: '03',
      title: 'Diseño de Etiqueta y Documentación',
      // Traducción fiel de la redacción aprobada en inglés. La frase final anterior
      // derivaba el diseño a terceros, lo que contradice /services/label-design.
      description: 'El diseño se elabora conforme a nuestra hoja de especificaciones, que cubre dimensiones, texto de cumplimiento, campos de datos obligatorios y formatos de archivo aceptados. Usted puede aportar el diseño terminado, o podemos diseñarlo nosotros. Cada etiqueta se aprueba antes de que nada entre en producción.',
    },
    {
      number: '04',
      title: 'Producción y Análisis del Lote',
      description: 'Su lote se produce con el mismo estándar que nuestro stock de catálogo. Freedom Diagnostic realiza después la verificación independiente por terceros mediante HPLC para la pureza y espectrometría de masas para la identidad.',
    },
    {
      number: '05',
      title: 'Envasado y Generación del COA',
      description: 'Las unidades verificadas se etiquetan con su diseño y se preparan para el envío. El certificado de análisis se genera con la designación de su línea de productos y viaja con el pedido.',
    },
    {
      number: '06',
      title: 'Pedidos Recurrentes y Escalado',
      description: 'Los pedidos recurrentes siguen un ciclo más corto una vez establecida la cuenta. El coste por unidad baja a medida que su volumen mensual le hace subir de nivel.',
    },
  ],
  comparisonTable: {
    heading: 'Marca Propia y Venta Mayorista Sin Marca Comparadas',
    rows: [
      { businessType: 'Quién es dueño de la relación con el cliente', suitable: true, reason: 'Marca propia: su marca la retiene, y un cliente que quiera marcharse tiene que evaluar antes la marca de otro. Mayorista sin marca: nada la retiene, porque el producto es idéntico allá donde compren.' },
      { businessType: 'Posición de precio', suitable: true, reason: 'Marca propia: compite por su marca y su servicio. Mayorista sin marca: compite por precio, contra todos los que venden el mismo vial.' },
      { businessType: 'Pedido mínimo exigido', suitable: false, reason: 'Marca propia: más alto, porque la configuración y el diseño tienen un coste real. Mayorista sin marca: más bajo, y más adecuado para un operador que todavía está probando la demanda.' },
      { businessType: 'Plazo hasta el primer pedido', suitable: false, reason: 'Marca propia: añada de dos a cuatro semanas para la aprobación del diseño y la producción. Mayorista sin marca: inmediato, porque el stock de catálogo se envía en el ciclo estándar.' },
      { businessType: 'Valor de marca a largo plazo', suitable: true, reason: 'Marca propia: crece con cada pedido recurrente y se queda con usted. Mayorista sin marca: no se acumula ninguno.' },
      { businessType: 'Diferenciación de la línea de productos', suitable: true, reason: 'Marca propia: su línea es comercialmente distinta de la de competidores que venden el mismo compuesto. Mayorista sin marca: no es posible ninguna diferenciación.' },
    ],
  },
  pricingSection: {
    heading: 'Requisitos de Volumen para Marca Propia',
    subheading: 'Los umbrales existen para que las cuentas salgan por ambas partes. La configuración del diseño, la plantilla del COA y una producción dedicada cuestan dinero antes de que se envíe una sola unidad. Por debajo de cierto volumen, ninguna de las dos partes recupera esa inversión.',
    tiers: [
      { name: 'Marca Propia Estándar', volume: '20–39 kits/mes', description: 'Elegibilidad de nivel de entrada. Configuración del diseño de etiqueta y de la plantilla del COA. Cola de procesamiento estándar.', highlight: false },
      { name: 'Marca Propia Volumen', volume: '40–99 kits/mes', description: 'Procesamiento prioritario, opciones ampliadas de configuración de SKU y opciones mejoradas de documentación COA.', highlight: true },
      { name: 'Marca Propia Enterprise', volume: 'Más de 100 kits/mes', description: 'Infraestructura completa de marca propia, consultoría de diseño de envasado personalizado, gestión de cuenta dedicada y acceso prioritario a nuevos compuestos.', highlight: false },
    ],
    footer: 'El pedido mínimo por SKU de marca propia por pedido es de 10 unidades. Se aplica a cada SKU por separado, de modo que una línea de cuatro SKU implica al menos 10 unidades de cada uno, no 10 unidades repartidas entre los cuatro. La elegibilidad se sitúa habitualmente en 20 kits al mes para el conjunto de su línea de marca propia, y se evalúa durante la solicitud frente al volumen actual o previsto. Los precios de marca propia se facilitan tras la solicitud y la verificación de volumen.',
  },
  technicalDeepDive: {
    heading: 'Los Requisitos Técnicos de los Compuestos de Investigación de Marca Propia',
    subheading: 'Qué hace creíble la documentación de marca propia',
    body: [
      'Una línea de marca propia vale lo que vale la documentación que la respalda. Los compradores empresariales leen los certificados de análisis con atención, y uno débil termina la conversación antes de que se hable de precio.',
      'Cada lote de marca propia de una cuenta cualificada es analizado por Freedom Diagnostic, un laboratorio independiente externo de Estados Unidos. Eso es distinto de un certificado de calidad interno, que un fabricante puede emitir bajo su propia autoridad contenga lo que contenga el lote. La distinción importa a sus compradores, así que debería importarle a usted al elegir proveedor.',
      'Su certificado recoge la confirmación de identidad del compuesto por tiempo de retención HPLC frente a un estándar de referencia, el porcentaje de pureza por el método de porcentaje de área HPLC, la confirmación del peso molecular por espectrometría de masas, el número de lote, la fecha de producción, la fecha de análisis y la identificación del laboratorio analítico. Su designación de marca propia y el nombre de su marca figuran en el documento.',
      'El diseño de la etiqueta sigue una hoja de especificaciones técnicas que se entrega durante la incorporación. Fija el tamaño mínimo de fuente para el nombre y la especificación del compuesto activo. La ubicación del texto de cumplimiento, los campos de datos obligatorios y el campo para el código QR o número de referencia del COA quedan fijados por esa misma hoja. La advertencia de uso exclusivo para investigación dice «For Research Use Only. Not for Human Consumption.» y su ubicación la fija la hoja.',
    ],
    statsTable: [
      { label: 'Metodología de análisis del COA', value: 'HPLC para pureza, espectrometría de masas para confirmación de identidad' },
      { label: 'Laboratorio de análisis', value: 'Freedom Diagnostic, independiente, Estados Unidos' },
      { label: 'Estándar de pureza', value: '≥99,0%, en todos los lotes de marca propia' },
      { label: 'Personalización de etiqueta', value: 'Nombre de marca, logotipo, diseño y texto de cumplimiento completos' },
      { label: 'Referencia de marca en el COA', value: 'La designación de su producto en el documento' },
      { label: 'Tiempo de configuración, primer pedido', value: 'De 2 a 4 semanas, incluida la aprobación del diseño y la producción del lote' },
      { label: 'Plazo de pedidos recurrentes', value: 'De 5 a 10 días hábiles, en cuentas establecidas' },
      { label: 'Compuestos disponibles', value: 'En 8 categorías de investigación' },
    ],
  },
  trustSection: {
    heading: 'Por Qué los Clientes de Marca Propia Eligen a 99 Purity Wholesale',
    points: [
      'Verificación independiente por terceros. Freedom Diagnostic analiza cada lote de marca propia por HPLC y espectrometría de masas, y nombramos el laboratorio en lugar de referirnos vagamente a análisis de terceros.',
      'Fabricación en Estados Unidos. La síntesis y el envasado son nacionales, sin materias primas importadas en la cadena.',
      'Un único estándar de pureza. El requisito de ≥99,0% se aplica a su lote de marca exactamente igual que al stock de catálogo.',
      'Un proveedor que no es su competidor. Únicamente de empresa a empresa. No vendemos a su base de clientes.',
      'Una configuración que encaja en su mercado. Los compuestos, las especificaciones en miligramos, los tamaños de kit y el diseño los fija usted, en varios SKU dentro de una misma cuenta.',
      'Cumplimiento discreto. Somos un socio de producción silencioso. Nuestro nombre no aparece en los documentos que ven sus clientes.',
    ],
  },
  faqs: [
    { q: '¿Qué es la marca propia en el sector de los péptidos de investigación?', a: 'Significa que su marca va en compuestos que fabricamos nosotros. Usted es dueño de la marca y de las relaciones con los clientes. Nosotros nos ocupamos de la síntesis, los análisis y el envasado conforme a la especificación que usted fija. Nada de este acuerdo es visible para sus compradores.' },
    { q: '¿Cuál es la diferencia entre péptidos de marca propia y de marca blanca?', a: 'En este sector ambos términos se usan indistintamente, lo que genera confusión real cuando los compradores comparan proveedores. Lo que de verdad los separa es la configuración. Marca blanca significa un producto genérico al que se aplica su marca. Marca propia significa que el producto en sí se configura según su especificación, incluidos compuestos, especificaciones en miligramos y envasado. Aquí ambos conviven en un único programa con unas mismas condiciones, y las configuraciones personalizadas de marca propia se reservan a cuentas con volumen cualificado. Si un proveedor le ofrece condiciones separadas para marca blanca y marca propia, pregunte cuál está comprando realmente.' },
    { q: '¿Qué volumen mínimo se exige para acceder a la marca propia?', a: 'Habitualmente 20 kits al mes para el conjunto de su línea de marca propia. Lo evaluamos durante la solicitud frente a su volumen de pedidos actual o previsto. Un negocio con previsiones firmes y sin historial de pedidos no queda excluido automáticamente. La regla aparte por pedido es de 10 unidades por SKU de marca propia.' },
    { q: '¿Tengo que diseñar yo mismo las etiquetas?', a: 'Usted o su equipo de diseño crean el diseño. Nosotros facilitamos un documento de especificaciones que cubre dimensiones, texto de cumplimiento, campos obligatorios y formatos de archivo, y aprobamos todo diseño antes de que comience la producción. Si no tiene diseñador interno, podemos remitirle a diseñadores que ya trabajan con nuestra especificación, lo que suele ahorrar un ciclo de revisiones.' },
    { q: '¿Qué texto de cumplimiento es obligatorio en las etiquetas de compuestos de investigación de marca propia?', a: 'Las etiquetas deben llevar el nombre y la especificación del compuesto, la advertencia «For Research Use Only. Not for Human Consumption.», un campo de número de lote e instrucciones de conservación. Puede aplicarse texto adicional según su negocio y los estados en los que distribuya. Los requisitos completos se entregan con su documentación de incorporación. Estos son los requisitos de nuestro programa para las etiquetas que producimos. No son una declaración de lo que la ley exige de usted, y conviene confirmar sus propias obligaciones con su asesor legal.' },
    { q: '¿El COA mostrará el nombre de mi marca o el de 99 Purity Wholesale?', a: 'El de su marca. Freedom Diagnostic emite el certificado mostrando su marca y la designación de su línea de productos. Nuestro nombre no se menciona en los certificados de cara al cliente en cuentas de marca propia. Conviene comprobar esto con atención al comparar proveedores, porque algunos imprimen su propio nombre en el certificado que llega a su cliente. Un certificado que nombra a su fabricante le dice a su comprador exactamente a quién llamar en lugar de a usted.' },
    { q: '¿Qué compuestos están disponibles para marca propia?', a: 'El programa cubre todo el catálogo en ocho categorías de investigación. Entre los compuestos configurados con más frecuencia están semaglutida, tirzepatida, retatrutida, BPC-157, TB-500, ipamorelina, CJC-1295, NAD+, Epitalón y compuestos de aminoácidos. Confirmamos la disponibilidad actual durante la selección de productos, en lugar de prometer un compuesto antes de haberlo verificado.' },
    { q: '¿Puedo poner mi marca en varios compuestos a la vez?', a: 'Sí, y la mayoría de las cuentas lo hacen. Las líneas con varios SKU son lo habitual, y cada SKU aprobado se configura en una misma cuenta. El mínimo de 10 unidades se aplica por SKU y por pedido, así que planifique el pedido en función de cada SKU y no de la línea en su conjunto. Una línea de seis SKU implica al menos 60 unidades por pedido en total.' },
    { q: '¿Cuánto tarda el primer pedido de marca propia?', a: 'De dos a cuatro semanas, habitualmente. Ese plazo cubre la aprobación del diseño, la configuración de la plantilla del COA, la configuración de la cuenta y el ciclo de producción y análisis. Los pedidos recurrentes en cuentas establecidas se resuelven en cinco a diez días hábiles, puesto que el trabajo de configuración ya está hecho.' },
    { q: '¿Puedo usar productos de marca propia en mi operación de dropshipping?', a: 'Sí, en cuentas con volumen cualificado. El producto de marca se envía desde nuestras instalaciones directamente a su cliente, con su etiqueta y su certificado. Los requisitos son los habituales de marca propia más la elegibilidad para una cuenta de dropshipping. Cómo se combinan ambos programas depende de su configuración, así que plantéelo en la primera llamada.' },
    { q: '¿Los productos de marca propia se envían de forma distinta a los productos mayoristas estándar?', a: 'El proceso de envío en sí es el mismo. Lo que cambia es lo que llega: los viales llevan su etiqueta y la documentación lleva la marca de su línea de productos. El embalaje exterior es material de envío nacional estándar.' },
    { q: '¿Qué ocurre si un lote de marca propia no supera el control de calidad?', a: 'Se rechaza y se vuelve a producir. Ninguna unidad de marca propia se envía sin un certificado de análisis conforme de Freedom Diagnostic frente al estándar de ≥99,0%. Es poco frecuente, pero cuando ocurre añade tiempo. Tendrá noticias nuestras de inmediato con un calendario revisado, en lugar de ver cómo una fecha de entrega se desplaza en silencio.' },
    { q: '¿Puedo vender productos de marca propia internacionalmente?', a: 'La fabricación y el cumplimiento son exclusivamente de Estados Unidos, y enviamos a los 50 estados. No damos soporte directo a la distribución internacional, porque la complejidad regulatoria varía demasiado de un mercado a otro como para que la asumamos. Los operadores que venden fuera reciben la mercancía aquí y gestionan ellos mismos el envío posterior, sujeto a las normas de importación y exportación del mercado de destino.' },
    { q: '¿Cómo se estructuran los precios de marca propia?', a: 'El precio refleja cuatro elementos: el coste de fabricación por unidad, el coste del análisis independiente, el coste de aplicación de la etiqueta y una tarifa del programa de marca propia. El coste por unidad queda algo por encima del mayorista sin marca al mismo volumen, y eso es lo que paga la marca. Las cifras se facilitan en la solicitud, una vez verificado el volumen.' },
    { q: '¿Mi relación de marca propia con 99 Purity Wholesale se mantiene confidencial?', a: 'Sí, estrictamente. No mencionamos su marca públicamente ni ante terceros, y no nos identificamos como fabricante en los documentos que ven sus clientes. Considérenos un socio de producción silencioso, que es justamente el sentido de este acuerdo.' },
  ],
  relatedServices: [
    { slug: 'dropshipping', title: 'Programa de Dropshipping de Péptidos', description: 'Combine su línea de marca con el cumplimiento directo a sus clientes, de modo que no mantenga inventario y su marca siga llegando en el vial.' },
    { slug: 'sales-distribution', title: 'Desarrollo de Ventas y Distribución B2B', description: 'Construya la red de distribución que sitúa su línea de marca propia ante más cuentas, con una estructura de territorios y socios diseñada en torno a ella.' },
    { slug: 'fulfillment-consulting', title: 'Consultoría de Cumplimiento', description: '¿Ya envía usted sus propios pedidos? Ajuste la operación para que una línea de marca en crecimiento no desborde el proceso que la sostiene.' },
  ],
};

export default privateLabelEs;
