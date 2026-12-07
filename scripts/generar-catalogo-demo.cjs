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
function ilustracion(producto, grupo, variante) {
  const estilo=grupos[grupo][1],familia=['#a34f42','#ba9e54','#739252','#665b83','#b48351','#9d8b5b','#b88e44','#697d4f','#b2a17b','#bb974d','#72513f','#5b7952','#78929a','#a46c48','#798345','#b45c42','#66838d','#c19756','#9c7951','#8b6a62','#b16c43','#b69a57','#75523f','#a4805a','#a18b60','#b48a52','#a66b68','#b4954b','#826049','#658e9d','#c2924d','#73909b','#859b73','#8d955b','#7a9688','#b8995b','#99a694','#a78860','#ab6d4e','#77916a','#628e82'][grupo];
  const mezclar=(base,tinte)=>'#'+[1,3,5].map(i=>Math.round(parseInt(base.slice(i,i+2),16)*.64+parseInt(tinte.slice(i,i+2),16)*.36).toString(16).padStart(2,'0')).join('');
  const color=variante===0?familia:mezclar(familia,colores[variante]);
  const dibujo=(estilo==='fruta'||estilo==='verdura')?icono(grupo,variante):'<g transform="translate(-19,-18) scale(1.15)">'+icono(grupo,variante)+'</g>';
  const nombre=producto.nombre.replace(/\s\d.*$/,'');const palabras=nombre.split(' '),lineas=[''];for(const p of palabras){const ultimo=lineas.length-1;if((lineas[ultimo]+' '+p).trim().length>19)lineas.push(p);else lineas[ultimo]=(lineas[ultimo]+' '+p).trim();}
  let envase='';
  if(estilo==='fruta'||estilo==='verdura')envase=`<ellipse cx="128" cy="204" rx="66" ry="6" fill="#e5e9dd"/><g transform="translate(-77,-74) scale(1.6)">${dibujo}</g>`;
  else if(estilo==='botella'||estilo==='higiene')envase=`<rect x="112" y="31" width="32" height="24" rx="5" fill="${color}"/><path d="M110 53h36v17q30 10 30 35v95q0 12-12 12H92q-12 0-12-12v-95q0-25 30-35z" fill="#e8ecdf" stroke="#a0ae99" stroke-width="2"/><rect x="84" y="95" width="88" height="66" rx="5" fill="#fff"/><path d="M84 94h88v14H84z" fill="${color}"/>${dibujo}`;
  else if(estilo==='caja')envase=`<path d="M72 39h103l11 12v154H72z" fill="#f1ecde" stroke="#a9b29f" stroke-width="2"/><path d="M175 39l11 12v154l-11-9z" fill="#d5d9c9"/><rect x="73" y="53" width="101" height="25" fill="${color}"/><path d="M73 40h101" stroke="#fff" stroke-width="3"/><rect x="79" y="88" width="88" height="73" rx="5" fill="#fff"/>${dibujo}<path d="M79 187h88m-88 5h60" stroke="${color}" stroke-width="3"/>`;
  else if(estilo==='lata')envase=`<rect x="79" y="63" width="98" height="132" rx="6" fill="#c4cdc5" stroke="#83978c" stroke-width="2"/><ellipse cx="128" cy="64" rx="49" ry="10" fill="#e6e9df" stroke="#8ea197" stroke-width="2"/><ellipse cx="129" cy="65" rx="10" ry="4" fill="none" stroke="#8ea197" stroke-width="2"/><rect x="80" y="86" width="96" height="85" fill="#fbf8eb"/><rect x="80" y="86" width="96" height="13" fill="${color}"/>${dibujo}<path d="M84 190h88" stroke="#e9ece3" stroke-width="3"/>`;
  else if(estilo==='tarrina')envase=`<path d="M66 79h124l-16 115H82z" fill="#f1eee0" stroke="#adb5a2" stroke-width="2"/><path d="M179 83l-11 104" stroke="#d5dacb" stroke-width="7"/><ellipse cx="128" cy="78" rx="64" ry="13" fill="${color}" stroke="#84917c" stroke-width="1.5"/><ellipse cx="128" cy="75" rx="51" ry="6" fill="#f7f5e8"/><rect x="83" y="98" width="88" height="61" rx="7" fill="#fff"/>${dibujo}`;
  else if(estilo==='carton')envase=`<path d="M84 57l25-25h53l13 25v149H84z" fill="#f1ecde" stroke="#aab3a4" stroke-width="2"/><path d="M84 57l25-25v25h66" fill="#d9dfcf"/><rect x="85" y="68" width="89" height="20" fill="${color}"/>${dibujo}`;
  else if(estilo==='bote')envase=`<rect x="78" y="66" width="100" height="133" rx="17" fill="#e7e5d4" stroke="#a9b2a1" stroke-width="2"/><rect x="75" y="57" width="106" height="21" rx="8" fill="${color}"/><rect x="80" y="91" width="96" height="77" rx="4" fill="#fff"/>${dibujo}`;
  else if(estilo==='bandeja')envase=`<rect x="65" y="65" width="126" height="132" rx="20" fill="#e8dec2" stroke="#a9b2a1" stroke-width="3"/><rect x="76" y="82" width="104" height="96" rx="10" fill="#fff"/><path d="M76 83h104v14H76z" fill="${color}"/>${dibujo}`;
  else if(estilo==='tableta')envase=`<rect x="78" y="36" width="100" height="175" rx="4" fill="${color}"/><path d="M78 63h100v134H78z" fill="#f7f3e7"/>${dibujo}`;
  else envase=`<path d="M79 37h98l-5 28 12 134q1 12-12 12H84q-13 0-12-12L84 65z" fill="${color}"/><path d="M82 42h92m-98 161h104" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><rect x="81" y="73" width="94" height="99" rx="5" fill="#fcfbf7"/>${dibujo}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img"><title>${xml(producto.nombre)}</title><desc>Ilustración genérica de demostración, sin marca comercial.</desc><rect width="256" height="256" fill="#fff"/>${envase}<rect x="44" y="213" width="168" height="40" fill="#fff"/>${lineas.slice(0,2).map((l,i)=>`<text x="128" y="${228+i*15}" text-anchor="middle" fill="#214b42" font-family="Arial,sans-serif" font-size="13" font-weight="600">${xml(l)}</text>`).join('')}</svg>`;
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
