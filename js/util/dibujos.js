// Dibujos pixel art de los productos que no tienen foto. Cada uno se hace con formas en una cuadrícula de 16x16.
// [id, palabras que lo llaman (con coma, frases; con ~, solo si no hay otra mejor), pasillo, color que se puede cambiar, formas]

import { h } from './dom.js';

const DIBUJOS = [["manzana", "manzana", "fruta", "86c93c", "E2,4,7,10:$;E7,4,7,10:$;r7,2,2,3:k;E9,1,4,3:g"],
["pera", "pera", "fruta", "c8d84a", "E5,2,6,7:$;E3,6,10,9:$;r7,0,1,3:k;e9,1,3,2:g"],
["naranja", "naranja mandarina clementina pomelo satsuma", "fruta", "f0862b", "E2,3,12,12:$;r7,2,2,2:k;E9,0,5,3:G;D5,9,8,11,10,8,7,6:O"],
["limon", "limon lima", "fruta", "ffdf4a", "E2,4,12,9:$;r13,7,2,3:$;r1,7,1,3:$;D5,7,8,10,10,7:h"],
["granada", "granada", "fruta", "c22f45", "E2,4,12,11:$;P5,5,6,1,8,3,10,1,11,5:$;e6,8,5,4:f;D7,9,9,10:R"],
["platano", "platano banana", "fruta", "", "r3,3,2,4:ffdf4a;r3,7,3,3:ffdf4a;r5,9,4,3:ffdf4a;r8,10,5,3:f0bb2e;r12,9,2,2:f0bb2e;r3,2,2,1:6b4a20;r14,9,1,1:6b4a20;r6,10,3,1:fff3a0"],
["sandia", "sandia", "fruta", "", "P1,5,15,5,13,10,8,14,3,10:g;P2,5,14,5,11,9,8,11,5,9:r;D5,6,8,8,11,6,8,6:x"],
["uva", "uva pasa", "fruta", "8f6bd6", "E2,3,5,5:$;E6,3,5,5:$;E10,3,5,5:$;E4,7,5,5:$;E8,7,5,5:$;E6,11,5,5:$;r8,0,1,3:k;E9,0,5,3:g"],
["fresa", "fresa freson frambuesa", "fruta", "", "P2,5,14,5,12,10,8,15,4,10:r;r4,3,8,2:g;r7,1,2,2:g;D5,7,8,8,11,7,6,10,10,10,8,12:y"],
["arandano", "arandano mora grosella", "fruta", "4a62c4", "E1,7,7,7:$;E8,7,7,7:$;E5,2,7,7:$;D8,4,7,5,9,5,4,9,11,9:V"],
["melon", "melon", "fruta", "d6cf62", "E1,3,14,11:$;L5,4,5,12:q;L8,3,8,13:q;L11,4,11,12:q"],
["cereza", "cereza picota guinda", "fruta", "", "E1,8,7,7:r;E8,9,7,6:r;L5,8,8,2:g;L11,9,8,2:g;E8,0,6,4:G"],
["melocoton", "melocoton nectarina albaricoque paraguayo", "fruta", "ffab6b", "E2,3,12,12:$;L8,4,7,8:o;e4,8,4,4:f;r8,1,1,3:k;E9,0,5,3:g"],
["ciruela", "ciruela higo breva datil", "fruta", "6a3f86", "E3,3,10,12:$;L8,4,7,9:x;r7,1,2,2:k"],
["mango", "mango papaya", "fruta", "f59b3a", "E2,4,12,10:$;e3,5,6,5:y;r11,2,2,3:k;E6,1,6,3:g"],
["pina", "pina", "fruta", "", "E3,6,10,9:h;L4,9,9,14:N;L6,7,11,12:N;L11,8,6,13:N;L9,7,4,12:N;P8,0,12,6,4,6:g;P3,2,7,6,5,6:G;P13,2,9,6,11,6:G"],
["coco", "coco", "fruta", "", "E1,3,14,12:N;e3,5,10,8:w;e5,7,6,4:s"],
["kiwi", "kiwi", "fruta", "", "E1,2,14,13:N;e2,3,12,11:l;e6,7,4,3:e;D5,5,10,5,4,8,11,8,5,11,10,11,7,5,8,11:x"],
["aguacate", "aguacate", "fruta", "", "E4,0,8,9:g;E2,4,12,11:g;e5,2,6,7:A;e3,6,10,8:A;E5,7,6,6:N"],
["tomate", "tomate", "fruta", "e2432f", "E2,4,12,11:$;r7,2,2,3:g;D5,5,6,4,9,4,10,5,7,6,8,6:g"],
["aceituna", "aceituna oliva", "despensa", "9aa838", "E1,6,7,9:$;E8,4,7,9:$;D4,8,11,6:r;L5,5,8,1:k;E8,0,6,3:g"],
["zanahoria", "zanahoria", "fruta", "", "r7,1,1,4:3c9a45;r9,1,1,4:5cc264;r5,3,2,2:5cc264;r5,5,6,3:f0862b;r6,8,5,3:f0862b;r7,11,3,2:f0862b;r8,13,1,2:c9631a;r6,6,2,1:ffb56b;r8,9,2,1:c9631a"],
["remolacha", "remolacha", "fruta", "8e2452", "E3,6,10,9:$;r7,14,2,2:$;L6,6,3,1:g;L8,6,8,0:G;L10,6,13,1:g"],
["patata", "patata papa", "fruta", "cfa162", "E1,4,14,10:$;D5,7,9,10,11,6,6,11:N"],
["boniato", "boniato batata yuca", "fruta", "b85a3c", "P0,10,4,4,12,3,15,6,11,13,4,13:$;L5,8,8,7:a;D10,10:x"],
["cebolla", "cebolla chalota", "fruta", "", "r3,6,10,7:e09a3c;r5,5,6,1:e09a3c;r7,2,2,3:b8702a;r5,7,1,5:f7c67c;r9,6,1,7:b8702a;r5,13,6,1:b8702a"],
["cebolleta", "cebolleta puerro ajete", "fruta", "", "P5,8,10,8,10,15,5,15:w;P5,8,1,1,5,0,8,8:g;P10,8,14,1,10,0,7,8:G;D5,15,7,15,9,15:n"],
["ajo", "ajo", "fruta", "", "E2,5,12,10:w;P5,7,8,0,11,7:w;L5,8,5,13:s;L8,7,8,14:s;L11,8,11,13:s"],
["lechuga", "lechuga romana iceberg endibia canonigo escarola cogollo", "fruta", "", "r3,5,10,8:6cbf3f;r2,7,12,5:6cbf3f;r5,3,6,3:a5e36a;r5,6,2,5:a5e36a;r9,7,2,4:a5e36a;r7,6,2,8:e3f7b8"],
["espinaca", "espinaca acelga berza kale grelo", "fruta", "3c9a45", "E1,1,7,10:$;E8,0,7,11:$;L4,4,8,15:e;L11,4,8,15:e"],
["repollo", "col repollo lombarda", "fruta", "a5dc72", "E1,2,14,13:$;L8,3,8,14:w;L8,9,3,5:w;L8,9,13,5:w"],
["apio", "apio hinojo", "fruta", "", "P3,6,7,6,7,15,5,15:A;P8,6,13,6,11,15,8,15:A;E1,0,7,7:g;E8,0,7,7:G"],
["hierbas", "rucula perejil cilantro albahaca tomillo romero menta eneldo hierbabuena laurel oregano ~hierba brote germinado", "fruta", "5cc264", "L8,15,8,3:g;E2,1,6,5:$;E8,1,6,5:$;E1,6,6,5:$;E9,6,6,5:$;E3,11,5,4:$;E8,11,5,4:$"],
["brocoli", "brocoli coliflor romanesco brecol", "fruta", "3c9a45", "P5,9,11,9,10,15,6,15:A;E0,4,8,7:$;E8,4,8,7:$;E3,1,10,8:$"],
["pepino", "pepino pepinillo calabacin", "fruta", "3c9a45", "P1,12,4,15,15,5,13,1,10,1:$;D5,11,8,9,10,6,12,4:A"],
["berenjena", "berenjena", "fruta", "56307f", "E1,6,11,9:$;E6,3,8,9:$;P9,2,13,0,15,3,13,6:g"],
["calabaza", "calabaza", "fruta", "f0862b", "E0,4,8,10:$;E8,4,8,10:$;E4,4,8,11:$;r7,0,2,4:g"],
["pimiento", "pimiento", "fruta", "d8303d", "E1,4,8,10:$;E7,4,8,10:$;E4,5,8,10:$;r7,0,2,4:g;r5,3,6,2:g"],
["guindilla", "guindilla chile jalapeno cayena piparra", "fruta", "d8303d", "P1,4,6,3,11,8,15,14,8,13,3,9:$;r2,0,2,4:g"],
["maiz", "maiz mazorca", "fruta", "", "E4,0,8,13:y;L6,2,6,11:h;L9,2,9,11:h;P1,5,6,10,8,15,3,14:G;P15,5,10,10,8,15,13,14:g"],
["champi", "champinon seta boleto shiitake nizcalo", "fruta", "", "r3,4,10,4:c69063;r5,2,6,2:c69063;r5,3,3,1:eabf94;r6,8,4,6:f7e8cf;r9,8,1,6:d9c4a3;r2,7,12,1:8f5f3c"],
["guisantes", "guisante judia edamame tirabeque", "fruta", "", "P0,4,5,8,11,8,15,5,12,13,4,13:g;E3,7,4,4:G;E6,8,4,4:G;E10,7,4,4:G"],
["esparrago", "esparrago", "fruta", "", "P2,3,4,0,6,3,6,15,2,15:G;P6,2,8,0,10,2,10,15,6,15:g;P10,4,12,1,14,4,14,15,10,15:G;r2,9,13,2:P"],
["rabano", "rabano nabo", "fruta", "d65a88", "E4,6,9,9:$;r8,14,1,2:w;E1,0,7,7:G;E8,0,7,7:g"],
["jengibre", "jengibre curcuma", "fruta", "", "E1,7,14,7:n;E3,2,6,8:n;E9,3,5,7:n;L5,9,9,10:N"],
["ensalada", "ensalada macedonia", "fruta", "", "E1,2,8,8:G;E7,2,8,8:g;E5,1,6,6:r;P0,8,15,8,12,15,3,15:w;r0,8,16,1:s"],
["ternera", "ternera vaca buey novillo entrecot solomillo churrasco rabo ~filete ~carne", "carne", "c8404a", "E0,3,15,12:e;E1,4,13,10:$;e9,6,4,4:w;e10,7,2,2:f;L3,9,7,7:f"],
["cerdo", "cerdo secreto presa pluma carrillera cochinillo lacon ~lomo", "carne", "f08f86", "E0,4,16,10:e;E1,5,14,8:$;L4,10,11,7:a;L5,7,8,6:a"],
["chuleta", "costilla cordero cabrito oveja chuletilla ~chuleta", "carne", "", "r2,6,8,7:d9515a;r3,5,6,1:d9515a;r3,7,4,3:ffc4c0;r10,5,3,2:f5f5ff;r12,3,2,3:f5f5ff;r2,12,8,1:a32f3a"],
["bacon", "bacon beicon panceta tocino", "carne", "", "P0,3,4,5,8,3,12,5,15,3,15,12,12,14,8,12,4,14,0,12:r;L1,6,14,6:a;L1,9,14,10:a"],
["pollo", "pechuga pollo pavo solomillo de pollo", "carne", "", "r1,6,14,8:d8d8e8;r2,7,12,6:f5f5ff;r3,6,6,5:f59a86;r4,6,3,2:ffc7b5;r8,7,5,5:e87e70;r9,7,2,2:ffb3a2"],
["muslo", "muslo ala contramuslo alita codorniz cuarto trasero,cuartos traseros,cuarto delantero", "carne", "c9803a", "E1,1,11,10:$;P8,9,10,7,14,12,12,14:w;E11,10,5,5:w;e4,3,3,2:F"],
["polloasado", "pollo entero,pollo asado,gallina,pato", "carne", "c9803a", "E2,3,12,10:$;E0,8,6,5:$;E10,8,6,5:$;r0,13,16,2:s;e5,5,3,2:F"],
["picada", "picada,conejo,liebre,albondiga", "carne", "c8404a", "R0,7,16,8:s;E1,3,8,9:$;E7,3,8,9:$;D4,6,7,8,10,5,12,8,5,9:a"],
["hamburguesa", "hamburguesa burger", "carne", "", "E1,1,14,10:h;r1,7,14,1:G;R1,8,14,3:N;R1,11,14,4:h;D5,4,8,3,10,4,7,5:e"],
["jamon", "jamon cecina paletilla", "carne", "b83a3f", "E0,5,11,10:$;P8,8,13,1,15,3,11,10:e;e3,8,5,4:a"],
["fiambre", "mortadela lomito fiambre embutido york cocido de pavo", "carne", "f59a86", "E1,1,11,11:a;E4,4,11,11:$;D7,8,10,10,8,12,11,7:w"],
["chorizo", "chorizo salchichon fuet longaniza sobrasada morcilla", "carne", "a8262c", "P0,10,4,14,14,7,11,2:$;D5,11,8,9,10,6,11,8,4,9:a;r13,1,2,3:n"],
["salchicha", "salchicha frankfurt", "carne", "d9694a", "E0,2,14,5:$;E1,6,14,5:$;E0,10,14,5:$;D3,3,4,7,3,11:a"],
["foie", "foie pate", "carne", "", "R2,5,12,9:h;r2,8,12,3:P;r2,5,12,1:s"],
["salmon", "salmon sushi", "pescado", "", "r2,7,12,5:f08668;r4,6,9,1:f08668;r3,8,10,1:ffc4b0;r4,10,8,1:ffc4b0;r2,12,12,1:7f8aa0"],
["pescado", "~pescado salmonete merluza bacalao sardina trucha gallo pescadilla anchoa caballa bonito boqueron emperador cazon abadejo dorada lubina rodaballo lenguado mero besugo rape", "pescado", "5d9ed6", "E0,3,12,10:$;P10,8,15,3,15,13:$;D3,7:x;L6,4,6,11:s;D8,7,8,9,10,8:w"],
["gamba", "gamba camaron langostino", "pescado", "f5876b", "E2,1,13,13:$;X5,5,6,5;X0,8,8,8;P7,11,12,10,14,15,9,15:$;D5,3:x;L1,3,4,2:$;L10,2,11,5:a;L13,5,11,7:a"],
["langosta", "langosta bogavante cigala", "pescado", "", "E5,4,6,10:r;E0,0,6,6:r;E10,0,6,6:r;X2,0,1,3;X13,0,1,3;L4,6,6,8:r;L11,6,9,8:r;P5,13,11,13,13,15,3,15:R;D6,6,9,6:x"],
["cangrejo", "cangrejo centollo necora buey de mar", "pescado", "", "E2,6,12,8:r;E0,1,6,5:r;E10,1,6,5:r;X2,1,2,2;X12,1,2,2;L1,15,4,12:r;L14,15,11,12:r;D6,8,9,8:x"],
["mejillon", "mejillon ostra", "pescado", "", "E1,1,7,14:4a4270;E8,1,7,14:4a4270;e9,4,5,8:o;L3,4,3,11:b"],
["almeja", "almeja berberecho navaja coquina", "pescado", "", "P0,7,4,3,8,1,12,3,15,7,11,14,4,14:e;L8,3,8,13:n;L4,5,6,13:n;L12,5,10,13:n"],
["calamar", "calamar sepia chipiron", "pescado", "f2b8c0", "P8,0,14,6,2,6:$;E4,3,8,9:$;L4,11,3,15:$;L6,11,6,15:$;L9,11,9,15:$;L11,11,12,15:$;D6,8,9,8:x"],
["pulpo", "pulpo", "pescado", "c2507c", "E3,0,10,10:$;L3,8,0,13:$;L5,10,4,15:$;L7,10,7,15:$;L10,10,11,15:$;L12,8,15,13:$;D6,6,9,6:x"],
["surimi", "surimi", "pescado", "", "R0,3,16,5:w;r0,3,16,1:r;R0,9,16,5:w;r0,9,16,1:r"],
["leche", "leche bebida de avena,bebida de soja,bebida de almendra", "lacteos", "4f8de0", "@brik;r6,9,4,2:w"],
["nata", "~nata", "lacteos", "f0b0c8", "@brik;E5,9,6,3:w"],
["yogur", "yogur kefir cuajada skyr", "lacteos", "8f6bd6", "@tarrina"],
["flan", "flan pudin natilla", "lacteos", "ffd35a", "P5,3,11,3,13,13,3,13:$;r5,3,6,3:N;D5,6,10,6:N;r0,13,16,2:w"],
["mantequilla", "mantequilla manteca margarina", "lacteos", "", "R0,6,16,8:y;r0,6,16,2:Y;R7,6,9,8:w;L9,9,13,9:b;L9,11,12,11:b"],
["queso", "queso parmesano emmental cheddar feta brie manchego", "lacteos", "", "r2,7,12,6:f9cf45;r4,5,10,2:ffe68a;r8,3,6,2:ffe68a;r4,8,2,2:d79b1f;r9,10,3,2:d79b1f;r10,7,1,1:d79b1f;r2,12,12,1:d79b1f"],
["quesofresco", "queso fresco,requeson,mozzarella,burgos,mascarpone,ricota", "lacteos", "", "R0,8,16,6:G;E1,3,14,9:w;L5,5,5,8:s;L9,4,9,8:s"],
["quesorallado", "queso rallado,queso en lonchas,tranchetes", "lacteos", "", "@bolsa:y;D5,7,7,8,9,7,6,9,10,9:h"],
["huevos", "huevo", "lacteos", "", "r2,9,12,4:8d93a8;r2,12,12,1:6c7288;r3,5,4,5:ffe1bd;r8,5,4,5:ffd0a0;r4,4,2,1:ffe1bd;r9,4,2,1:ffd0a0;r4,6,1,1:fff;r9,6,1,1:fff"],
["tortilla", "tortilla", "lacteos", "", "E0,3,16,11:h;e1,3,14,8:y;D5,6,9,8,11,5,4,8,8,5:h"],
["batido", "batido", "lacteos", "f08ab5", "@botella"],
["hummus", "hummus guacamole", "lacteos", "e3c48c", "@tarrina;E3,2,10,4:$"],
["pan", "pan tostada biscote", "pan", "", "r2,5,12,8:d99650;r3,3,10,3:b8703a;r3,6,10,6:f0c48a;r3,4,4,1:e0a062"],
["barra", "baguette chapata barra de pan,~barra", "pan", "", "P0,11,4,15,15,5,11,1:h;L4,10,7,13:e;L7,7,10,10:e;L10,4,13,7:e"],
["croissant", "croissant bolleria napolitana ensaimada ~bollo", "pan", "", "E0,2,16,14:h;X4,9,8,7;L4,4,6,8:N;L11,4,9,8:N;L8,2,8,7:N"],
["donut", "donut rosquilla bagel", "dulces", "f08ab5", "E1,2,14,13:h;e1,1,14,10:$;X6,6,4,3;D4,4,8,3,11,5,4,8,12,8:w"],
["pita", "pita piadina tortita de trigo,tortilla de trigo,fajita", "pan", "", "E0,2,16,12:e;D5,5,9,8,6,10,11,5,11,10,3,8:n"],
["sandwich", "sandwich bocadillo emparedado", "pan", "", "P0,10,8,1,15,10:e;r0,10,16,1:G;r0,11,16,1:r;R0,12,16,3:e"],
["burrito", "wrap burrito kebab", "pan", "", "E3,0,10,7:G;D6,2,9,1,11,3:r;P2,4,13,4,10,15,5,15:e;L6,8,9,12:n"],
["taco", "taco nacho", "despensa", "", "E2,1,6,7:G;E8,1,6,7:G;D7,3,8,4:r;E0,3,16,20:h;X0,14,16,2"],
["pizza", "pizza", "congelados", "", "P0,3,15,3,8,15:y;R0,1,16,3:n;E3,5,4,4:r;E9,4,4,4:r;E6,9,4,4:r"],
["empanadilla", "empanadilla empanada gyoza", "congelados", "", "E0,2,16,19:h;X0,13,16,3;L1,12,14,12:N;D4,9,8,7,11,9:N"],
["croqueta", "croqueta falafel nugget", "congelados", "", "E0,8,9,6:h;E7,9,9,6:h;E3,3,10,6:h;D3,10,10,11,7,5,9,6:N"],
["arroz", "arroz", "despensa", "", "r4,3,8,11:f5f5ff;r3,2,10,2:d65a88;r5,7,6,4:d65a88;r6,8,4,1:fff;r11,4,1,10:c9c9dd"],
["pasta", "macarron tortellini canelon lasana ~pasta", "despensa", "", "r4,3,8,11:f0a92e;r3,2,10,2:d3851a;r5,6,6,5:fff3d6;r6,7,3,1:d3851a;r8,9,2,1:d3851a"],
["espagueti", "espagueti tallarin fideo", "despensa", "", "R4,0,8,15:y;L6,0,6,14:h;L9,0,9,14:h;R3,6,10,4:r"],
["noodles", "ramen noodle udon sopa ~crema", "despensa", "d8303d", "E1,3,14,8:y;L3,6,12,5:h;P0,8,15,8,12,15,3,15:$;L9,6,13,0:k;L11,6,15,1:k"],
["caldo", "caldo puchero gazpacho salmorejo", "despensa", "f0862b", "@brik;e6,9,4,3:y"],
["guiso", "paella fabada cocido guiso curry pisto lentejas guisadas", "congelados", "d8303d", "E2,2,12,7:h;D5,4,9,4,7,5,11,5:N;R1,6,14,9:$;r0,7,16,2:$"],
["legumbre", "lenteja garbanzo alubia frijol haba soja", "despensa", "d9a860", "R4,0,8,3:s;R3,3,10,12:$;D5,5,8,4,10,6,7,6:w;r3,8,10,4:w"],
["secos", "cacahuete pistacho anacardo pipa frutos secos,fruto seco", "despensa", "d9a860", "E0,6,8,9:$;E5,1,9,9:$;E8,8,7,6:$;D3,9,4,11,9,4,11,6:N"],
["almendra", "almendra nuez avellana castana", "despensa", "a8693a", "P0,10,3,4,7,2,8,9,5,14:$;P8,12,10,5,15,4,15,11,12,15:$;L3,10,6,5:e;L11,12,13,7:e"],
["harina", "harina trigo centeno maicena levadura", "despensa", "", "@bolsa:e;L8,6,8,11:h;D6,7,10,7,6,9,10,9,7,6,9,6:h"],
["azucar", "azucar edulcorante sacarina", "dulces", "", "@bolsa:b;r6,7,4,3:s"],
["sal", "~sal", "despensa", "", "R4,5,8,10:w;E4,0,8,7:s;D6,2,9,2,7,3,8,1:x;r4,9,8,3:b"],
["especia", "especia sazonador pimenton comino canela pimienta colorante azafran", "despensa", "c9492b", "R4,4,8,11:$;R4,0,8,4:x;r4,8,8,4:e"],
["aceite", "aceite ~girasol", "despensa", "c9cf4a", "R6,0,4,2:g;R7,2,2,3:$;R4,5,8,10:$;r4,8,8,4:e;E6,8,4,4:q"],
["vinagre", "vinagre", "despensa", "8c3048", "R6,0,4,2:x;R7,2,2,3:$;R4,5,8,10:$;r4,8,8,4:e"],
["ketchup", "ketchup mayonesa mostaza alioli", "despensa", "d8303d", "P7,0,9,0,11,5,5,5:w;R3,5,10,10:$;r5,8,6,4:w"],
["salsa", "~salsa", "despensa", "", "r5,1,6,2:f5f5ff;r4,3,8,11:c9492b;r4,6,8,5:ffe68a;r5,7,6,1:c9492b;r5,4,1,9:ec7c5b"],
["tomatefrito", "tomate frito,salsa de tomate,tomate triturado,tomate natural", "despensa", "e2432f", "@brik;E5,8,6,5:$;r7,8,2,1:g"],
["lata", "~conserva,en lata,en conserva,al natural", "despensa", "4f8de0", "@lata"],
["atun", "atun", "despensa", "", "r2,6,12,7:e7b62c;r2,6,12,2:d8d8e8;r3,5,10,1:f5f5ff;r3,9,10,2:2b6cb8;r2,12,12,1:a87c10"],
["patatasfritas", "patatas fritas,nachos,snack,aperitivo", "despensa", "", "@bolsa:y;E5,6,6,5:h;D7,8:y"],
["palomitas", "palomita", "despensa", "", "E1,1,6,7:e;E5,0,6,7:Y;E10,1,5,7:e;P1,7,14,7,12,15,3,15:w;L5,8,6,14:r;L10,8,9,14:r"],
["miel", "miel", "dulces", "f0a92e", "@bote;e6,8,4,3:y"],
["mermelada", "mermelada", "dulces", "d8303d", "@bote;E6,8,4,4:$"],
["cereal", "cereal muesli copos avena gachas", "dulces", "f0862b", "@caja;P5,8,11,8,10,11,6,11:b;D6,7,8,7,10,7:h"],
["galleta", "galleta pretzel cookie", "dulces", "d9a05a", "E1,1,14,14:$;D5,4,9,3,11,7,6,9,9,11,3,7,8,7:m"],
["chocolate", "chocolate turron bombon", "dulces", "", "R1,1,14,14:m;L5,2,5,13:N;L10,2,10,13:N;L2,5,13,5:N;L2,10,13,10:N"],
["cacao", "cacao soluble,cacao", "dulces", "", "R3,0,10,3:r;R2,3,12,12:y;r2,6,12,6:m;r5,8,6,2:w"],
["caramelo", "caramelo gominola chicle regaliz", "dulces", "f08ab5", "P0,3,5,7,0,12:$;P15,3,10,7,15,12:$;E3,3,10,10:$;L5,6,9,10:w;L7,5,10,8:w"],
["piruleta", "piruleta chupachups", "dulces", "d8303d", "E3,0,10,10:$;r5,4,5,1:w;r7,2,1,6:w;r7,10,2,6:e"],
["helado", "helado", "congelados", "f7a8c8", "P4,8,12,8,8,15:n;L6,9,8,13:N;L10,9,8,13:N;E3,0,10,10:$"],
["polo", "polo", "congelados", "f0862b", "R4,0,8,11:$;r7,11,2,5:n;L6,2,6,8:w"],
["magdalena", "magdalena cupcake muffin", "dulces", "d65a88", "E1,1,14,11:h;D5,4,9,3,11,6:m;P2,8,14,8,12,15,4,15:$;L6,9,6,14:w;L9,9,9,14:w"],
["tarta", "tarta bizcocho pastel", "dulces", "f59a86", "P0,7,12,2,15,7:w;R0,7,16,3:e;R0,10,16,2:$;R0,12,16,3:e;E9,0,5,5:r"],
["gofre", "gofre", "dulces", "", "R1,1,14,14:h;L5,2,5,13:N;L10,2,10,13:N;L2,5,13,5:N;L2,10,13,10:N;r6,6,4,4:Y"],
["tortita", "tortita crepe", "dulces", "", "E0,9,16,6:h;E0,6,16,6:h;E0,3,16,6:h;R6,3,4,3:Y;D3,8,3,9,12,9,12,10:N"],
["cafe", "cafe", "dulces", "", "R1,6,11,9:w;r12,7,3,1:w;r14,8,1,3:w;r12,11,3,1:w;e2,5,9,4:m;L4,1,5,3:s;L8,1,9,3:s"],
["capsulas", "capsula", "dulces", "8f6bd6", "@caja;P6,7,10,7,11,10,5,10:m"],
["infusion", "infusion mate te manzanilla poleo tila rooibos", "dulces", "86c93c", "@caja;E5,7,6,3:$;L8,6,8,10:g"],
["agua", "agua", "bebidas", "", "R6,0,4,2:b;P6,2,10,2,12,6,4,6:c;R3,5,10,10:c;r3,8,10,4:w;D5,10,7,9,9,10,11,9:b"],
["zumo", "zumo nectar", "bebidas", "f0862b", "@brik;E5,8,6,5:$;L9,0,11,0:w"],
["refresco", "refresco cola fanta sprite gaseosa tonica isotonica", "bebidas", "d8303d", "R4,1,8,14:$;r4,1,8,1:s;r4,14,8,1:s;L4,10,11,5:w;L4,11,11,6:w"],
["cerveza", "cerveza sidra", "bebidas", "", "R1,4,10,11:h;R1,2,10,4:w;L4,8,4,13:y;L8,8,8,13:y;r12,6,2,1:s;r14,7,1,5:s;r12,12,2,1:s"],
["vino", "vino rosado sangria tinto", "bebidas", "6a1f3a", "R6,0,4,2:x;R7,1,2,5:$;R4,5,8,10:$;r4,8,8,4:e;r6,9,4,1:R"],
["cava", "cava champan", "bebidas", "2f7d3a", "R6,0,4,5:h;R4,5,8,10:$;r4,8,8,4:e;r6,9,4,1:h"],
["licor", "whisky ron ginebra vodka licor brandy conac vermut", "bebidas", "c97f2a", "R6,0,4,3:k;R2,4,12,11:$;r4,7,8,5:e;r6,9,4,1:N"],
["hielo", "hielo", "congelados", "", "P2,5,9,1,14,5,14,12,7,15,2,11:c;L3,6,7,8:w;L7,8,13,6:w;L7,8,7,13:w"],
["detergente", "detergente lejia", "limpieza", "4f8de0", "R4,0,6,4:w;P2,6,5,4,10,4,14,7,14,15,2,15:$;X10,7,2,3;r3,9,6,4:w"],
["suavizante", "suavizante", "limpieza", "f08ab5", "R4,0,6,4:w;P2,6,5,4,10,4,14,7,14,15,2,15:$;X10,7,2,3;e4,9,4,4:w"],
["lavavajillas", "lavavajillas friegaplatos", "limpieza", "", "r6,1,4,2:f5f5ff;r5,3,6,2:3fbf78;r4,5,8,10:3fbf78;r5,8,6,4:fff;r5,5,1,10:8ef0b4"],
["multiusos", "multiusos limpiacristales quitagrasa limpiador antical limpiahogar", "limpieza", "6fc6f0", "R5,0,7,3:P;r3,1,2,1:P;r7,3,3,2:w;R4,5,9,10:$;r5,9,7,4:w"],
["fregasuelos", "fregasuelos friegasuelos amoniaco", "limpieza", "3fbf78", "R6,0,4,3:w;R3,3,10,12:$;r4,7,8,5:w;L6,10,9,8:$"],
["bayeta", "bayeta gamuza", "limpieza", "", "r2,9,12,4:f08ab5;r3,6,11,3:ffe45e;r2,4,11,2:6fc6f0;r2,12,12,1:b8557f"],
["estropajo", "esponja estropajo", "limpieza", "", "R0,4,16,7:y;R0,10,16,4:g;D4,6,8,7,12,6:h"],
["papel", "papel higienico,papel de cocina,papel cocina", "limpieza", "", "r4,2,9,12:f5f5ff;r5,2,7,2:c9c9dd;r7,2,3,2:a07850;r12,4,1,10:c9c9dd;r4,8,9,1:dcdcee"],
["servilleta", "servilleta toallita panuelo clinex", "limpieza", "6fc6f0", "P4,8,5,1,8,3,12,0,12,8:w;R1,7,14,8:$;r4,10,8,3:w"],
["escoba", "escoba fregona mopa recogedor", "limpieza", "", "L13,0,7,8:n;L14,0,8,8:N;P4,7,11,10,8,15,0,13:h;L3,11,6,14:N;L6,10,8,13:N"],
["cubo", "~cubo", "limpieza", "", "L2,5,8,0:s;L13,5,8,0:s;P1,5,14,5,12,15,3,15:b;r1,5,14,1:s"],
["basura", "basura bolsa de basura,bolsas de basura", "limpieza", "4d4668", "P5,5,8,0,11,5:$;E1,4,14,12:$;r6,4,4,1:y;L4,8,5,12:S"],
["pila", "pila bateria", "limpieza", "", "R4,2,8,13:3a3550;r6,0,4,2:s;r4,2,8,4:h;D7,9,8,9,7,8,7,10:w"],
["bombilla", "bombilla", "limpieza", "", "E2,0,12,11:Y;R5,10,6,5:s;L6,12,9,12:S;L6,5,7,9:h;L9,5,8,9:h"],
["vela", "vela", "limpieza", "f7e8cf", "R4,7,8,8:$;r7,5,1,3:x;E5,0,5,6:o;r7,2,1,3:y"],
["mechero", "cerilla mechero", "limpieza", "", "R4,6,8,9:r;r4,4,8,2:s;E5,0,5,5:o;r7,2,1,2:y"],
["insecticida", "insecticida antimosquito", "limpieza", "3c9a45", "R3,5,10,10:$;r4,3,8,2:s;R6,0,4,3:x;E5,8,6,4:x;D4,8,11,8,4,11,11,11:x"],
["ambientador", "ambientador", "limpieza", "d65a88", "R3,5,10,10:$;r4,3,8,2:s;R6,0,4,3:w;D8,8,7,9,9,9,8,10:w;D8,9:y"],
["guante", "guante", "limpieza", "ffdf4a", "R4,7,9,8:$;R4,2,2,6:$;R6,0,2,8:$;R8,0,2,8:$;R10,2,3,6:$;R1,8,4,3:$;r4,13,9,1:h"],
["bolsa", "~bolsa", "limpieza", "e8dcc0", "L5,5,5,1:N;L10,5,10,1:N;L5,1,10,1:N;R2,5,12,10:$;E6,8,4,4:g"],
["film", "film aluminio papel de horno,papel aluminio,papel albal", "limpieza", "", "R0,5,16,6:s;E0,5,4,6:S;P8,10,15,10,15,15,6,15:w;L9,12,13,12:s"],
["champu", "champu acondicionador ~crema locion colonia perfume mascarilla", "higiene", "3fbf9a", "R5,0,6,4:w;R3,4,10,11:$;r5,7,6,5:w"],
["desodorante", "desodorante", "higiene", "4f8de0", "E4,0,8,7:w;R4,4,8,11:$;r5,8,6,4:w"],
["gel", "gel de ducha,gel de bano,ducha,jabon de manos,~gel", "higiene", "6fc6f0", "r3,0,6,2:w;r7,2,2,3:w;R3,5,10,10:$;E5,8,6,4:w"],
["jabon", "jabon", "higiene", "f7a8c8", "E2,1,5,5:c;E8,0,4,4:c;E12,3,3,3:c;R1,7,14,8:$;e4,9,8,4:w"],
["dentifrico", "dentifrico pasta de dientes", "higiene", "d8303d", "P0,4,11,3,11,12,0,11:w;R11,4,4,7:$;r1,6,10,2:$;r1,8,10,1:c"],
["cepillo", "cepillo", "higiene", "4f8de0", "L0,15,11,4:$;L1,15,12,4:$;P9,2,11,0,15,4,13,6:w"],
["enjuague", "enjuague hilo dental", "higiene", "3fbf9a", "@botella"],
["cuchilla", "cuchilla maquinilla afeitar", "higiene", "", "R2,1,12,4:s;r2,2,12,1:b;R7,5,2,10:b"],
["compresa", "compresa tampon salvaslip", "higiene", "d65a88", "@caja;E6,6,4,6:$"],
["algodon", "algodon bastoncillo", "higiene", "", "E0,5,9,9:w;E7,3,9,9:w;E4,7,9,8:w;D4,9,10,7,8,11:s"],
["medicina", "ibuprofeno paracetamol vitamina medicina pastilla jarabe", "higiene", "", "@caja:w;r7,5,2,7:r;r5,7,6,3:r"],
["tirita", "tirita esparadrapo gasa", "higiene", "", "P0,10,10,0,15,5,5,15:n;P5,8,8,5,11,8,8,11:e;D3,10,10,3,5,12,12,5:N"],
["termometro", "termometro", "higiene", "", "P1,12,11,2,14,5,4,15:w;L5,11,10,6:r;E0,10,5,5:r"],
["panal", "panal bebe", "mascotas", "6fc6f0", "P0,3,15,3,14,8,10,14,5,14,1,8:w;r0,3,4,2:$;r12,3,4,2:$;L5,12,10,12:s"],
["perro", "perro pienso", "mascotas", "", "@bolsa:N;r5,8,6,2:x;D5,7,5,10,10,7,10,10:x"],
["gato", "gato arena gato", "mascotas", "", "@bolsa:v;P5,6,7,7,9,7,11,6,11,11,5,11:x;D6,9,9,9:y"],
["pote", "potito papilla", "mascotas", "f0862b", "R4,2,8,3:c;R3,5,10,10:$;r4,8,8,4:w;D6,9,9,9:x;r6,11,4,1:x"],
["cocido", "plato preparado,tupper,sobras", "otros", "", "r2,5,12,2:5fc3ea;r3,7,10,7:d9773c;r4,8,2,2:f2c27a;r8,9,3,2:a84a22;r3,13,10,1:a84a22"],
["caja", "~caja", "otros", "c98f4e", "R1,3,14,12:$;r7,3,2,12:e;r1,3,14,2:N"],
["lupa", "", "", "6fc6f0", "E0,0,11,11:s;e2,2,7,7:$;r3,3,2,2:w;L9,9,14,14:k;L10,9,15,14:k;L9,10,14,15:k"],
["reloj", "", "", "d8303d", "E0,1,6,5:$;E10,1,6,5:$;E1,2,14,13:$;e3,4,10,9:w;L8,5,8,8:x;L8,8,11,8:x"],
["olla", "", "", "8d93a8", "r6,1,4,2:x;E2,2,12,6:$;R1,6,14,9:$;r0,7,16,2:x;L4,10,4,13:w"],
["ajustes", "", "", "c9c9dd", "r6,0,4,16:$;r0,6,16,4:$;P2,3,3,2,13,12,12,13:$;P13,3,12,2,2,12,3,13:$;E2,2,12,12:$;X6,6,4,4"],
["camara", "", "", "8d93a8", "r5,2,6,3:$;R0,4,16,11:$;E4,5,8,9:x;e6,7,4,5:c;r6,8,2,2:w;r12,6,2,1:y"],
["ticket", "", "", "f5f5ff", "P2,0,14,0,14,15,12,13,10,15,8,13,6,15,4,13,2,15:w;r4,3,8,1:S;r4,5,6,1:S;r4,7,8,1:S;r8,10,4,1:r"],
["lapiz", "", "", "ffdf4a", "P0,15,2,10,11,1,15,5,6,14:$;P0,15,1,11,5,14:e;D1,14:x;P10,2,12,0,15,3,14,6:f"],
["casa", "", "", "e8b04a", "R2,7,12,8:e;P0,8,8,0,15,8:r;R6,9,4,6:N;r11,9,2,2:c"],
["cesta", "", "", "c98f4e", "L3,6,8,0:N;L13,6,8,0:N;P0,6,15,6,13,15,2,15:$;L2,9,13,9:N;L2,12,13,12:N;L5,7,6,14:N;L10,7,9,14:N"],
["moneda", "", "", "f5b82e", "E1,1,14,14:$;E3,3,10,10:h;r7,5,2,6:y;L6,7,9,7:y"],
["mas", "", "", "7fe06a", "r6,1,4,14:$;r1,6,14,4:$"]];

