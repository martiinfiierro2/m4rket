/* Relleno visual determinista. No representa stock ni productos del catálogo. */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const root = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..');
const mobile = path.join(root, 'frontend/user-view/VersionMovil');
const ts = require(path.join(mobile, 'node_modules/typescript'));
const OBJ = require(path.join(mobile, 'node_modules/webgl-obj-loader'));
const sourcePath = path.join(mobile, 'src/app/features/supermercado/components/motor/motor.component.ts');
const assetPath = path.join(mobile, 'src/assets/motor');
const source = ts.createSourceFile(sourcePath, fs.readFileSync(sourcePath, 'utf8'), ts.ScriptTarget.Latest, true);
const types = new Set(['estanteria', 'mueblefrutas', 'armario', 'frigo', 'muebledoble']);
const fixtures = [];

function number(node) {
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isParenthesizedExpression(node)) return number(node.expression);
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) return -number(node.operand);
  if (node.getText(source) === 'Math.PI') return Math.PI;
  if (ts.isBinaryExpression(node)) {
    const a = number(node.left), b = number(node.right);
    switch (node.operatorToken.kind) {
      case ts.SyntaxKind.AsteriskToken: return a * b;
      case ts.SyntaxKind.SlashToken: return a / b;
      case ts.SyntaxKind.PlusToken: return a + b;
      case ts.SyntaxKind.MinusToken: return a - b;
    }
  }
  throw new Error('Transformación no admitida: ' + node.getText(source));
}
function visit(node) {
  if (ts.isCallExpression(node) && node.expression.getText(source) === 'contexto.crearModelo') {
    const args = node.arguments;
    const name = args[4] && ts.isStringLiteral(args[4]) ? args[4].text.replace(/\.obj$/, '') : '';
    if (args[0]?.getText(source) === 'this.suelo' && types.has(name)) {
      const vector = index => [...args[index].arguments].map(number);
      const fixture = {name, position: vector(1), rotation: vector(2), scale: vector(3)};
      if (fixture.rotation[0] || fixture.rotation[2]) throw new Error('Actualizar el generador para giros X/Z');
      fixtures.push(fixture);
    }
  }
  ts.forEachChild(node, visit);
}
visit(source);
if (fixtures.length !== 41) throw new Error('La distribución ha cambiado: revisar los ' + fixtures.length + ' muebles');

