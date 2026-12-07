/* Productos e imágenes de demostración sin marcas comerciales. */
const fs = require('node:fs');
const path = require('node:path');

const grupos = [
  ['Fruta','fruta','Manzana roja 1 kg|Pera conferencia 1 kg|Naranja de mesa 1 kg|Plátano 1 kg'],
  ['Fruta','fruta','Limón 1 kg|Mandarina 1 kg|Pomelo rosa 1 kg|Kiwi verde 500 g'],
  ['Verdura','verdura','Tomate de ensalada 1 kg|Lechuga romana|Zanahoria 1 kg|Brócoli 500 g'],
  ['Verdura','verdura','Calabacín 1 kg|Berenjena 1 kg|Pimiento rojo 500 g|Pepino 1 kg'],
  ['Verdura','verdura','Patata 2 kg|Cebolla 1 kg|Ajo 250 g|Boniato 1 kg'],
  ['Arroz','bolsa','Arroz redondo 1 kg|Arroz integral 1 kg|Arroz largo 1 kg|Arroz basmati 1 kg'],
  ['Pasta','caja','Macarrones 500 g|Espaguetis 500 g|Espirales de pasta 500 g|Fideos finos 500 g'],
  ['Legumbres','bolsa','Lentejas pardinas 1 kg|Garbanzos secos 1 kg|Alubias blancas 1 kg|Alubias rojas 1 kg'],
  ['Harinas','bolsa','Harina de trigo 1 kg|Harina integral 1 kg|Harina de maíz 500 g|Harina de arroz 500 g'],
  ['Cereales','caja','Copos de avena 500 g|Copos de maíz 500 g|Muesli con fruta 500 g|Trigo inflado 400 g'],
  ['Café','bolsa','Café molido natural 250 g|Café en grano 500 g|Café descafeinado 250 g|Café soluble 200 g'],
  ['Infusiones','caja','Té verde 20 bolsitas|Té negro 20 bolsitas|Infusión de menta 20 bolsitas|Manzanilla 20 bolsitas'],
  ['Azúcar','bolsa','Azúcar blanco 1 kg|Azúcar moreno 1 kg|Azúcar de caña 500 g|Azúcar glas 250 g'],
  ['Condimentos','bote','Sal fina 1 kg|Sal gruesa 1 kg|Pimienta negra 50 g|Pimentón dulce 75 g'],
  ['Aceites y vinagres','botella','Aceite de oliva 1 L|Aceite de girasol 1 L|Vinagre de manzana 500 ml|Vinagre de vino 500 ml'],
  ['Conservas vegetales','bote','Tomate triturado 400 g|Tomate frito 350 g|Maíz dulce 300 g|Guisantes cocidos 400 g'],
  ['Conservas de pescado','lata','Atún al natural 160 g|Sardinas en aceite 120 g|Caballa en aceite 120 g|Mejillones en escabeche 115 g'],
  ['Fruta en conserva','bote','Melocotón en almíbar 480 g|Piña en su jugo 490 g|Pera en almíbar 480 g|Albaricoque en almíbar 480 g'],
  ['Frutos secos','bolsa','Almendras naturales 200 g|Nueces peladas 200 g|Avellanas tostadas 200 g|Cacahuetes tostados 250 g'],
  ['Fruta desecada','bolsa','Uvas pasas 250 g|Orejones 200 g|Ciruelas pasas 200 g|Dátiles sin hueso 250 g'],
  ['Aperitivos','bolsa','Patatas fritas clásicas 150 g|Patatas con pimentón 150 g|Chips de verduras 100 g|Nachos de maíz 200 g'],
  ['Aperitivos','bolsa','Galletas saladas 200 g|Palitos de pan 150 g|Rosquilletas 200 g|Lazos salados 200 g'],
  ['Chocolate','tableta','Chocolate negro 85 % 100 g|Chocolate con leche 100 g|Chocolate blanco 100 g|Chocolate para repostería 200 g'],
  ['Galletas','caja','Galletas de avena 300 g|Galletas de mantequilla 250 g|Galletas redondas 400 g|Galletas de cacao 250 g'],
  ['Pan','bolsa','Pan de molde integral 500 g|Pan de molde blanco 500 g|Panecillos de trigo 300 g|Pan de centeno 400 g'],
  ['Bollería','caja','Magdalenas 350 g|Croissants 300 g|Bizcocho de limón 400 g|Palmeritas 250 g'],
  ['Mermeladas','bote','Mermelada de fresa 350 g|Mermelada de melocotón 350 g|Mermelada de albaricoque 350 g|Mermelada de ciruela 350 g'],
  ['Miel y siropes','bote','Miel de flores 500 g|Miel de azahar 500 g|Sirope de agave 250 ml|Sirope de arce 250 ml'],
  ['Repostería','bote','Cacao puro en polvo 250 g|Cacao soluble 400 g|Chocolate a la taza 400 g|Canela molida 50 g'],
  ['Agua','botella','Agua mineral 1,5 L|Agua con gas 1 L|Agua mineral 500 ml|Agua con gas 500 ml'],
  ['Zumos','carton','Zumo de naranja 1 L|Zumo de manzana 1 L|Zumo de piña 1 L|Zumo de uva 1 L'],
  ['Leche','carton','Leche entera 1 L|Leche semidesnatada 1 L|Leche desnatada 1 L|Leche sin lactosa 1 L'],
  ['Bebidas vegetales','carton','Bebida de avena 1 L|Bebida de soja 1 L|Bebida de almendra 1 L|Bebida de arroz 1 L'],
  ['Bebidas','botella','Limonada 1 L|Refresco de naranja 1 L|Té frío de limón 1 L|Batido de cacao 1 L'],
  ['Yogures','tarrina','Yogur natural 4 x 125 g|Yogur de fresa 4 x 125 g|Yogur de limón 4 x 125 g|Yogur griego 4 x 125 g'],
  ['Quesos','bandeja','Queso fresco 250 g|Queso semicurado 300 g|Queso rallado 150 g|Queso para untar 200 g'],
  ['Lácteos','tarrina','Mantequilla sin sal 250 g|Mantequilla con sal 250 g|Nata para cocinar 200 ml|Nata para montar 200 ml'],
  ['Refrigerados','bandeja','Huevos medianos 6 unidades|Huevos grandes 12 unidades|Jamón cocido 200 g|Pechuga de pavo 200 g'],
  ['Salsas','bote','Salsa de tomate 350 g|Mostaza suave 200 g|Mayonesa 250 g|Salsa picante 150 ml'],
  ['Caldos y sopas','carton','Caldo de verduras 1 L|Caldo de pollo 1 L|Sopa de verduras 500 ml|Crema de calabaza 500 ml'],
  ['Higiene personal','higiene','Jabón de manos 500 ml|Gel de ducha 750 ml|Champú suave 400 ml|Pasta de dientes 100 ml']
];