const PIX = (() => {
  const PAL = {k:'6b4a20',r:'d8303d',R:'a31a2a',o:'f0862b',O:'c9631a',y:'ffdf4a',Y:'fff0a0',g:'3c9a45',G:'5cc264',l:'9bd44a',A:'d3ea8c',b:'4f8de0',c:'8fd4f5',v:'8f6bd6',V:'3b2a6a',p:'f08ab5',P:'d65a88',w:'f8f8ff',s:'cfcfe0',S:'8d93a8',n:'c98f4e',N:'8c5a2b',m:'5a3620',e:'f7e8cf',h:'e3a548',a:'ffc7b5',f:'f59a86',F:'f0b878',q:'8a9a2c',x:'2c2238'};
  const MAC = {brik:(c)=>`P4,4,6,1,10,1,12,4:w;r6,0,4,1:${c};R3,4,10,11:w;r3,7,10,6:${c}`,bolsa:(c)=>`R2,2,12,13:${c};r1,1,14,2:${c};r4,6,8,6:w`,caja:(c)=>`R1,2,14,13:${c};r4,5,8,7:w`,tarrina:(c)=>`P2,6,14,6,12,15,4,15:w;R1,3,14,3:${c};r4,8,8,4:${c}`,botella:(c)=>`R6,0,4,2:w;R6,2,4,3:${c};R3,5,10,10:${c};r3,8,10,4:w`,lata:(c)=>`R2,2,12,13:s;R2,5,12,7:${c};r5,7,6,3:w`,bote:(c)=>`R3,1,10,3:s;R2,4,12,11:${c};r4,7,8,5:w`};
  const TINTE = {rojo:'d8303d',verde:'6cbf3f',amarillo:'ffd23b',naranja:'f0862b',negro:'4a3a5a',morado:'8f6bd6',blanco:'f3eccb',rosado:'f0a0b4',azul:'4f8de0',integral:'b5803f',fresa:'e8485c',freson:'e8485c',frambuesa:'d63a6a',limon:'ffdf4a',lima:'8fd14a',platano:'ffe27a',melocoton:'ffab6b',coco:'f3eee4',chocolate:'6e4226',vainilla:'ffeaa0',cafe:'8a5a3a',manzana:'a5d84a',pina:'ffd23b',mango:'f9a93a',arandano:'5a6fd0',cereza:'c22f45',uva:'8f6bd6',tomate:'e2432f',pera:'c8d84a',miel:'f0a92e',natural:'dfe3f5',griego:'8f6bd6',desnatado:'f08ab5',semidesnatado:'5cc264',entero:'4f8de0',avena:'e0bd84',soja:'86c93c',almendra:'d9a05a',coliflor:'f7efd8',lenteja:'8a5a34',alubia:'f3e6cf',garbanzo:'e5bd78',judia:'f3e6cf',mayonesa:'fdf3c8',alioli:'fdf3c8',mostaza:'f2c22e',morcilla:'4a2630',lombarda:'9a5ab0',girasol:'ffdf4a',lejia:'ffdf4a',dorado:'f5b82e',merluza:'b8c4d8',bacalao:'5d9ed6',granny:'86c93c',golden:'dfe05a',fuji:'e0504a',pinot:'f3eccb',cola:'b81f2a',zero:'3a3446',sardina:'8fa6c0',dorada:'d8b45a'};
  TINTE.tinto='6a1f3a';
  const pl=(s)=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const formas=(p)=>[p,p.replace(/s$/,''),p.replace(/es$/,''),p.replace(/ces$/,'z'),p.replace(/a$/,'o'),p.replace(/as$/,'o'),p.replace(/os$/,'o')];
  const POR={},PAL1={},GEN={},FR=[];
  DIBUJOS.forEach((d)=>{POR[d[0]]=d;if(!d[1])return;
    // las frases van entre comas; antes de la primera coma puede haber palabras sueltas y una frase al final
    d[1].split(',').forEach((t,i)=>{t=t.trim();if(t.startsWith('~')&&!t.includes(' ')){GEN[t.slice(1)]??=d[0];return}
      if(i===0&&d[1].includes(',')||i===0){const m=t.split(' ');const k=m.findIndex((w)=>/^(de|en|al)$/.test(w));if(k>0){FR.push([m.slice(k-1).join(' '),d[0]]);m.splice(k-1)}m.forEach((w)=>w.startsWith('~')?(GEN[w.slice(1)]??=d[0]):(PAL1[w]??=d[0]))}
      if(t.includes(' '))FR.push([t.replace(/~/g,''),d[0]]);else if(i)PAL1[t]??=d[0]})});
  FR.push(['papel higienico','papel'],['cacao soluble','cacao'],['arena gato','gato'],['hilo dental','enjuague'],['frutos secos','secos'],['pasta de dientes','dentifrico'],['bolsa de basura','basura'],['bolsas de basura','basura'],['plato preparado','cocido'],['queso fresco','quesofresco'],['tomate frito','tomatefrito'],['gel de ducha','gel'],['pollo entero','polloasado'],['cuarto trasero','muslo'],['pan de molde','pan'],['pan rallado','harina'],['atun claro','atun'],['lata de atun','atun'],['palitos de cangrejo','surimi'],['carne picada','picada'],['leche condensada','lata'],['comida perro','perro'],['comida gato','gato'],['barra de pan','barra']);FR.sort((a,b)=>b[0].length-a[0].length);
  const mira=(w,t)=>{const f=formas(w).find((x)=>Object.hasOwn(t,x));return f&&t[f]};
  /** Del nombre de un producto a su dibujo y su color. */
  function de(nombre){const t=pl(nombre),ps=t.split(' ');const fr=FR.find(([f])=>(' '+t+' ').includes(' '+f+' '));let id=fr?fr[1]:null,cual=-1;
    if(!id)for(const[i,w]of ps.entries()){const r=mira(w,PAL1);if(r){id=r;cual=i;break}}
    if(!id)for(const[i,w]of ps.entries()){const r=mira(w,GEN);if(r){id=r;cual=i;break}}
    let c;if(id)for(const[i,w]of ps.entries()){const r=mira(w,TINTE);if(/^(enter|desnatad|semidesnatad|natural|grieg|leji)/.test(w)&&!/^(leche|yogur|batido|nata|detergente)$/.test(id))continue;if(r&&!(i===cual&&id===(mira(w,PAL1))&&POR[id][0]===w.replace(/e?s$/,''))){c=r;break}}
    return{id:id||'caja',c,hallado:!!id}}
  const mez=(h,k)=>{if(h.length===3)h=[...h].map((q)=>q+q).join('');const n=[0,2,4].map((i)=>parseInt(h.slice(i,i+2),16));return n.map((v)=>Math.round(k>0?v+(255-v)*k:v*(1+k)))};
  function pintar(cv,id,c){const d=POR[id]||POR.caja,g=cv.getContext('2d');cv.width=cv.height=18;const px=Array(324).fill(null),col=(k)=>k==='$'?(c||d[3]||'c98f4e'):PAL[k]||k;
    const txt=d[4].split(';').map((o)=>{if(o[0]!=='@')return o;const[n,k='$']=o.slice(1).split(':');return MAC[n](k)}).join(';');
    for(const o of txt.split(';')){const[a,k]=o.split(':'),op=a[0],n=a.slice(1).split(',').map(Number),m=new Set(),on=(x,y)=>{if(x>=0&&x<16&&y>=0&&y<16)m.add(y*16+x)};
      if('EeRrX'.includes(op)){const[x,y,w,h]=n;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!'Ee'.includes(op)||((i+.5-w/2)/(w/2))**2+((j+.5-h/2)/(h/2))**2<=1.02)on(x+i,y+j)}
      else if(op==='L'){const[x,y,X,Y]=n,s=Math.max(Math.abs(X-x),Math.abs(Y-y))||1;for(let i=0;i<=s;i++)on(Math.round(x+(X-x)*i/s),Math.round(y+(Y-y)*i/s))}
      else if(op==='D')for(let i=0;i<n.length;i+=2)on(n[i],n[i+1]);
      else if(op==='P'){const q=[];for(let i=0;i<n.length;i+=2)q.push([n[i],n[i+1]]);for(let y=0;y<16;y++)for(let x=0;x<16;x++){let d=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a1,b1]=q[i],[a2,b2]=q[j],py=y+.5,pxx=x+.5;if((b1>py)!==(b2>py)&&pxx<(a2-a1)*(py-b1)/(b2-b1)+a1)d=!d}if(d)on(x,y)}}
      const has=(x,y)=>x>=0&&x<16&&y>=0&&y<16&&m.has(y*16+x);
      for(const p of m){const x=p%16,y=p>>4,i=(y+1)*18+x+1;if(op==='X'){px[i]=null;continue}let t=0;if('ERP'.includes(op)){const nw=!has(x-1,y)||!has(x,y-1),se=!has(x+1,y)||!has(x,y+1);if(se&&!nw)t=-.22;else if(nw&&!se)t=.3}px[i]=t?mez(col(k),t):mez(col(k),0.0001)}}
    const im=g.createImageData(18,18),b=[34,23,46];for(let i=0;i<324;i++){let q=px[i];if(!q){const x=i%18;if((x>0&&px[i-1])||(x<17&&px[i+1])||px[i-18]||px[i+18])q=b}if(q)im.data.set([...q,255],i*4)}g.putImageData(im,0,0)}
  return{de,pintar};
})();

// Cada dibujo se pinta una sola vez por color: con 100 productos en pantalla, los repetidos no cuestan nada.
const hechos = new Map();
function imagen(id, color = '') {
  const clave = `${id}/${color}`;
  if (!hechos.has(clave)) {
    const lienzo = document.createElement('canvas');
    PIX.pintar(lienzo, id, color || undefined);
    hechos.set(clave, lienzo.toDataURL());
  }
  return h('img', { class: 'dibujo', src: hechos.get(clave), alt: '' });
}

/** El dibujo que le va a un producto por su nombre. */
export function dibujo(nombre) {
  const { id, c } = PIX.de(nombre ?? '');
  return imagen(id, c);
}

/** Uno concreto: camara, lapiz, ticket, caja, moneda... */
export const icono = (id) => imagen(id);

/** Qué dibujo y qué color le tocan a un nombre (para las pruebas). */
export const dibujoDe = PIX.de;
