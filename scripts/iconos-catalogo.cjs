/* ICONOS DEL CATÁLOGO · dibuja el SVG de cada producto de demostración, sin marcas comerciales.
   Lo llama scripts/generar-catalogo-demo.cjs, que escribe los archivos en uploads/fotoproducto.
   Para retocar colores o textos, cambia AJUSTES; los envases están en ENVASES y los dibujos de contenido en icono(). */

// AJUSTES: cambia estos valores antes de modificar las funciones de debajo.
const AJUSTES = {
  giroVariantes: [0, 48, 165, 250], // Giro de tono, en grados, de cada variante respecto al color de su familia: así las cuatro se distinguen en el mapa.
  saturacion: 0.5, // Saturación mínima del color de cada variante: 0–1. Más alto, colores más vivos.
  luminosidad: 0.4, // Luminosidad del color principal: 0–1. Más bajo, más oscuro.
  // Colores fijos para productos que el público asocia a un color. Tienen prioridad sobre el giro.
  coloresFijos: {
    'Leche entera 1 L': '#c0392b', 'Leche semidesnatada 1 L': '#2f74b5', 'Leche desnatada 1 L': '#3f8f5a', 'Leche sin lactosa 1 L': '#7a4fa0',
    'Café molido natural 250 g': '#2f4a3f', 'Café en grano 500 g': '#8a5a35', 'Chocolate negro 85 % 100 g': '#2e1a13',
  },
  // Texto del sello cuando el automático (lo que distingue el nombre de sus hermanos) no queda bien.
  sellos: {
    'Leche semidesnatada 1 L': 'SEMI', 'Chocolate negro 85 % 100 g': '85 %', 'Café molido natural 250 g': 'MOLIDO', 'Café en grano 500 g': 'EN GRANO',
    'Café descafeinado 250 g': 'DESCAFEINADO', 'Café soluble 200 g': 'SOLUBLE', 'Chocolate para repostería 200 g': 'REPOSTERÍA',
    'Mantequilla sin sal 250 g': 'SIN SAL', 'Mantequilla con sal 250 g': 'CON SAL', 'Nata para cocinar 200 ml': 'NATA COCINAR', 'Nata para montar 200 ml': 'NATA MONTAR',
    'Patatas fritas clásicas 150 g': 'CLÁSICAS', 'Patatas con pimentón 150 g': 'PIMENTÓN', 'Chips de verduras 100 g': 'VERDURAS', 'Nachos de maíz 200 g': 'NACHOS',
    'Pan de molde integral 500 g': 'MOLDE INTEGRAL', 'Pan de molde blanco 500 g': 'MOLDE BLANCO', 'Panecillos de trigo 300 g': 'PANECILLOS', 'Pan de centeno 400 g': 'CENTENO',
    'Cacao puro en polvo 250 g': 'CACAO PURO', 'Chocolate a la taza 400 g': 'A LA TAZA', 'Refresco de naranja 1 L': 'NARANJA', 'Té frío de limón 1 L': 'TÉ FRÍO',
  },
  // Título corto de la categoría en el envase, cuando el nombre completo no cabe.
  cabeceras: {
    'Conservas vegetales': 'CONSERVA', 'Conservas de pescado': 'CONSERVA', 'Fruta en conserva': 'EN ALMÍBAR', 'Aceites y vinagres': 'ACEITE Y VINAGRE',
    'Frutos secos': 'FRUTOS SECOS', 'Fruta desecada': 'DESECADOS', 'Aperitivos': 'SNACKS', 'Mermeladas': 'MERMELADA', 'Miel y siropes': 'MIEL Y SIROPE',
    'Bebidas vegetales': 'VEGETAL', 'Refrigerados': 'FRESCOS', 'Caldos y sopas': 'CALDOS', 'Higiene personal': 'HIGIENE', 'Condimentos': 'ESPECIAS',
  },
  gotasLeche: { ENTERA: 3, SEMI: 2, DESNATADA: 1, 'SIN LACTOSA': 2 }, // Gotas llenas de la escala de grasa de cada leche: 0–3.
  letraTitulo: 13, // Tamaño del nombre que va debajo del envase, en píxeles del SVG de 256.
};

// Color base de cada familia, en el orden de los grupos del generador.
const FAMILIAS = ['#a34f42','#ba9e54','#739252','#665b83','#b48351','#9d8b5b','#b88e44','#697d4f','#b2a17b','#bb974d','#72513f','#5b7952','#78929a','#a46c48','#798345','#b45c42','#66838d','#c19756','#9c7951','#8b6a62','#b16c43','#b69a57','#75523f','#a4805a','#a18b60','#b48a52','#a66b68','#b4954b','#826049','#658e9d','#c2924d','#73909b','#859b73','#8d955b','#7a9688','#b8995b','#99a694','#a78860','#ab6d4e','#77916a','#628e82'];

const xml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const sinTamano = nombre => nombre.replace(/\s\d.*$/, '');