const colores = ['#9e4944','#b78939','#5f8266','#53798d'];
const xml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function icono(grupo, variante) {
  if (grupo < 5) {
    const leaf='<path d="M128 95q-5-17 10-23m-6 10q16-10 23 0-13 10-23 0" stroke="#52774a" stroke-width="4" fill="#71925c"/>';
    const dibujos=[
      ['<path d="M128 99q-32-20-35 13-1 35 35 36 36-1 35-36-3-33-35-13" fill="#b94f45"/>'+leaf,'<path d="M128 87q-14 3-14 21-26 20-10 39 24 16 48-1 15-19-11-38 0-18-13-21" fill="#b2b65b"/>'+leaf,'<circle cx="128" cy="120" r="31" fill="#de983c"/>'+leaf,'<path d="M96 98q27 39 64-1-8 59-50 47-19-7-14-46" fill="#dbc257" stroke="#b69b3f" stroke-width="2"/>'],
      ['<path d="M96 120q30-45 64 0-31 45-64 0" fill="#dfc55b"/>'+leaf,'<circle cx="128" cy="120" r="28" fill="#d88e37"/>'+leaf,'<circle cx="128" cy="120" r="31" fill="#e7c582"/><circle cx="128" cy="120" r="24" fill="#d78272"/><path d="M128 97v46m-23-23h46" stroke="#f8e3b1" stroke-width="3"/>','<ellipse cx="128" cy="120" rx="33" ry="25" fill="#9a8052"/><ellipse cx="128" cy="120" rx="26" ry="19" fill="#9dab62"/><ellipse cx="128" cy="120" rx="8" ry="6" fill="#f1e7c0"/>'],
      ['<circle cx="128" cy="122" r="29" fill="#bb574b"/><path d="M107 98l15 5 6-15 5 15 16-6-10 13-25-1z" fill="#668658"/>','<path d="M128 151q-43-9-33-32-14-23 9-27 4-24 25-13 23-10 27 13 23 4 9 28 8 22-37 31" fill="#7a9a61"/><path d="M128 148v-52m0 32-19-17m19 16 18-17" stroke="#b8c68b" stroke-width="3"/>','<path d="M109 99l41 5-30 52z" fill="#d99a45"/><path d="M129 102l-8-24m8 24 10-25m-10 25 21-14" stroke="#6e8f58" stroke-width="5"/>','<path d="M120 144h17l-2-29h-13z" fill="#8ba45e"/><circle cx="112" cy="107" r="19" fill="#68894e"/><circle cx="144" cy="107" r="19" fill="#66854b"/><circle cx="128" cy="94" r="21" fill="#79995a"/>'],
      ['<ellipse cx="128" cy="121" rx="19" ry="38" transform="rotate(28 128 121)" fill="#719052"/>','<path d="M134 86q-42 10-27 49 17 25 40 1 17-28-13-50" fill="#80617c"/>'+leaf,'<path d="M128 99q-30-18-28 15-9 37 28 35 36 1 28-35 2-33-28-15" fill="#bd6352"/>'+leaf,'<ellipse cx="128" cy="121" rx="17" ry="39" transform="rotate(28 128 121)" fill="#668759"/><path d="M115 140l23-37" stroke="#a4b67a" stroke-width="4"/>'],
      ['<ellipse cx="128" cy="120" rx="31" ry="24" fill="#b59b70"/><circle cx="115" cy="116" r="2" fill="#8a7658"/><circle cx="140" cy="129" r="2" fill="#8a7658"/>','<path d="M128 86q-3 15-18 25-28 39 18 42 46-3 18-42-15-10-18-25" fill="#c7a375"/><path d="M128 103q-17 28-4 44m7-44q18 26 5 42" fill="none" stroke="#e1c59b" stroke-width="3"/>','<path d="M128 87q-3 17-21 25-26 37 21 41 47-4 21-41-18-8-21-25" fill="#ded9bf"/><path d="M128 105v43m0-42q-24 19-16 36m16-36q24 19 16 36" fill="none" stroke="#bdb99e" stroke-width="2"/>','<ellipse cx="128" cy="121" rx="18" ry="37" transform="rotate(40 128 121)" fill="#b6805b"/>']
    ];
    return dibujos[grupo][variante];
  }

  if ([5,7,8,9].includes(grupo)) return Array.from({length:7},(_,i)=>`<ellipse cx="${109+(i%3)*18}" cy="${96+Math.floor(i/3)*18}" rx="5" ry="11" transform="rotate(${i%2?25:-25} ${109+(i%3)*18} ${96+Math.floor(i/3)*18})" fill="${grupo===7?'#b59a65':'#dcc395'}"/>`).join('');
  if (grupo===6) return Array.from({length:5},(_,i)=>`<path d="M${102+i*11} 94l-5 46" stroke="#d5b675" stroke-width="7"/>`).join('');
  if (grupo===10) return `<ellipse cx="117" cy="113" rx="12" ry="19" transform="rotate(27 117 113)" fill="#725245"/><ellipse cx="140" cy="124" rx="12" ry="19" transform="rotate(-20 140 124)" fill="#87604a"/><path d="M120 97q-12 15-8 31m25-21q10 18 2 32" fill="none" stroke="#dcc6ae" stroke-width="3"/>`;
  if (grupo===11) return `<path d="M105 142q-3-35 42-49-2 42-42 49z" fill="#72906b"/><path d="M107 140l32-36" stroke="#ecedd7" stroke-width="3"/>`;
  if ([15,17,26,38,39].includes(grupo)) return `<circle cx="116" cy="121" r="19" fill="${variante%2?'#dca34e':'#c26758'}"/><circle cx="142" cy="128" r="17" fill="${variante%2?'#94a15b':'#d59450'}"/><path d="M113 100q10-15 22-8" stroke="#60815c" stroke-width="6" fill="none"/>`;
  if (grupo===16) return `<path d="M99 118q27-30 52 0-25 30-52 0l-11 12v-24z" fill="#789798"/><circle cx="141" cy="116" r="3" fill="#214b42"/><path d="M124 99v38" stroke="#fcfbf7" stroke-width="3"/>`;
  if ([18,19].includes(grupo)) return `<ellipse cx="113" cy="109" rx="12" ry="18" fill="#ad8159"/><ellipse cx="140" cy="126" rx="12" ry="18" fill="#ba986e"/><path d="M114 94l-2 29m29-12-2 29" stroke="#7f6048" stroke-width="2"/>`;
  if ([20,21,23,24,25].includes(grupo)) return `<ellipse cx="128" cy="119" rx="30" ry="22" fill="#d5b57d"/>${[[-12,-5],[9,-8],[0,9]].map(([x,y])=>`<circle cx="${128+x}" cy="${119+y}" r="4" fill="#86634d"/>`).join('')}`;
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
function ilustracion(producto, grupo, variante) {
  const estilo=grupos[grupo][1],color=colores[variante];
  const nombre=producto.nombre.replace(/\s\d.*$/,'');const palabras=nombre.split(' '),lineas=[''];for(const p of palabras){const ultimo=lineas.length-1;if((lineas[ultimo]+' '+p).trim().length>19)lineas.push(p);else lineas[ultimo]=(lineas[ultimo]+' '+p).trim();}
  let envase='';
  if(estilo==='fruta'||estilo==='verdura')envase=`<ellipse cx="128" cy="191" rx="64" ry="8" fill="#e5e9dd"/><g transform="translate(-53,-63) scale(1.42)">${icono(grupo,variante)}</g>`;
  else if(estilo==='botella'||estilo==='higiene')envase=`<rect x="112" y="31" width="32" height="24" rx="5" fill="${color}"/><path d="M110 53h36v17q30 10 30 35v95q0 12-12 12H92q-12 0-12-12v-95q0-25 30-35z" fill="#e8ecdf" stroke="#a0ae99" stroke-width="2"/><rect x="84" y="95" width="88" height="66" rx="5" fill="#fff"/><path d="M84 94h88v14H84z" fill="${color}"/>${icono(grupo,variante)}`;
  else if(estilo==='carton')envase=`<path d="M84 57l25-25h53l13 25v149H84z" fill="#f1ecde" stroke="#aab3a4" stroke-width="2"/><path d="M84 57l25-25v25h66" fill="#d9dfcf"/><rect x="85" y="68" width="89" height="20" fill="${color}"/>${icono(grupo,variante)}`;
  else if(estilo==='bote'||estilo==='lata'||estilo==='tarrina')envase=`<rect x="78" y="66" width="100" height="133" rx="17" fill="#e7e5d4" stroke="#a9b2a1" stroke-width="2"/><rect x="75" y="57" width="106" height="21" rx="8" fill="${color}"/><rect x="80" y="91" width="96" height="77" rx="4" fill="#fff"/>${icono(grupo,variante)}`;
  else if(estilo==='bandeja')envase=`<rect x="65" y="65" width="126" height="132" rx="20" fill="#e8dec2" stroke="#a9b2a1" stroke-width="3"/><rect x="76" y="82" width="104" height="96" rx="10" fill="#fff"/><path d="M76 83h104v14H76z" fill="${color}"/>${icono(grupo,variante)}`;
  else if(estilo==='tableta')envase=`<rect x="78" y="36" width="100" height="175" rx="4" fill="${color}"/><path d="M78 63h100v134H78z" fill="#f7f3e7"/>${icono(grupo,variante)}`;
  else envase=`<path d="M79 37h98l-5 28 12 134q1 12-12 12H84q-13 0-12-12L84 65z" fill="${color}"/><path d="M82 42h92m-98 161h104" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><rect x="81" y="73" width="94" height="99" rx="5" fill="#fcfbf7"/>${icono(grupo,variante)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img"><title>${xml(producto.nombre)}</title><desc>Ilustración genérica de demostración, sin marca comercial.</desc><rect width="256" height="256" fill="#fff"/>${envase}<rect x="44" y="213" width="168" height="40" fill="#fff"/>${lineas.slice(0,2).map((l,i)=>`<text x="128" y="${228+i*15}" text-anchor="middle" fill="#214b42" font-family="Arial,sans-serif" font-size="12" font-weight="600">${xml(l)}</text>`).join('')}</svg>`;
}

function catalogo() {
  return grupos.flatMap(([categoria,estilo,nombres],grupo)=>nombres.split('|').map((nombre,variante)=>{
    const id=1000+grupo*4+variante;
    const base=grupo<5?2.25:[29].includes(grupo)?0.55:grupo===10?3.5:grupo===18?3.2:1.55;
    const nutricion=grupo===40?[null,null,null,null,null,null,null,null]:grupo===29?[0,0,0,0,0,0,0,0]:grupo<5?[48,0.3,0.1,10.5,6.1,2.4,1.2,0.02]:[5,6,7,8,9].includes(grupo)?[350,2.4,0.5,65,2.5,5,11,0.03]:[31,32,34,36].includes(grupo)?[64,3.2,1.8,5,4.5,0,3.6,0.1]:[120,4,0.8,15,4,1.5,5,0.3];
    return {id,nombre,marca:'Sin marca',categoria,stock:30+(grupo*7+variante*11)%90,precio:+(base+variante*0.25).toFixed(2),valor_energetico:nutricion[0],grasas:nutricion[1],grasas_saturadas:nutricion[2],hidratos_carbono:nutricion[3],azucares:nutricion[4],fibra:nutricion[5],proteina:nutricion[6],sal:nutricion[7],precio_kg:null,ingredientes:grupo===40?'Artículo de higiene de demostración.':nombre.replace(/\s\d.*$/,'')+'. Composición y valores ilustrativos de demostración.',foto:'generico-'+id+'.svg',referencia:String.fromCharCode(65+Math.floor(grupo/10)),posicion:grupo%10,grupo,variante,estilo};
  }));
}
const columns=['id','nombre','marca','categoria','stock','valor_energetico','grasas','grasas_saturadas','hidratos_carbono','azucares','fibra','proteina','sal','precio_kg','ingredientes','foto','precio'];
const literal=v=>v===null?'NULL':typeof v==='number'?String(v):"'"+String(v).replace(/\\/g,'\\\\').replace(/'/g,"''")+"'";
const rows=items=>items.map(p=>'('+columns.map(c=>literal(p[c])).join(', ')+')').join(',\n');

function generar(root=path.resolve(__dirname,'..')) {
  const items=catalogo(),folder=path.join(root,'uploads/fotoproducto');fs.mkdirSync(folder,{recursive:true});
  for(const p of items)fs.writeFileSync(path.join(folder,p.foto),ilustracion(p,p.grupo,p.variante));
  const sqlPath=path.join(root,'database/m4rket_local.sql');let sql=fs.readFileSync(sqlPath,'utf8').replace(/\r\n/g,'\n');
  const reemplazar=(tabla,body)=>{const re=new RegExp('INSERT INTO '+tabla+'[\\s\\S]*?ON DUPLICATE KEY UPDATE id=id;');if(!re.test(sql))throw Error('No existe bloque '+tabla);sql=sql.replace(re,()=>body+'\nON DUPLICATE KEY UPDATE id=id;');};
  reemplazar('productos','INSERT INTO productos ('+columns.join(', ')+') VALUES\n'+rows(items));
  reemplazar('en_ubicacion','INSERT INTO en_ubicacion (id, idProd, idUbi, fecha_ini, fecha_fin) VALUES\n'+items.map((p,i)=>`(${i+1}, ${p.id}, ${p.grupo+1}, NULL, NULL)`).join(',\n'));
  const idsPromos=[1020,1024,1080,1088,1124,1136];
  reemplazar('en_promocion','INSERT INTO en_promocion (id, fecha, precio, idPromo, idProd) VALUES\n'+idsPromos.map((id,i)=>`(${i+1}, CURRENT_DATE, ${(items.find(p=>p.id===id).precio*.8).toFixed(2)}, ${i<4?1:2}, ${id})`).join(',\n'));
  reemplazar('lista_compra','INSERT INTO lista_compra (id, idUsu, idProd, fecha, cantidad, comprado) VALUES\n'+items.map((p,i)=>`(${i+1}, 1, ${p.id}, CURRENT_DATE, 1, 0)`).join(',\n'));
  const oldToNew={10:1160,11:1088,12:1080,13:1124,14:1081,15:1100,16:1082,18:1089,60:1000,61:1003,62:1020,63:1024,64:1136,65:1008,66:1096,67:1116};
  sql=sql.replace(/(INSERT INTO datos_contadores[\s\S]*?ON DUPLICATE KEY UPDATE id=id;)/,block=>block.replace(/^(\(\d+,\s*'[^']+',\s*)(\d+)(,.*)$/gm,(_m,a,id,b)=>a+(oldToNew[id]||id)+b));
  sql=sql.replace(/(INSERT INTO datos_tiempo[\s\S]*?ON DUPLICATE KEY UPDATE id=id;)/,block=>block.replace(/,\s*\d+,\s*(\d+)\)(,?\r?)$/gm,', NULL, $1)$2'));
  fs.writeFileSync(sqlPath,sql);
  const migration=`-- Sustituye todo el catálogo y sus asignaciones/listas dependientes. Haz un respaldo antes.\n-- Conserva usuarios, ubicaciones, promociones y el historial de estadísticas.\n-- @usuario_lista permite llenar también la lista del usuario indicado, además de la demo.\nSET NAMES utf8mb4;\nUSE m4rket_local;\nSET @usuario_lista = COALESCE(@usuario_lista, 1);\nSTART TRANSACTION;\nDELETE FROM productos;\nINSERT INTO productos (${columns.join(', ')}) VALUES\n${rows(items)};\nDELETE p FROM productos p WHERE NOT EXISTS (SELECT 1 FROM ubicaciones u WHERE u.referencia=CHAR(65+FLOOR((p.id-1000)/40)) AND u.posicion=FLOOR(MOD(p.id-1000,40)/4));\nINSERT INTO en_ubicacion(idProd,idUbi,fecha_ini,fecha_fin) SELECT p.id,u.id,NULL,NULL FROM productos p JOIN ubicaciones u ON u.referencia=CHAR(65+FLOOR((p.id-1000)/40)) AND u.posicion=FLOOR(MOD(p.id-1000,40)/4) ORDER BY p.id;\nINSERT INTO lista_compra(idUsu,idProd,fecha,cantidad,comprado) SELECT u.id,p.id,CURRENT_DATE,1,0 FROM usuarios u CROSS JOIN productos p WHERE u.email='usuario@m4rket.test' OR u.id=@usuario_lista ORDER BY u.id,p.id;\nCOMMIT;\n`;
  fs.writeFileSync(path.join(root,'database/sustituir-catalogo.sql'),migration);
  const manifestPath=path.join(root,'database/demo-manifest.json'),manifest=JSON.parse(fs.readFileSync(manifestPath));Object.assign(manifest,{description:'Catálogo genérico sin marcas: cuatro productos por ubicación. Valores nutricionales, precios e imágenes ilustrativos.',originalProductIds:[],products:164,shoppingItems:164,productLocations:Object.fromEntries(items.map(p=>[p.id,p.grupo])),catalogo:{productsPerLocation:4,brand:'Sin marca',imageFormat:'SVG',generatedBy:'scripts/generar-catalogo-demo.cjs'}});fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
  return {products:items.length,images:items.length,locations:41};
}

if(require.main===module)console.log(JSON.stringify(generar(process.argv[2]||undefined)));
module.exports={catalogo,ilustracion,generar};