const vertices = [], normals = [], uvs = [], faces = [];
const vertexMap = new Map(), normalMap = new Map(), uvMap = new Map();
const counts = {};
const ESCALA_ENVASES = 1.08;
const ESCALA_FRUTA = 1.12;
const byFixture = [];
let current;
const rounded = value => String(Math.round(value * 100000) / 100000);
function index(values, target, map) {
  const key = values.map(rounded).join(' ');
  if (!map.has(key)) { target.push(key); map.set(key, target.length); }
  return map.get(key);
}
function transform(p) {
  const [sx,sy,sz] = current.scale, [tx,ty,tz] = current.position;
  const c = Math.cos(current.rotation[1]), s = Math.sin(current.rotation[1]);
  return [tx + p[0]*sx*c + p[2]*sz*s, ty+p[1]*sy, tz-p[0]*sx*s+p[2]*sz*c];
}
function face(points, tile, solid = false) {
  const world = points.map(transform);
  const a=world[0], b=world[1], c=world[2];
  const u=b.map((x,i)=>x-a[i]), v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const length=Math.hypot(...n);
  if (length < 0.0000001) throw new Error('Cara degenerada');
  const ni=index(n.map(x=>x/length),normals,normalMap);
  const left=(tile%4)*0.25, top=Math.floor(tile/4)*0.25;
  const inset=5/512, edge=0.25-inset;
  const local=solid?[[0.12,0.015],[0.12,0.015],[0.12,0.015],[0.12,0.015]]:[[inset,edge],[edge,edge],[edge,inset],[inset,inset]];
  const ids=world.map((p,i)=>index(p,vertices,vertexMap)+'/'+index([left+local[i][0],1-top-local[i][1]],uvs,uvMap)+'/'+ni);
  for(let i=1;i<ids.length-1;i++) faces.push('f '+ids[0]+' '+ids[i]+' '+ids[i+1]);
}
function box(x,y,z,w,h,d,tile) {
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h;
  face([[x0,y,z1],[x1,y,z1],[x1,y1,z1],[x0,y1,z1]],tile);
  face([[x1,y,z0],[x0,y,z0],[x0,y1,z0],[x1,y1,z0]],tile);
  face([[x1,y,z1],[x1,y,z0],[x1,y1,z0],[x1,y1,z1]],tile);
  face([[x0,y,z0],[x0,y,z1],[x0,y1,z1],[x0,y1,z0]],tile);
  face([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],tile,true);
  // La base apoya en la balda: su cara inferior queda omitida.
}
function roundPack(x,y,z,r,h,tile,bottle=false) {
  const count=6;
  const ring=(radius,height)=>Array.from({length:count},(_,i)=>[x+Math.cos(i*Math.PI*2/count)*radius,y+height,z+Math.sin(i*Math.PI*2/count)*radius]);
  const rings=bottle?[ring(r,0),ring(r,h*0.72),ring(r*0.42,h)]:[ring(r,0),ring(r,h)];
  for(let band=0;band<rings.length-1;band++) for(let i=0;i<count;i++) {
    const j=(i+1)%count;
    face([rings[band][j],rings[band][i],rings[band+1][i],rings[band+1][j]],tile);
  }
  const cap=rings[rings.length-1];
  for(let i=1;i<count-1;i++) face([cap[0],cap[i+1],cap[i]],tile,true);
}
function fruit(x,y,z,r,tile,wide=1) {
  r *= ESCALA_FRUTA;
  const t=(1+Math.sqrt(5))/2;
  const unit=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  const points=unit.map(p=>{const scale=r/Math.hypot(...p);return[x+p[0]*scale*wide,y+p[1]*scale*0.85,z+p[2]*scale];});
  const triangles=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(const triangle of triangles)face(triangle.map(i=>points[i]),tile);
}
function pack(x,y,z,w,h,d,tile,kind) {
  w *= ESCALA_ENVASES;
  h *= ESCALA_ENVASES;
  d *= ESCALA_ENVASES;
  counts[kind]=(counts[kind]||0)+1;
  if(kind==='lata'||kind==='botella') roundPack(x,y,z,Math.min(w,d)*0.5,h,tile,kind==='botella');
  else box(x,y,z,w,h,d,tile);
}
for (let fi=0;fi<fixtures.length;fi++) {
  current=fixtures[fi];
  const first=Object.values(counts).reduce((a,b)=>a+b,0);
  if(current.name==='estanteria') {
    const levels=[0.4226,1.1479,1.8731];
    for(let level=0;level<3;level++) for(const side of [-1,1]) for(let item=0;item<9;item++) {
      const tile=(fi*3+level*5+Math.floor(item/3))%13;
      const kind=tile===5||tile===6||tile===7?'lata':tile===8||tile===9?'botella':'caja';
      const height=(level===2?0.27:0.43)*(1-0.09*(item%3));
      pack(side*0.40,levels[level]+0.006,-2.16+item*0.54,0.43,height,0.39,tile,kind);
    }
  } else if(current.name==='armario') {
    for(const level of [0.6902,1.526,2.3619,3.1978]) for(const z of [-0.40,0.46]) for(let item=0;item<7;item++) {
      const tile=(fi+Math.floor(level*3)+Math.floor(item/3))%13;
      pack(-1.20+item*0.40,level+0.006,z,0.33,0.48-(item%2)*0.05,0.38,tile,tile===8||tile===9?'botella':'caja');
    }
  } else if(current.name==='muebledoble') {
    for(const level of [0.3085,0.7755,1.2425]) for(const z of [-0.24,0.40]) for(let item=0;item<5;item++) {
      const tile=(fi+Math.floor(level*5)+Math.floor(item/2))%13;
      pack(-0.74+item*0.37,level+0.004,z,0.30,level>1?0.17:0.31,0.24,tile,'caja');
    }
  } else if(current.name==='frigo') {
    // Relieve fino delante del vidrio opaco existente, sin tocar el mueble.
    for(let level=0;level<4;level++) for(let item=0;item<4;item++) {
      pack(-0.405+item*0.27,0.40+level*0.60,0.554,0.205,0.43,0.042,level%2?12:0,'brick');
    }
  } else if(current.name==='mueblefrutas') {
    for(let row=0;row<5;row++) for(let item=0;item<5;item++) {
      const tile=13+(fi+Math.floor(item/3)+Math.floor(row/3))%3;
      const x=-0.84+item*0.42+(row%2)*0.035,z=-0.84+row*0.42;
      fruit(x,0.81,z,0.175,tile,tile===13?1.08:1);counts.fruta=(counts.fruta||0)+1;
    }
  }
  byFixture.push({...current,products:Object.values(counts).reduce((a,b)=>a+b,0)-first});
}