function icono(grupo, variante) {
  const brillo='<path d="M94 111q-6 15 1 27" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>';
  const hoja='<path d="M126 91q-3-15 7-24" stroke="#6f5034" stroke-width="4" fill="none"/><path d="M131 76q14-18 29-8-4 17-28 15" fill="#548245"/><path d="M134 79l19-8" stroke="#90a263" stroke-width="1.5"/>';
  const gajos=(cx,cy,r,color)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f2d89b" stroke="${color}" stroke-width="3"/>`+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,b=a+.66;return `<path d="M${cx} ${cy}L${cx+Math.cos(a)*(r-4)} ${cy+Math.sin(a)*(r-4)}A${r-4} ${r-4} 0 0 1 ${cx+Math.cos(b)*(r-4)} ${cy+Math.sin(b)*(r-4)}z" fill="${color}"/>`;}).join('');
  const semilla=(cx,cy,n,color)=>Array.from({length:n},(_,i)=>`<ellipse cx="${cx+Math.cos(i*Math.PI*2/n)*14}" cy="${cy+Math.sin(i*Math.PI*2/n)*12}" rx="1.5" ry="2.6" transform="rotate(${i*360/n} ${cx+Math.cos(i*Math.PI*2/n)*14} ${cy+Math.sin(i*Math.PI*2/n)*12})" fill="${color}"/>`).join('');
  if(grupo<5){
    const frutas=[
      [
        `<path d="M119 96c-21-19-42 2-38 28 5 29 22 47 39 36 17 10 34-8 39-35 5-27-17-48-36-28" fill="#b84b43" stroke="#873f35" stroke-width="1.5"/><path d="M118 103q-7 22-1 48" stroke="#d67551" stroke-width="13" stroke-opacity=".45" fill="none"/>${hoja}${brillo}<path d="M152 117q29 8 23 37-19 20-40 1z" fill="#f2e8c1" stroke="#ad4e3e" stroke-width="4"/><path d="M152 120l3 34" stroke="#d4c197" stroke-width="1.5"/><ellipse cx="152" cy="144" rx="2.5" ry="4" fill="#76513a"/><ellipse cx="159" cy="146" rx="2" ry="3.5" fill="#76513a"/>`,
        `<path d="M121 84q-14 3-14 25-32 19-23 42 13 24 49 16 24-6 23-25-2-19-21-34 0-23-14-24" fill="#a4ad54" stroke="#77853f" stroke-width="1.5"/><path d="M120 87l7-21" stroke="#765337" stroke-width="4"/><path d="M127 75q18-17 30-7-8 14-26 13" fill="#5b8245"/><path d="M104 116q-15 15-10 30" stroke="#d4d68c" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#7f8e46">${[[113,127],[125,143],[139,151],[118,156],[100,143]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1"/>`).join('')}</g>`,
        `<circle cx="119" cy="121" r="39" fill="#da8b31" stroke="#bc7528" stroke-width="1.5"/><path d="M103 91q-13 8-17 25" stroke="#efb754" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M116 85l5-8 6 8-4 6z" fill="#688049"/>${gajos(158,141,25,'#e8a34a')}`,
        `<path d="M86 89q19 64 79 15-5 65-52 57-30-8-27-72" fill="#ddbd4e" stroke="#b59a3d" stroke-width="2"/><path d="M95 104q12 49 58 16" stroke="#f1d66c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M100 78q18 48 69 8-7 58-43 49-28-10-26-57" fill="#e9ca5c" stroke="#b99e42" stroke-width="1.5"/><path d="M85 88l9 8m71 8 5-6m-68-22 8 7m59 3 6-7" stroke="#806137" stroke-width="4" stroke-linecap="round"/>`
      ],
      [
        `<path d="M81 119q5-6 7-14 31-37 65-4 4 9 14 17-8 9-11 19-34 32-68-1-2-10-7-17" fill="#e3c553" stroke="#c2a442" stroke-width="1.5"/><path d="M96 105q15-13 29-13" stroke="#f2dd83" stroke-width="5" fill="none" stroke-linecap="round"/>${gajos(154,145,23,'#e8ce68')}`,
        `<path d="M82 121q-4-31 34-34 41-4 48 28 5 32-36 37-42 6-46-31" fill="#d78430" stroke="#b66d24" stroke-width="1.5"/><path d="M116 87l7-7 8 6-7 7z" fill="#6b8149"/><path d="M118 95q-18 18-12 48m21-49q21 13 15 45" stroke="#e79e43" stroke-width="2.5" fill="none"/>${gajos(154,147,21,'#e79b3f')}`,
        `<circle cx="117" cy="119" r="37" fill="#dbb85d" stroke="#bfa055" stroke-width="1.5"/>${gajos(148,140,31,'#d57f76')}`,
        `<ellipse cx="114" cy="117" rx="31" ry="38" transform="rotate(-20 114 117)" fill="#a27f51" stroke="#795d3e" stroke-width="1.5"/><path d="M96 97l-3 10m8-18-3 9m-4 21-1 10m9-14-1 13" stroke="#bd9b67" stroke-width="2"/><ellipse cx="151" cy="138" rx="28" ry="25" fill="#8fa749" stroke="#8b7047" stroke-width="4"/><ellipse cx="151" cy="138" rx="9" ry="8" fill="#e6dfaa"/>${semilla(151,138,12,'#405239')}`
      ],
      [
        `<path d="M89 111q-6-21 22-22 15-13 30 1 23-4 28 18 18 16 2 37-6 24-39 21-30 4-43-13-19-23 0-42" fill="#d45336" stroke="#ad3f2d" stroke-width="1.5"/><path d="M122 91l-16-16 21 9 8-20 1 21 23-4-17 14 9 17-19-11-18 11 5-17-20-5z" fill="#467344"/><path d="M99 112q-9 10-5 22" stroke="#ed8a60" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="157" cy="146" r="26" fill="#e26c45" stroke="#b74430" stroke-width="3"/><path d="M157 128q-13 4-11 13l11 6 11-7q1-10-11-12m-13 24q-2 12 11 14l3-14zm19-3 1 14q13-8 8-17z" fill="#f2ad69"/><path d="M150 137l2 3m9-5-1 4m-9 16 2 2m12-5-2 2" stroke="#f3d37e" stroke-width="2.5" stroke-linecap="round"/>`,
        `<path d="M128 171q-43-6-42-30-21-14-9-33-4-24 19-25 5-21 28-8 24-15 35 7 26 1 20 24 15 20-8 34 1 25-43 31" fill="#729b56" stroke="#4e7b45" stroke-width="1.5"/><path d="M128 168q-10-61-4-87m2 47-31-30m33 46 31-30m-31 15 19-35m-23 61-28-25" stroke="#b4c981" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M93 89q-13 10-7 21m68-20q15 11 12 23" stroke="#99b86c" stroke-width="7" fill="none"/>`,
        `<path d="M99 99l29 12-36 61z" fill="#d68b37" stroke="#ac6b2b" stroke-width="1.5"/><path d="M127 100l34 4-20 65z" fill="#e89b41" stroke="#ba762f" stroke-width="1.5"/><path d="M111 104l-11-31m13 29 12-34m3 36 17-29m-3 28 19-23" stroke="#57844c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M104 126l8 3m-12 10 7 2m28-21 14 1m-13 17 8 1" stroke="#f1b969" stroke-width="2.5"/>`,
        `<path d="M119 161l3-46h17l4 46-13 8z" fill="#9bb86a" stroke="#6e9350" stroke-width="1.5"/><path d="M130 152l-19-33m19 22 20-22" stroke="#b9cb86" stroke-width="5"/><path d="M93 129q-21-8-10-28-4-22 17-22 12-23 30-10 26-9 35 12 24 0 21 24 7 22-15 26-21 13-38-3-19 14-40 1" fill="#4e804b" stroke="#3b693e" stroke-width="1.5"/>${[[103,91],[126,81],[153,91],[89,111],[119,116],[157,117]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#6a9857"/>`).join('')}`
      ],
      [
        `<path d="M88 144q8-46 59-66 16-6 19 8-6 45-62 70-20 7-16-12" fill="#547b47" stroke="#3e633b" stroke-width="2"/><path d="M98 142q20-35 54-52m-48 59q34-17 52-49" stroke="#8aab60" stroke-width="3" fill="none"/><path d="M149 80l11-8 9 8-7 11" fill="#8ca65b"/>`,
        `<path d="M132 83q-43 13-40 52 5 39 36 30 28-8 31-39 1-30-27-43" fill="#765378" stroke="#543d60" stroke-width="1.8"/><path d="M130 89l-16-1 11-13 9 6 13-8-1 17 11 9-19-2-10 13z" fill="#557a45"/><path d="M108 112q-11 17-7 29" stroke="#a47da0" stroke-width="6" fill="none" stroke-linecap="round"/>`,
        `<path d="M120 95q-22-15-30 7-15 24-2 49 9 21 26 10 18 13 27 0 24 7 29-22 5-31-12-43-17-16-30 1" fill="#bd4739" stroke="#963c32" stroke-width="1.8"/><path d="M124 99q-5-19 13-27" stroke="#567b40" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M110 101q-15 25-3 53m29-53q14 23 5 50" stroke="#d96b4a" stroke-width="5" fill="none"/>`,
        `<ellipse cx="119" cy="120" rx="21" ry="49" transform="rotate(40 119 120)" fill="#477242" stroke="#355c37" stroke-width="1.8"/><path d="M99 142l38-43m-33 48 40-44" stroke="#759a53" stroke-width="3"/><ellipse cx="155" cy="150" rx="25" ry="19" transform="rotate(20 155 150)" fill="#c4d48e" stroke="#477242" stroke-width="4"/>${semilla(155,150,9,'#7f9a58')}`
      ],
      [
        `<path d="M83 135q-10-27 14-39 20-26 44-7 34 1 35 27 11 32-18 42-25 18-47 4-26-1-28-27" fill="#b99766" stroke="#94734f" stroke-width="1.5"/>${[[101,119],[131,103],[153,126],[117,150],[144,147]].map(([x,y])=>`<path d="M${x-2} ${y}l4-2" stroke="#876749" stroke-width="2"/>`).join('')}<path d="M99 104q-13 13-10 26" stroke="#cfb484" stroke-width="5" fill="none" stroke-linecap="round"/>`,
        `<path d="M129 75q-1 21-23 31-32 30-12 52 27 21 58 0 22-24-9-51-17-11-14-32" fill="#c59755" stroke="#977443" stroke-width="1.5"/><path d="M124 83l-5-13m10 11 4-15" stroke="#9b824a" stroke-width="2"/><path d="M126 102q-21 30-9 57m16-57q24 26 10 54m-22-46q-31 19-20 38" stroke="#e0bf7d" stroke-width="3" fill="none"/><path d="M119 166l-8 8m16-7-1 9m7-9 6 7" stroke="#9a7a4b" stroke-width="1.5"/>`,
        `<path d="M127 75q1 23-19 31-30 23-18 45 15 26 44 14 33 8 39-18 4-25-24-43-16-9-14-29" fill="#e1dcc5" stroke="#b1ac96" stroke-width="1.5"/><path d="M127 94v62m-6-52q-19 26-12 48m29-48q19 23 12 47m-40-40q-24 17-13 34" stroke="#bcb79f" stroke-width="2" fill="none"/><path d="M123 76l2-14h8l2 15" fill="#cec8aa"/>`,
        `<path d="M84 143q2-38 48-55 23-12 31 8 6 32-42 61-35 21-37-14" fill="#af7553" stroke="#8c5a43" stroke-width="1.8"/><path d="M98 136l3-7m16-15 6-5m13 18 7-5" stroke="#cf9b6b" stroke-width="2"/><ellipse cx="155" cy="148" rx="26" ry="20" transform="rotate(-20 155 148)" fill="#da9b52" stroke="#a06d4d" stroke-width="4"/>`
      ]
    ];
    return `<g stroke-linecap="round" stroke-linejoin="round">${frutas[grupo][variante]}</g>`;
  }
  if(grupo===20)return `<path d="M101 110q5-19 23-14 19 7 13 25-6 22-24 15-19-7-12-26m25 15q5-18 23-12 16 8 8 25-8 18-24 10-14-7-7-23" fill="#dec283" stroke="#bc9d60" stroke-width="2"/><path d="M108 107l20 12m-21-4 19 11m12-4 13 12m-16-5 13 12" stroke="#efd79d" stroke-width="2"/>`;
  if(grupo===21)return `<rect x="99" y="96" width="37" height="42" rx="5" transform="rotate(-12 118 117)" fill="#dfc793" stroke="#b79b63" stroke-width="2"/><rect x="127" y="114" width="32" height="34" rx="5" transform="rotate(15 143 131)" fill="#d4b77a"/>${[[109,107],[123,105],[111,120],[124,119],[139,128],[148,130]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.5" fill="#a18759"/>`).join('')}`;
  if(grupo===23)return `<circle cx="120" cy="115" r="25" fill="${variante===3?'#886249':'#cfac70'}" stroke="#ac8758" stroke-width="2"/><circle cx="145" cy="134" r="19" fill="#dabc83" stroke="#b39260" stroke-width="2"/>${[[109,108],[124,102],[134,116],[115,128],[141,128],[151,140]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#88634b"/>`).join('')}`;
  if(grupo===24)return `<path d="M95 139v-23q-1-25 36-25 30 2 29 27v21z" fill="#b38751" stroke="#926a43" stroke-width="2"/><path d="M108 101l8 18m10-21 8 19m9-13 6 15" stroke="#ecd2a2" stroke-width="4"/><path d="M112 149v-21q-4-17 20-19 23 1 20 19v21z" fill="#eddbb5" stroke="#a67a48" stroke-width="4"/><circle cx="127" cy="131" r="1.5" fill="#cab283"/><circle cx="139" cy="140" r="2" fill="#cab283"/>`;
  if(grupo===25&&variante===0)return '<path d="M109 145l-7-31h51l-7 31z" fill="#cfb885" stroke="#a78c5d" stroke-width="2"/><path d="M99 116q-6-10 5-17-1-21 23-21 24 0 24 20 14 6 5 18z" fill="#c79659"/><path d="M116 124v17m13-17v17m12-17v17" stroke="#ebd8b0" stroke-width="2"/>';
  if(grupo===25&&variante===1)return '<path d="M92 124q8-36 37-35 32 2 39 35-17-13-25-5-13 15-29 1-9-10-22 4" fill="#d2a15d" stroke="#aa7e48" stroke-width="2"/><path d="M112 94l5 23m12-25 1 29m11-25-4 22" stroke="#edc687" stroke-width="4"/>';
  if(grupo===25&&variante===2)return '<path d="M100 132l23-42 36 37-13 23z" fill="#e7ca8a" stroke="#bb9459" stroke-width="2"/><path d="M100 132l46 18 13-23-38-17z" fill="#bd8d50"/><path d="M110 125l29 10" stroke="#f2dfb6" stroke-width="5"/>';
  if(grupo===25&&variante===3)return '<path d="M127 143q-45-21-28-43 17-17 29 8 13-27 32-10 18 22-33 45" fill="#d9b477" stroke="#af8c57" stroke-width="3"/><path d="M126 133q-29-19-19-26 11-6 19 18m6 8q28-20 19-28-10-6-19 20" fill="none" stroke="#eed5a3" stroke-width="3"/>';
  if(grupo===22)return `<rect x="100" y="88" width="56" height="62" rx="3" fill="${['#594235','#8c624b','#e2d4b0','#72503c'][variante]}" stroke="#856345" stroke-width="2"/><path d="M118 89v60m19-60v60m-36-42h54m-54 21h54" stroke="${variante===2?'#c2af8d':'#b28b6c'}" stroke-width="3"/>`;
  if(grupo===35&&variante===0)return '<path d="M101 111l31-13 26 15-29 17z" fill="#f3ecd9" stroke="#aeb49e" stroke-width="2"/><path d="M101 112v29l28 12v-23m0 23 29-15v-25" fill="#e6e2ce" stroke="#aeb49e" stroke-width="2"/>';
  if(grupo===35&&variante===2)return Array.from({length:8},(_,i)=>`<path d="M${106+i%4*11} ${101+Math.floor(i/4)*24}l${i%2?7:-5} 19" stroke="#d7b967" stroke-width="5" stroke-linecap="round"/>`).join('');
  if(grupo===35&&variante===3)return '<ellipse cx="128" cy="109" rx="29" ry="10" fill="#eee5ca" stroke="#afb39d" stroke-width="2"/><path d="M99 109l7 34h44l7-34" fill="#f7f3e4" stroke="#afb39d" stroke-width="2"/><path d="M112 111q19-15 28 1" stroke="#ded5ba" stroke-width="4" fill="none"/>';
  if(grupo===37&&variante>1)return '<path d="M98 114q6-23 27-16l26 7q16 8 7 26l-18 18q-13 8-27-6l-12-12q-10-6-3-17" fill="#cb9291" stroke="#ac7374" stroke-width="2"/><path d="M106 119q5-16 20-11l21 8q10 5 3 16" stroke="#e7bab0" stroke-width="4" fill="none"/>';
  if ([5,7,8,9].includes(grupo)) return Array.from({length:7},(_,i)=>`<ellipse cx="${109+(i%3)*18}" cy="${96+Math.floor(i/3)*18}" rx="5" ry="11" transform="rotate(${i%2?25:-25} ${109+(i%3)*18} ${96+Math.floor(i/3)*18})" fill="${grupo===7?'#b59a65':'#dcc395'}"/>`).join('');
  if (grupo===6) return Array.from({length:5},(_,i)=>`<path d="M${102+i*11} 94l-5 46" stroke="#d5b675" stroke-width="7"/>`).join('');
  if (grupo===10) return `<ellipse cx="117" cy="113" rx="12" ry="19" transform="rotate(27 117 113)" fill="#725245"/><ellipse cx="140" cy="124" rx="12" ry="19" transform="rotate(-20 140 124)" fill="#87604a"/><path d="M120 97q-12 15-8 31m25-21q10 18 2 32" fill="none" stroke="#dcc6ae" stroke-width="3"/>`;
  if (grupo===11) return `<path d="M105 142q-3-35 42-49-2 42-42 49z" fill="#72906b"/><path d="M107 140l32-36" stroke="#ecedd7" stroke-width="3"/>`;
  if ([15,17,26,38,39].includes(grupo)) return `<circle cx="116" cy="121" r="19" fill="${variante%2?'#dca34e':'#c26758'}"/><circle cx="142" cy="128" r="17" fill="${variante%2?'#94a15b':'#d59450'}"/><path d="M113 100q10-15 22-8" stroke="#60815c" stroke-width="6" fill="none"/>`;
  if (grupo===16) return `<path d="M99 118q27-30 52 0-25 30-52 0l-11 12v-24z" fill="#789798"/><circle cx="141" cy="116" r="3" fill="#214b42"/><path d="M124 99v38" stroke="#fcfbf7" stroke-width="3"/>`;
  if ([18,19].includes(grupo)) return `<ellipse cx="113" cy="109" rx="12" ry="18" fill="#ad8159"/><ellipse cx="140" cy="126" rx="12" ry="18" fill="#ba986e"/><path d="M114 94l-2 29m29-12-2 29" stroke="#7f6048" stroke-width="2"/>`;
  if (grupo===22||grupo===28) return `<rect x="100" y="89" width="56" height="58" rx="3" fill="#795444"/><path d="M119 89v58m18-58v58m-37-39h56m-56 20h56" stroke="#ac8266" stroke-width="3"/>`;
  if (grupo===27) return `<path d="M128 89q-29 36-22 48 17 20 38 0 8-13-16-48" fill="#d7ac51"/><path d="M117 121q-8 12 1 17" stroke="#fff0c1" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (grupo===29) return `<path d="M128 85q-33 42-21 56 21 21 42 0 11-14-21-56" fill="#78a8b8"/><path d="M116 117q-9 15 0 20" stroke="#eef8fa" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (grupo===30||grupo===33) return `<circle cx="128" cy="119" r="29" fill="${variante%2?'#c3ab65':'#d7a054'}"/><circle cx="128" cy="119" r="22" fill="none" stroke="#f2d59b" stroke-width="3"/><path d="M128 97v44m-22-22h44m-38-16 32 32m-32 0 32-32" stroke="#f2d59b" stroke-width="2"/>`;
  if ([31,32,34,36].includes(grupo)) return `<path d="M105 111h42l-4 29h-34z" fill="#fcfbf7" stroke="#a9b5a6" stroke-width="3"/><ellipse cx="126" cy="110" rx="23" ry="8" fill="#f1e7ca"/><path d="M148 116q19 1 10 16l-13 1" stroke="#a9b5a6" stroke-width="3" fill="none"/>`;
  if (grupo===35) return `<path d="M100 140v-38l57 38z" fill="#d4b86a"/><circle cx="116" cy="123" r="4" fill="#b39250"/><circle cx="134" cy="133" r="3" fill="#b39250"/>`;
  if (grupo===37) return `<ellipse cx="113" cy="121" rx="15" ry="21" fill="#f0d7b6"/><ellipse cx="142" cy="126" rx="14" ry="20" fill="#dfc2a0"/>`;
  if (grupo===40) return `<path d="M128 91q-26 34-16 47 17 16 32-1 10-12-16-46" fill="#82a69c"/><path d="M113 150h32" stroke="#a5bdb4" stroke-width="4"/>`;
  return `<path d="M110 100h36v39h-36z" fill="#e4d7b6"/><path d="M116 107h24m-24 10h24m-24 10h18" stroke="#baa578" stroke-width="3"/>`;
}

/* ---------- Color ---------- */
function aHsl(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function aHex(h, s, l) {
  const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [0, 8, 4].map(n => Math.round(f(n) * 255).toString(16).padStart(2, '0')).join('');
}
const tono = (hex, dl) => { const [h, s, l] = aHsl(hex); return aHex(h, s, Math.max(0, Math.min(1, l + dl))); };
function colorVariante(producto, grupo, variante) {
  if (AJUSTES.coloresFijos[producto.nombre]) return AJUSTES.coloresFijos[producto.nombre];
  const [h, s] = aHsl(FAMILIAS[grupo]);
  return aHex((h + AJUSTES.giroVariantes[variante]) % 360, Math.max(s, AJUSTES.saturacion), AJUSTES.luminosidad);
}

/* ---------- Textos ---------- */
// Lo que distingue el nombre de sus tres hermanos: «Arroz integral» frente a «Arroz redondo» da «INTEGRAL».
function sello(producto, hermanos) {
  if (AJUSTES.sellos[producto.nombre]) return AJUSTES.sellos[producto.nombre];
  const palabras = hermanos.map(n => sinTamano(n).split(' '));
  let comun = 0;
  while (palabras.every(p => p[comun] && p[comun].toLowerCase() === palabras[0][comun].toLowerCase())) comun++;
  const resto = n => sinTamano(n).split(' ').slice(comun).join(' ') || sinTamano(n);
  const propio = resto(producto.nombre);
  // Si dos hermanos quedarían con el mismo sello («Agua con gas 1 L» y «500 ml»), se añade el tamaño.
  const repetido = hermanos.filter(n => resto(n).toLowerCase() === propio.toLowerCase()).length > 1;
  return (repetido ? propio + ' ' + producto.nombre.match(/\d.*$/)?.[0] : propio).toUpperCase();
}
function lineasTitulo(nombre) {
  const lineas = [''];
  for (const p of sinTamano(nombre).split(' ')) {
    const u = lineas.length - 1;
    if ((lineas[u] + ' ' + p).trim().length > 19) lineas.push(p); else lineas[u] = (lineas[u] + ' ' + p).trim();
  }
  return lineas.slice(0, 2);
}
// Píldora con el sello, en una o dos líneas y con la letra ajustada al ancho.
function pildora(x, y, ancho, texto, color) {
  const palabras = texto.split(' ');
  let lineas = [texto];
  if (texto.length > 11 && palabras.length > 1) {
    const mitad = Math.ceil(palabras.length / 2);
    lineas = [palabras.slice(0, mitad).join(' '), palabras.slice(mitad).join(' ')];
  }
  const largo = Math.max(...lineas.map(l => l.length));
  const letra = Math.min(15, (ancho - 12) / (largo * 0.66));
  const alto = lineas.length * letra * 1.1 + 10;
  return `<rect x="${x - ancho / 2}" y="${y - alto / 2}" width="${ancho}" height="${alto}" rx="${Math.min(13, alto / 2)}" fill="${color}"/>`
    + lineas.map((l, i) => `<text x="${x}" y="${(y - alto / 2 + 5 + letra * 0.9 + i * letra * 1.1).toFixed(1)}" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="${letra.toFixed(1)}" font-weight="800">${xml(l)}</text>`).join('');
}
// La letra se ajusta para que el texto quepa en el ancho; máximo, el tamaño indicado.
const cabecera = (x, y, ancho, texto, color = '#fff', familia = 'Arial,sans-serif', maximo = 12) => {
  const letra = Math.min(maximo, (ancho - 8) / (texto.length * 0.78));
  return `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-family="${familia}" font-size="${letra.toFixed(1)}" font-weight="700" letter-spacing="1">${xml(texto)}</text>`;
};
// Coloca el dibujo de contenido (pensado alrededor de 128,120) con centro en cx,cy y escala k.
const situar = (dibujo, cx, cy, k) => `<g transform="translate(${(cx - 128 * k).toFixed(1)} ${(cy - 120 * k).toFixed(1)}) scale(${k})">${dibujo}</g>`;

/* ---------- Envases ---------- */
// Cada envase recibe: id (prefijo único de los degradados), c (color), cat (categoría), s (sello), d (dibujo de contenido), grupo, nombre.
const ENVASES = {
  carton({ id, c, cat, s, d, nombre }) {
    const esLeche = cat === 'LECHE';
    const gotas = AJUSTES.gotasLeche[s];
    const contenido = esLeche
      ? `<defs><linearGradient id="${id}-vaso" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9eef0"/></linearGradient></defs>
<path d="M98 98h28l-3 38h-22z" fill="url(#${id}-vaso)" stroke="#aeb8b9" stroke-width="1.5"/><path d="M100 108h24l-2 27h-20z" fill="#fff"/><ellipse cx="112" cy="108" rx="12" ry="2.5" fill="#f4f6f2"/>
<path d="M132 104q12-8 22 2-4 9 4 14-12 6-20-3-9 3-6-13z" fill="#fff" stroke="#d7ddd5" stroke-width="1.2"/>
${gotas === undefined ? '' : Array.from({ length: 3 }, (_, i) => { const x = 104 + i * 16; return `<path d="M${x} 150q-6 9-6 13a6 6 0 0 0 12 0q0-4-6-13z" fill="${i < gotas ? c : 'none'}" stroke="${c}" stroke-width="1.6"/>`; }).join('') + '<text x="152" y="168" fill="#5f6f64" font-family="Arial,sans-serif" font-size="9">grasa</text>'}`
      : `<rect x="92" y="94" width="68" height="70" rx="6" fill="#fff"/>${situar(d, 126, 129, 0.62)}`;
    return `<defs><linearGradient id="${id}-cara" x1="0" x2="1"><stop offset="0" stop-color="#fbfbf7"/><stop offset="1" stop-color="#eceee6"/></linearGradient>
<linearGradient id="${id}-lado" x1="0" x2="1"><stop offset="0" stop-color="#d6dbd0"/><stop offset="1" stop-color="#bfc6b9"/></linearGradient></defs>
<path d="M168 66l20-10v140l-20 10z" fill="url(#${id}-lado)"/>
<path d="M84 66l16-30h52l16 30z" fill="#e4e7de" stroke="#b9c0b2" stroke-width="1.5"/>
<path d="M152 36l20-8 16 28-20 10z" fill="#cdd3c6" stroke="#b9c0b2" stroke-width="1.5"/>
<path d="M100 36h52l20-8H120z" fill="#f2f3ee" stroke="#b9c0b2" stroke-width="1.5"/>
<rect x="128" y="44" width="20" height="12" rx="3" fill="${c}"/><rect x="128" y="44" width="20" height="4" rx="2" fill="#fff" opacity=".35"/>
<rect x="84" y="66" width="84" height="140" fill="url(#${id}-cara)" stroke="#b9c0b2" stroke-width="1.5"/>
<rect x="84" y="66" width="84" height="22" fill="${c}"/><path d="M84 88h84" stroke="${tono(c, -0.12)}" stroke-width="2"/>
${cabecera(126, 82, 80, cat)}${contenido}${pildora(126, 185, 76, s, c)}
<rect x="84" y="66" width="30" height="140" fill="url(#${id}-luz)"/>`;
  },
  bolsa({ id, c, cat, s, d, grupo, nombre }) {
    const cafe = cat === 'CAFÉ';
    let dibujo = situar(d, 128, 160, 0.5);
    if (cafe && /grano/i.test(nombre)) dibujo = Array.from({ length: 7 }, (_, i) => { const x = 98 + (i % 4) * 18 + (i > 3 ? 9 : 0), y = 150 + (i > 3 ? 16 : 0); return `<g transform="rotate(${i * 40} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="8" ry="11" fill="#5b3420"/><path d="M${x} ${y - 10}q-4 10 0 20" stroke="#2c170c" stroke-width="2" fill="none"/><ellipse cx="${x - 3}" cy="${y - 4}" rx="2" ry="4" fill="#8a5a3c" opacity=".6"/></g>`; }).join('');
    else if (cafe) dibujo = `<path d="M92 178q36-44 72 0z" fill="${/descafeinado/i.test(nombre) ? '#6b4a33' : '#4a2a19'}"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${96 + (i * 29) % 66}" cy="${(170 - ((i * 17) % 22) * (1 - Math.abs(((i * 29) % 66) - 33) / 40)).toFixed(1)}" r="${1 + (i % 3) * 0.5}" fill="${i % 2 ? '#6e4128' : '#2e190e'}"/>`).join('')}<path d="M118 150q10-4 20 0" stroke="#7d5035" stroke-width="2" fill="none"/>`;
    return `<defs><linearGradient id="${id}-bolsa" x1="0" x2="1"><stop offset="0" stop-color="${tono(c, -0.06)}"/><stop offset=".55" stop-color="${tono(c, 0.08)}"/><stop offset="1" stop-color="${tono(c, -0.12)}"/></linearGradient></defs>
<path d="M78 50h100l6 16-4 136H76l-4-136z" fill="url(#${id}-bolsa)"/>
<path d="M78 50h100l-4 10H82z" fill="#000" opacity=".2"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${84 + i * 16} 50v8" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`).join('')}
${cafe ? '<circle cx="160" cy="80" r="8" fill="#e9e3d6" stroke="#b9ae97" stroke-width="1.5"/><circle cx="160" cy="80" r="3" fill="#9c907a"/>' : `<path d="M90 64q38 10 76 0" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>`}
<rect x="88" y="94" width="80" height="94" rx="6" fill="#f6efe2"/>
${cabecera(128, 113, 76, cat, tono(c, -0.08), 'Georgia,serif', 18)}
${cafe ? `<text x="128" y="130" text-anchor="middle" fill="#5f6f64" font-family="Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">${xml(s)}</text>` : pildora(128, 130, 72, s, c)}
${dibujo}
<rect x="76" y="50" width="30" height="152" fill="url(#${id}-luz)" opacity=".5"/>`;
  },
  caja({ id, c, cat, s, d }) {
    return `<defs><linearGradient id="${id}-frente" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${tono(c, 0.1)}"/><stop offset="1" stop-color="${tono(c, -0.04)}"/></linearGradient></defs>
<path d="M170 58l16-12v148l-16 12z" fill="${tono(c, -0.16)}"/><path d="M72 58l16-12h98l-16 12z" fill="${tono(c, 0.2)}"/>
<rect x="72" y="58" width="98" height="148" fill="url(#${id}-frente)"/>
${cabecera(121, 76, 90, cat)}
<rect x="80" y="84" width="82" height="76" rx="8" fill="#fbf8f0"/>${situar(d, 121, 122, 0.72)}
${pildora(121, 182, 84, s, tono(c, -0.14))}
<rect x="72" y="58" width="28" height="148" fill="url(#${id}-luz)" opacity=".7"/>`;
  },
  bote({ id, c, cat, s, d }) {
    return `<defs><linearGradient id="${id}-vidrio" x1="0" x2="1"><stop offset="0" stop-color="${tono(c, 0.25)}"/><stop offset=".5" stop-color="${tono(c, 0.08)}"/><stop offset="1" stop-color="${tono(c, -0.08)}"/></linearGradient>
<linearGradient id="${id}-tapa" x1="0" x2="1"><stop offset="0" stop-color="${tono(c, -0.05)}"/><stop offset=".4" stop-color="${tono(c, 0.18)}"/><stop offset="1" stop-color="${tono(c, -0.18)}"/></linearGradient></defs>
<rect x="76" y="70" width="104" height="134" rx="20" fill="url(#${id}-vidrio)" stroke="${tono(c, -0.15)}" stroke-width="1.5"/>
<rect x="80" y="54" width="96" height="22" rx="6" fill="url(#${id}-tapa)"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${86 + i * 8.4} 56v18" stroke="#000" stroke-opacity=".15" stroke-width="1.5"/>`).join('')}
<rect x="80" y="92" width="96" height="88" rx="4" fill="#fffdf6"/><rect x="80" y="92" width="96" height="14" fill="${c}"/>${cabecera(128, 103, 90, cat)}
${situar(d, 128, 133, 0.5)}${pildora(128, 166, 80, s, c)}
<path d="M88 80q-6 50 0 116" stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  },
  botella({ id, c, cat, s, d, grupo }) {
    const agua = cat === 'AGUA', cuerpo = agua ? '#dcebf2' : tono(c, 0.3);
    return `<defs><linearGradient id="${id}-cuerpo" x1="0" x2="1"><stop offset="0" stop-color="${cuerpo}"/><stop offset=".45" stop-color="${tono(cuerpo, 0.08)}"/><stop offset="1" stop-color="${tono(cuerpo, -0.14)}"/></linearGradient></defs>
<rect x="112" y="28" width="32" height="22" rx="4" fill="${c}"/><rect x="112" y="28" width="32" height="6" rx="3" fill="#fff" opacity=".3"/>
<path d="M110 50h36v18q30 10 30 36v96q0 10-10 10H90q-10 0-10-10v-96q0-26 30-36z" fill="url(#${id}-cuerpo)" stroke="${tono(cuerpo, -0.25)}" stroke-width="1.5"/>
<rect x="80" y="100" width="96" height="78" fill="#fffdf6"/><rect x="80" y="100" width="96" height="14" fill="${c}"/>${cabecera(128, 111, 90, cat)}
${situar(d, 128, 136, 0.42)}${pildora(128, 166, 84, s, c)}
<path d="M90 78q-4 50 0 124" stroke="#fff" stroke-opacity=".55" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  },
  higiene(datos) { return ENVASES.botella(datos).replace(/<rect x="112" y="28"[^>]*\/><rect x="112" y="28"[^>]*\/>/, `<path d="M122 50V34h-14v-8h32v8" fill="none" stroke="#c9ccc4" stroke-width="5" stroke-linejoin="round"/><rect x="114" y="38" width="28" height="14" rx="3" fill="${datos.c}"/>`); },
  lata({ id, c, cat, s, d }) {
    return `<defs><linearGradient id="${id}-metal" x1="0" x2="1"><stop offset="0" stop-color="#8d9a94"/><stop offset=".2" stop-color="#e8ede9"/><stop offset=".55" stop-color="#b5c0ba"/><stop offset="1" stop-color="#7d8a84"/></linearGradient>
<linearGradient id="${id}-etiq" x1="0" x2="1"><stop offset="0" stop-color="${tono(c, -0.08)}"/><stop offset=".3" stop-color="${tono(c, 0.1)}"/><stop offset="1" stop-color="${tono(c, -0.16)}"/></linearGradient></defs>
<rect x="78" y="66" width="100" height="130" rx="6" fill="url(#${id}-metal)"/>
<rect x="78" y="84" width="100" height="94" fill="url(#${id}-etiq)"/>
<ellipse cx="128" cy="66" rx="50" ry="11" fill="#dfe5e1" stroke="#8d9a94" stroke-width="1.5"/><ellipse cx="128" cy="66" rx="40" ry="7" fill="none" stroke="#a7b2ac" stroke-width="1.5"/><path d="M138 63q10-2 14 3" stroke="#8d9a94" stroke-width="3" fill="none"/>
${cabecera(128, 98, 92, cat)}<rect x="92" y="104" width="72" height="44" rx="6" fill="#fffdf6"/>${situar(d, 128, 126, 0.42)}
${pildora(128, 163, 84, s, tono(c, -0.2))}
<path d="M84 72v120" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`;
  },
  tarrina({ id, c, cat, s, d }) {
    return `<defs><linearGradient id="${id}-vaso" x1="0" x2="1"><stop offset="0" stop-color="#fbfaf4"/><stop offset=".6" stop-color="#efeee6"/><stop offset="1" stop-color="#d7dacf"/></linearGradient></defs>
<path d="M66 82h124l-15 116q-1 8-9 8H90q-8 0-9-8z" fill="url(#${id}-vaso)" stroke="#b6bdaf" stroke-width="1.5"/>
<ellipse cx="128" cy="82" rx="64" ry="14" fill="${c}"/><ellipse cx="128" cy="78" rx="58" ry="10" fill="${tono(c, 0.12)}"/><path d="M84 76q44-10 88 0" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>
<rect x="80" y="104" width="96" height="16" fill="${c}"/>${cabecera(128, 116, 90, cat)}
${situar(d, 128, 145, 0.42)}${pildora(128, 180, 80, s, c)}
<path d="M78 92l10 102" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>`;
  },
  bandeja({ id, c, cat, s, d }) {
    return `<defs><linearGradient id="${id}-base" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4efe2"/><stop offset="1" stop-color="#d9d2bf"/></linearGradient></defs>
<rect x="60" y="72" width="136" height="128" rx="22" fill="url(#${id}-base)" stroke="#b9b19c" stroke-width="1.5"/>
<rect x="72" y="84" width="112" height="104" rx="14" fill="#fffdf6"/>${situar(d, 128, 128, 0.62)}
<path d="M74 92q40-12 106 0" stroke="#fff" stroke-opacity=".8" stroke-width="5" fill="none"/><rect x="72" y="84" width="112" height="104" rx="14" fill="#cfe3ea" opacity=".18"/>
<rect x="64" y="66" width="70" height="20" rx="4" fill="${c}"/>${cabecera(99, 80, 64, cat)}
${pildora(150, 180, 76, s, c)}`;
  },
  tableta({ id, c, cat, s }) {
    return `<defs><linearGradient id="${id}-papel" x1="0" x2="1"><stop offset="0" stop-color="${tono(c, 0.06)}"/><stop offset="1" stop-color="${tono(c, -0.06)}"/></linearGradient>
<linearGradient id="${id}-oro" x1="0" x2="1"><stop offset="0" stop-color="#e9cf86"/><stop offset=".5" stop-color="#fff4c9"/><stop offset="1" stop-color="#b8923e"/></linearGradient>
<linearGradient id="${id}-cacao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${/BLANCO/.test(s) ? '#f3e7c9' : '#6b3f2a'}"/><stop offset="1" stop-color="${/BLANCO/.test(s) ? '#dcc99c' : '#3b2016'}"/></linearGradient></defs>
<g transform="rotate(-8 128 128)">
<rect x="70" y="46" width="112" height="160" rx="4" fill="url(#${id}-papel)"/>
<path d="M70 46h112v44l-12 6-10-5-12 7-11-6-12 6-11-5-12 6-10-5-12 6z" fill="url(#${id}-oro)"/>
${[0, 1, 2].map(col => [0, 1].map(fila => `<rect x="${78 + col * 33}" y="${52 + fila * 18}" width="29" height="14" rx="2" fill="url(#${id}-cacao)" stroke="#2a150e" stroke-width="1"/>`).join('')).join('')}
<rect x="84" y="112" width="84" height="56" rx="6" fill="none" stroke="#c9a85c" stroke-width="1.5"/>
${s.length <= 5 ? `<text x="126" y="148" text-anchor="middle" fill="#f1dc9c" font-family="Georgia,serif" font-size="30" font-weight="700">${xml(s)}</text><text x="126" y="162" text-anchor="middle" fill="#c9a85c" font-family="Arial,sans-serif" font-size="9" letter-spacing="2">CACAO</text>`
      : cabecera(126, 145, 80, s, '#f1dc9c', 'Georgia,serif', 17)}
<path d="M98 186q10-12 22 0t22 0" stroke="#c9a85c" stroke-width="1.5" fill="none"/>
<rect x="70" y="46" width="26" height="160" fill="url(#${id}-luz)" opacity=".4"/></g>`;
  },
};

// Fruta y verdura: el dibujo a tamaño grande con relieve (luz arriba a la izquierda, sombra abajo a la derecha).
function fresco({ id, d, nombre }) {
  if (nombre === 'Manzana roja 1 kg') return `<defs><radialGradient id="${id}-piel" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#f26b5b"/><stop offset=".55" stop-color="#c62f2a"/><stop offset="1" stop-color="#7d1717"/></radialGradient>
<radialGradient id="${id}-amar" cx=".75" cy=".75" r=".4"><stop offset="0" stop-color="#f2c14e" stop-opacity=".55"/><stop offset="1" stop-color="#f2c14e" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}-hoja" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stop-color="#3f7a34"/><stop offset="1" stop-color="#8cc15a"/></linearGradient></defs>
<path d="M128 74c-14-12-52-14-62 22-9 34 12 84 40 98 10 5 16 2 22-1 6 3 12 6 22 1 28-14 49-64 40-98-10-36-48-34-62-22z" fill="url(#${id}-piel)"/>
<path d="M128 74c-14-12-52-14-62 22-9 34 12 84 40 98 10 5 16 2 22-1 6 3 12 6 22 1 28-14 49-64 40-98-10-36-48-34-62-22z" fill="url(#${id}-amar)"/>
${Array.from({ length: 9 }, (_, i) => `<path d="M${92 + i * 9} ${96 + Math.abs(4 - i) * 4}q${(i - 4) * -3} 40 ${(i - 4) * 2} ${78 - Math.abs(4 - i) * 8}" stroke="#f08a6c" stroke-opacity=".16" stroke-width="3" stroke-linecap="round" fill="none"/>`).join('')}
${Array.from({ length: 22 }, (_, i) => `<circle cx="${80 + (i * 37) % 96}" cy="${98 + (i * 53) % 90}" r="1.2" fill="#f7d38a" opacity=".7"/>`).join('')}
<ellipse cx="96" cy="104" rx="12" ry="20" transform="rotate(-25 96 104)" fill="#fff" opacity=".35"/>
<path d="M120 80q6 4 16 0" stroke="#5e1010" stroke-width="3" fill="none" opacity=".5"/>
<path d="M128 80q-2-22 8-36" stroke="#5b3a22" stroke-width="5" stroke-linecap="round" fill="none"/>
<path d="M136 52q18-22 44-14-10 26-44 14z" fill="url(#${id}-hoja)"/><path d="M138 51q18-8 36-12" stroke="#2f5e27" stroke-width="1.5" fill="none"/>`;
  return `<defs><filter id="${id}-relieve" x="-15%" y="-15%" width="130%" height="130%">
<feGaussianBlur in="SourceAlpha" stdDeviation="6" result="borroso"/>
<feOffset in="borroso" dx="6" dy="8" result="abajo"/><feComposite in="SourceAlpha" in2="abajo" operator="out" result="bordeLuz"/>
<feOffset in="borroso" dx="-6" dy="-8" result="arriba"/><feComposite in="SourceAlpha" in2="arriba" operator="out" result="bordeSombra"/>
<feFlood flood-color="#fff" flood-opacity=".5"/><feComposite in2="bordeLuz" operator="in" result="luz"/>
<feFlood flood-color="#2a1a10" flood-opacity=".3"/><feComposite in2="bordeSombra" operator="in" result="sombra"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sombra"/><feMergeNode in="luz"/></feMerge></filter></defs>
<g filter="url(#${id}-relieve)"><g transform="translate(-77,-74) scale(1.6)">${d}</g></g>`;
}

// SVG completo de un producto. hermanos: los nombres de los cuatro productos de su grupo.
function dibujarProducto(producto, grupo, variante, estilo, categoria, hermanos) {
  const id = 'p' + producto.id;
  const datos = { id, c: colorVariante(producto, grupo, variante), cat: (AJUSTES.cabeceras[categoria] || categoria).toUpperCase(), s: sello(producto, hermanos), d: icono(grupo, variante), grupo, nombre: producto.nombre };
  const cuerpo = estilo === 'fruta' || estilo === 'verdura' ? fresco(datos) : ENVASES[estilo](datos);
  const titulo = lineasTitulo(producto.nombre);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img"><title>${xml(producto.nombre)}</title><desc>Ilustración genérica de demostración, sin marca comercial.</desc>
<defs><radialGradient id="${id}-sombra" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5a6b5f" stop-opacity=".35"/><stop offset="1" stop-color="#5a6b5f" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}-luz" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="256" height="256" fill="#fff"/><ellipse cx="128" cy="207" rx="70" ry="9" fill="url(#${id}-sombra)"/>
${cuerpo}
${titulo.map((l, i) => `<text x="128" y="${(titulo.length > 1 ? 226 : 232) + i * 15}" text-anchor="middle" fill="#214b42" font-family="Arial,sans-serif" font-size="${AJUSTES.letraTitulo}" font-weight="700">${xml(l)}</text>`).join('')}</svg>`;
}

module.exports = { dibujarProducto, AJUSTES };
