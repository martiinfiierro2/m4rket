/* Productos e imágenes de demostración sin marcas comerciales. */
const fs = require('node:fs');
const path = require('node:path');
// Los dibujos de cada producto están en iconos-catalogo.cjs.
const { dibujarProducto } = require('./iconos-catalogo.cjs');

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

function catalogo() {
  return grupos.flatMap(([categoria,estilo,nombres],grupo)=>nombres.split('|').map((nombre,variante)=>{
    const id=1000+grupo*4+variante;
    const base=grupo<5?2.25:[29].includes(grupo)?0.55:grupo===10?3.5:grupo===18?3.2:1.55;
    const nutricion=grupo===40?[null,null,null,null,null,null,null,null]:grupo===29?[0,0,0,0,0,0,0,0]:grupo<5?[48,0.3,0.1,10.5,6.1,2.4,1.2,0.02]:[5,6,7,8,9].includes(grupo)?[350,2.4,0.5,65,2.5,5,11,0.03]:[31,32,34,36].includes(grupo)?[64,3.2,1.8,5,4.5,0,3.6,0.1]:[120,4,0.8,15,4,1.5,5,0.3];
    return {id,nombre,marca:'Sin marca',categoria,stock:30+(grupo*7+variante*11)%90,precio:+(base+variante*0.25).toFixed(2),valor_energetico:nutricion[0],grasas:nutricion[1],grasas_saturadas:nutricion[2],hidratos_carbono:nutricion[3],azucares:nutricion[4],fibra:nutricion[5],proteina:nutricion[6],sal:nutricion[7],precio_kg:null,ingredientes:grupo===40?'Artículo de higiene de demostración.':nombre.replace(/\s\d.*$/,'')+'. Composición y valores ilustrativos de demostración.',foto:'generico-'+id+'.svg',referencia:String.fromCharCode(65+Math.floor(grupo/10)),posicion:grupo%10,grupo,variante,estilo};
  }));
}
const columns=['id','nombre','marca','categoria','stock','valor_energetico','grasas','grasas_saturadas','hidratos_carbono','azucares','fibra','proteina','sal','precio_kg','ingredientes','foto','precio'];
const literal=v=>v===null?'NULL':typeof v==='number'?String(v):"'"+String(v).replace(/'/g,"''")+"'";
const rows=items=>items.map(p=>'('+columns.map(c=>literal(p[c])).join(', ')+')').join(',\n');

function generar(root=path.resolve(__dirname,'..')) {
  const items=catalogo(),folder=path.join(root,'uploads/fotoproducto');fs.mkdirSync(folder,{recursive:true});
  for(const p of items){const hermanos=grupos[p.grupo][2].split('|');fs.writeFileSync(path.join(folder,p.foto),dibujarProducto(p,p.grupo,p.variante,p.estilo,grupos[p.grupo][0],hermanos));}
  // Las listas de ejemplo van aparte: no se cargan en producción.
  const archivos=['catalogo','semilla'].map(n=>path.join(root,'database',n+'.sql'));const sql=archivos.map(f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'));
  const reemplazar=(tabla,body)=>{const re=new RegExp('INSERT INTO '+tabla+'[\\s\\S]*?ON CONFLICT DO NOTHING;');const i=sql.findIndex(s=>re.test(s));if(i<0)throw Error('No existe bloque '+tabla);sql[i]=sql[i].replace(re,()=>body+'\nON CONFLICT DO NOTHING;');};
  reemplazar('productos','INSERT INTO productos ('+columns.join(', ')+') VALUES\n'+rows(items));
  reemplazar('en_ubicacion','INSERT INTO en_ubicacion (id, "idProd", "idUbi", fecha_ini, fecha_fin) VALUES\n'+items.map((p,i)=>`(${i+1}, ${p.id}, ${p.grupo+1}, NULL, NULL)`).join(',\n'));
  const idsPromos=[1020,1024,1080,1088,1124,1136];
  reemplazar('en_promocion','INSERT INTO en_promocion (id, fecha, precio, "idPromo", "idProd") VALUES\n'+idsPromos.map((id,i)=>`(${i+1}, CURRENT_DATE, ${(items.find(p=>p.id===id).precio*.8).toFixed(2)}, ${i<4?1:2}, ${id})`).join(',\n'));
  reemplazar('lista_compra','INSERT INTO lista_compra (id, "idUsu", "idProd", fecha, cantidad, comprado) VALUES\n'+items.map((p,i)=>`(${i+1}, 1, ${p.id}, CURRENT_DATE, 1, FALSE)`).join(',\n'));
  archivos.forEach((f,i)=>fs.writeFileSync(f,sql[i]));
  const manifestPath=path.join(root,'database/demo-manifest.json'),manifest=JSON.parse(fs.readFileSync(manifestPath));Object.assign(manifest,{description:'Catálogo genérico sin marcas: cuatro productos por ubicación. Valores nutricionales, precios e imágenes ilustrativos.',originalProductIds:[],products:164,shoppingItems:164,productLocations:Object.fromEntries(items.map(p=>[p.id,p.grupo])),catalogo:{productsPerLocation:4,brand:'Sin marca',imageFormat:'SVG',generatedBy:'scripts/generar-catalogo-demo.cjs'}});fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
  return {products:items.length,images:items.length,locations:41};
}

if(require.main===module)console.log(JSON.stringify(generar(process.argv[2]||undefined)));
module.exports={catalogo,generar};