const obj=['# m4rket: relleno visual agrupado. Generado por scripts/generar-productos-lineales.cjs',
  '# Coordenadas locales de suelo. No seleccionable, sin correspondencia con inventario.',
  'o productos_lineales',...vertices.map(v=>'v '+v),...uvs.map(v=>'vt '+v),...normals.map(v=>'vn '+v),...faces].join('\n')+'\n';
const mesh=new OBJ.Mesh(obj);
if(mesh.vertices.length/3>=65536)throw new Error('Se supera el límite UNSIGNED_SHORT');
if(mesh.indices.length/3>30000)throw new Error('Se supera el presupuesto de 30000 triángulos');
if(mesh.indices.some(i=>i<0||i>=mesh.vertices.length/3))throw new Error('Índice fuera de rango');
const palette=[['#eee9d9','#3a6256','LECHE'],['#e3a04d','#7c492c','ZUMO'],['#e9dfbf','#6f7752','ARROZ'],['#cfb25c','#6a5031','PASTA'],['#d2a872','#70573c','CEREAL'],['#c36d5f','#773d34','TOMATE'],['#8d9f6b','#415e43','GUISANTES'],['#a77969','#664039','LEGUMBRES'],['#9cbcc4','#355d70','AGUA'],['#7c9270','#e8e4ba','ACEITE'],['#c39d78','#624e3b','GALLETAS'],['#796353','#e6d9c0','CAFE'],['#b4c9bf','#355f53','YOGUR'],['#d79948','#a76a31',''],['#bd6651','#963f36',''],['#91a36b','#617a45','']];
const tiles=palette.map(([fill,ink,label],i)=>{const x=(i%4)*128,y=Math.floor(i/4)*128;if(!label)return '<rect x="'+x+'" y="'+y+'" width="128" height="128" fill="'+fill+'"/>';return '<g transform="translate('+x+' '+y+')"><rect width="128" height="128" fill="'+fill+'"/><path d="M0 12H128M0 116H128" stroke="'+ink+'" stroke-width="10"/><rect x="15" y="35" width="98" height="55" rx="4" fill="#faf8ec"/><text x="64" y="52" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="700" fill="'+ink+'">M4RKET</text><text x="64" y="71" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+(label.length>8?10:12)+'" font-weight="700" fill="'+ink+'">'+label+'</text><path d="M42 81H86M26 101H102M35 105H93" stroke="'+ink+'" stroke-width="2" opacity=".55"/></g>';}).join('');
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">'+tiles+'</svg>\n';
fs.writeFileSync(path.join(assetPath,'objetos/productos-lineales.obj'),obj);
fs.writeFileSync(path.join(assetPath,'texturas/productos-atlas.svg'),svg);
console.log(JSON.stringify({scales:{envases:ESCALA_ENVASES,fruta:ESCALA_FRUTA},fixtures:fixtures.length,products:Object.values(counts).reduce((a,b)=>a+b,0),counts,triangles:mesh.indices.length/3,gpuVertices:mesh.vertices.length/3,indices:mesh.indices.length,objBytes:Buffer.byteLength(obj),objGzipBytes:zlib.gzipSync(obj).length,atlasBytes:Buffer.byteLength(svg),gpuBufferBytes:mesh.vertices.length*4+mesh.vertexNormals.length*4+mesh.textures.length*4+mesh.indices.length*2,fixturesDetail:byFixture},null,2));
