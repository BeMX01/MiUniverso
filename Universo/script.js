const canvas = document.getElementById('universoCanvas');
const ctx = canvas.getContext('2d');

const universo = document.getElementById('universo');
const explorar = document.getElementById('explorar');
const volver = document.getElementById('volver');

const frasePrincipal = document.getElementById('frasePrincipal');
const corazon = document.querySelector('.corazon');
const fraseFinal = document.getElementById('final');
const contador = document.getElementById('contador');

let width = 0;
let height = 0;
let centroX = 0;
let centroY = 0;

let viajeActivo = false;
let tiempoViaje = 0;
let ultimaFrame = performance.now();

let audioContext = null;

let mostrandoCorazonFinal = false;
let progresoCorazon = 0;
let tiempoFinal = 0;

const mouse = {
    x: null,
    y: null,
    radio: 170
};

const cantidadParticulas = 2100;

const particulas = [];
const estrellas = [];
const estrellasCorazon = [];
// 🎵 ACTIVAR MÚSICA CON PRIMER TOQUE
let musicaIniciada = false;

document.body.addEventListener("click", () => {
  if (!musicaIniciada) {
    const audio = document.getElementById("musica");
    audio.volume = 0;
    audio.play();

    // 🎧 fade in suave
    let volumen = 0;
    const subir = setInterval(() => {
      if (volumen < 1) {
        volumen += 0.05;
        audio.volume = volumen;
      } else {
        clearInterval(subir);
      }
    }, 200);

    musicaIniciada = true;
  }
});

/* =====================================================
   HISTORIA
===================================================== */

const frases = [

    "MI UNIVERSO... ERES TU ❤️",

    "Y NUESTRA HISTORIA ES LA SIGUIENTE",

    "Contar algo resulta ser muy fácil, pero expresar sentimiento en cada palabra es lo complicado.",

    "Tú conoces el inicio o quizás no lo recuerdas como yo.",

    "Todo comenzó el año 2025... Ni uno ni el otro supo de su existencia, hasta que un día me animé a hablarte.",

    "Entre preguntas muy random me empezaste a contar sobre tus relaciones y tu ex (eso jamás lo olvidaré😂).",

    "Entre conversaciones, jugueteos y miradas que se me escapaban hacia ti, sin pedirlo me empecé a enamorar.",

    "Para ser sincero en ese entonces no sabía de qué; empecé a sentir algo pero aún con el miedo de que no fuera correspondido y que decirlo no fuera lo correcto.",

    "Como sabrás, llegó un día en el que comentamos algo sobre cuentas de Instagram.",

    "Ese día YO me mandé solicitud desde tu celular, pero ojo, ¡quien me dio el acceso fuiste tú!",

    "En mi defensa no todo fue mi culpa.",

    "Me animé a mandarte un mensaje el día de tu cumple, deseándote lo mejor como siempre lo hago, y recalcando el hecho de que no respondiste a mi solicitud (claro está).",

    "Y como sabrás, ese día me tomó 15 horas en decirte lo que sentía y en decirte lo que quería contigo.",

    "Aún recuerdo la pregunta que me hiciste: ¿Qué es lo que me ofreces?",

    "Y yo aún recuerdo lo que te dije: 'No tengo nada que ofrecerte más que un amor y cariño incondicional'.",

    "Aún no sé con certeza qué fue lo que te atrajo a decirme que sí con los riesgos que teníamos en ese entonces.",

    "Pero desde ese día te prometo que fui y soy el hombre más feliz por tenerte en mi vida.",

    "Desde entonces tuvimos tropiezos, caídas, desacuerdos, y como en toda relación, problemas.",

    "Pero lo que nos diferencia es que no nos damos por vencidos y seguimos aprendiendo.",

    "Nos seguimos eligiendo el uno al otro en cualquier situación y sobre todas las cosas.",

    "Me enamoro cada día de ti, quiero darte absolutamente todo ya que para mí te mereces eso, sin importar si salgo lastimado en algún punto.",

    "El punto de todo esto es amarte como jamás lo haré, ni tampoco lo hice.",

    "Gracias por esperarme mientras doy forma a lo nuestro; no hay nada que desee más que construir nuestro propio universo.",

    "Una sola vida se queda corta para todo el tiempo que quiero pasar a tu lado.",

    "Quiero pasar a tu lado en un lugar donde el tiempo no sea más que una variable, pero no un obstáculo.",

    "Contigo no sentí mariposas en el estómago, sentí una explosión en el corazón...",

    "...y una razón para ser el mejor en todo lo que pueda.",

    "En conclusión, nuestra historia está empezando.",

    "Quiero estar en cada página de tu vida, no solo para leerla, sino para protagonizarla contigo.",

    "TE AMO❤️❤️❤️",

    "No seamos solo un instante pasajero, busquemos construir algo que perdure y tenga sentido real en nuestras vidas."

];


/* =====================================================
   CONFIGURACIÓN DEL TIEMPO DE LECTURA
===================================================== */

/*
   La duración se calcula automáticamente según
   la cantidad de palabras de cada frase.

   Puedes modificar estos valores:

   MINIMO = mínimo que estará una frase.
   POR_PALABRA = tiempo adicional por cada palabra.
   DESPUES = tiempo de pausa antes de la siguiente.
*/

const MINIMO = 7000;       // 7 segundos mínimo
const POR_PALABRA = 330;   // 330 ms por palabra
const DESPUES = 1800;      // 1.8 segundos de pausa


function calcularTiempoFrase(texto) {

    const palabras =
        texto.trim().split(/\s+/).length;

    return Math.max(
        MINIMO,
        palabras * POR_PALABRA + DESPUES
    );
}


/* =====================================================
   FUNCIÓN ALEATORIA
===================================================== */

function aleatorio(min, max) {
    return Math.random() * (max - min) + min;
}


/* =====================================================
   AJUSTAR CANVAS
===================================================== */

function ajustarCanvas() {

    const dpr =
        Math.min(
            window.devicePixelRatio || 1,
            2
        );

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width =
        Math.floor(width * dpr);

    canvas.height =
        Math.floor(height * dpr);

    canvas.style.width =
        `${width}px`;

    canvas.style.height =
        `${height}px`;

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

    centroX = width / 2;
    centroY = height / 2;
}


/* =====================================================
   CREAR PARTÍCULA
===================================================== */

function crearParticula() {

    const angulo =
        Math.random() *
        Math.PI *
        2;

    const radio =
        Math.pow(
            Math.random(),
            0.65
        ) *
        Math.min(
            560,
            Math.max(
                430,
                width * 0.45
            )
        );

    const brazos = 5;

    const espiral =
        radio *
        0.008 *
        brazos;

    const anguloFinal =
        angulo +
        espiral;

    return {

        x:
            Math.cos(anguloFinal) *
            radio +
            aleatorio(-50, 50),

        y:
            Math.sin(anguloFinal) *
            radio *
            0.55 +
            aleatorio(-50, 50),

        z:
            aleatorio(0.12, 1),

        radio,

        angulo,

        velocidad:
            aleatorio(
                0.00018,
                0.0012
            ),

        tamaño:
            aleatorio(
                0.45,
                2.25
            ),

        brillo:
            aleatorio(
                0.35,
                1
            ),

        fase:
            Math.random() *
            Math.PI *
            2
    };
}


/* =====================================================
   CREAR UNIVERSO
===================================================== */
function crearUniverso() {

    particulas.length = 0;
    estrellas.length = 0;

    for (
        let i = 0;
        i < cantidadParticulas;
        i++
    ) {
        particulas.push(
            crearParticula()
        );
    }


    /*
       ESTRELLAS ROMÁNTICAS
    */

    for (
        let i = 0;
        i < 420;
        i++
    ) {

        const tipo =
            Math.random();


        estrellas.push({

            x: Math.random(),

            y: Math.random(),

            tamaño:
                aleatorio(
                    0.35,
                    2.2
                ),

            brillo:
                aleatorio(
                    0.35,
                    1
                ),

            fase:
                Math.random() *
                Math.PI *
                2,

            velocidad:
                aleatorio(
                    0.0005,
                    0.002
                ),

            /*
               Algunas estrellas serán especiales
            */

            especial:
                tipo > 0.88,

            /*
               0 = blanca
               1 = rosada
               2 = violeta
            */

            color:
                tipo < 0.68
                    ? 0
                    : tipo < 0.88
                        ? 1
                        : 2
        });
    }
}


/* =====================================================
   ESTRELLAS DEL FONDO
===================================================== */

function dibujarEstrellas(t) {

    estrellas.forEach(
        estrella => {

            const x =
                estrella.x *
                width;

            const y =
                estrella.y *
                height;

            const pulso =
                Math.sin(
                    t * 0.001 +
                    estrella.fase
                );

            const alpha =
                Math.max(
                    0.08,
                    estrella.brillo +
                    pulso * 0.16
                );

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                estrella.tamaño,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(
                    255,
                    255,
                    255,
                    ${alpha}
                )`;

            ctx.fill();
        }
    );
}


/* =====================================================
   NÚCLEO
===================================================== */

function dibujarNucleo() {

    const intensidad =
        viajeActivo
            ? 1.25
            : 1;

    const gradiente =
        ctx.createRadialGradient(
            centroX,
            centroY,
            0,
            centroX,
            centroY,
            250 * intensidad
        );

    gradiente.addColorStop(
        0,
        'rgba(255,255,255,.42)'
    );

    gradiente.addColorStop(
        0.08,
        'rgba(255,225,245,.22)'
    );

    gradiente.addColorStop(
        0.2,
        'rgba(200,190,255,.13)'
    );

    gradiente.addColorStop(
        0.5,
        'rgba(100,120,255,.05)'
    );

    gradiente.addColorStop(
        1,
        'rgba(0,0,0,0)'
    );

    ctx.fillStyle = gradiente;

    ctx.beginPath();

    ctx.arc(
        centroX,
        centroY,
        250 * intensidad,
        0,
        Math.PI * 2
    );

    ctx.fill();
}


/* =====================================================
   PARTÍCULAS
===================================================== */

function dibujarParticula(
    p,
    t
) {

    p.angulo +=
        p.velocidad;


    const brazos = 5;

    const anguloFinal =
        p.angulo +
        p.radio *
        0.008 *
        brazos;


    let x =
        Math.cos(
            anguloFinal
        ) *
        p.radio;


    let y =
        Math.sin(
            anguloFinal
        ) *
        p.radio *
        0.55;


    x +=
        Math.sin(
            p.fase +
            p.angulo * 2
        ) * 8;


    y +=
        Math.cos(
            p.fase +
            p.angulo * 2
        ) * 8;


    let zoom = 1;


    if (viajeActivo) {

        zoom =
            1 +
            Math.pow(
                Math.min(
                    tiempoViaje /
                    12000,
                    1
                ),
                1.5
            ) *
            3.8;
    }


    let pantallaX =
        centroX +
        x *
        p.z *
        zoom;


    let pantallaY =
        centroY +
        y *
        p.z *
        zoom;


    /* Mouse */

    if (
        mouse.x !== null &&
        mouse.y !== null &&
        !viajeActivo &&
        !mostrandoCorazonFinal
    ) {

        const dx =
            pantallaX -
            mouse.x;

        const dy =
            pantallaY -
            mouse.y;

        const distancia =
            Math.hypot(
                dx,
                dy
            );


        if (
            distancia <
            mouse.radio
        ) {

            const fuerza =
                (
                    mouse.radio -
                    distancia
                ) /
                mouse.radio;


            pantallaX +=
                dx *
                fuerza *
                0.35;


            pantallaY +=
                dy *
                fuerza *
                0.35;
        }
    }


    const tamaño =
        p.tamaño *
        p.z *
        (
            viajeActivo
                ? 1 +
                  tiempoViaje /
                  11000
                : 1
        );


    const pulso =
        Math.sin(
            t * 0.002 +
            p.fase
        );


    const alpha =
        Math.min(
            0.95,
            0.25 +
            (pulso + 1) *
            0.25 *
            p.brillo
        );


    const r =
        viajeActivo
            ? 235
            : 210;

    const g =
        viajeActivo
            ? 205
            : 220;

    const b = 255;


    ctx.beginPath();

    ctx.arc(
        pantallaX,
        pantallaY,
        Math.max(
            0.3,
            tamaño
        ),
        0,
        Math.PI * 2
    );


    ctx.fillStyle =
        `rgba(
            ${r},
            ${g},
            ${b},
            ${alpha}
        )`;

    ctx.fill();


    /* Destellos durante el viaje */

    if (
        viajeActivo &&
        tamaño > 2.5
    ) {

        ctx.beginPath();

        ctx.moveTo(
            pantallaX -
            tamaño * 4,
            pantallaY
        );

        ctx.lineTo(
            pantallaX +
            tamaño * 4,
            pantallaY
        );

        ctx.moveTo(
            pantallaX,
            pantallaY -
            tamaño * 4
        );

        ctx.lineTo(
            pantallaX,
            pantallaY +
            tamaño * 4
        );

        ctx.strokeStyle =
            `rgba(
                255,
                225,
                245,
                ${alpha * 0.35}
            )`;

        ctx.stroke();
    }
}


/* =====================================================
   CREAR CORAZÓN DE ESTRELLAS
===================================================== */

function crearCorazonDeEstrellas() {

    estrellasCorazon.length = 0;


    /*
       Fórmula matemática de corazón.

       Generamos muchísimos puntos alrededor
       del corazón y seleccionamos estrellas.
    */

    const cantidad = 650;

    const escala =
        Math.min(
            width,
            height
        ) * 0.018;


    for (
        let i = 0;
        i < cantidad;
        i++
    ) {

        const t =
            Math.random() *
            Math.PI *
            2;


        /*
           Ecuación clásica del corazón:
           x = 16 sin³(t)
           y = 13 cos(t)
              - 5 cos(2t)
              - 2 cos(3t)
              - cos(4t)
        */

        let x =
            16 *
            Math.pow(
                Math.sin(t),
                3
            );


        let y =
            13 *
            Math.cos(t) -
            5 *
            Math.cos(2 * t) -
            2 *
            Math.cos(3 * t) -
            Math.cos(4 * t);


        /*
           Un pequeño grosor para que
           el corazón parezca formado
           realmente por estrellas.
        */

        x +=
            aleatorio(
                -0.5,
                0.5
            );

        y +=
            aleatorio(
                -0.5,
                0.5
            );


        estrellasCorazon.push({

            x:
                centroX +
                x * escala,

            y:
                centroY -
                y * escala,

            tamaño:
                aleatorio(
                    0.7,
                    2.4
                ),

            brillo:
                aleatorio(
                    0.5,
                    1
                ),

            fase:
                Math.random() *
                Math.PI *
                2
        });
    }
}


/* =====================================================
   DIBUJAR CORAZÓN FINAL
===================================================== */

function dibujarCorazonFinal(t) {

    if (
        !mostrandoCorazonFinal
    ) {
        return;
    }


    /*
       El corazón aparece poco a poco.
    */

    progresoCorazon =
        Math.min(
            progresoCorazon +
            0.0035,
            1
        );


    const cantidadVisible =
        Math.floor(
            estrellasCorazon.length *
            progresoCorazon
        );


    for (
        let i = 0;
        i < cantidadVisible;
        i++
    ) {

        const estrella =
            estrellasCorazon[i];


        const pulso =
            Math.sin(
                t * 0.003 +
                estrella.fase
            );


        const alpha =
            0.55 +
            pulso * 0.25;


        ctx.beginPath();

        ctx.arc(
            estrella.x,
            estrella.y,
            estrella.tamaño,
            0,
            Math.PI * 2
        );


        ctx.fillStyle =
            `rgba(
                255,
                ${185 + Math.floor(pulso * 20)},
                225,
                ${alpha}
            )`;


        ctx.shadowBlur = 12;

        ctx.shadowColor =
            'rgba(255,120,200,.9)';

        ctx.fill();

        ctx.shadowBlur = 0;
    }


    /*
       Resplandor detrás del corazón.
    */

    const radio =
        150 +
        progresoCorazon *
        80;


    const gradiente =
        ctx.createRadialGradient(
            centroX,
            centroY,
            0,
            centroX,
            centroY,
            radio
        );


    gradiente.addColorStop(
        0,
        `rgba(
            255,
            160,
            220,
            ${0.08 * progresoCorazon}
        )`
    );


    gradiente.addColorStop(
        1,
        'rgba(255,100,200,0)'
    );


    ctx.fillStyle =
        gradiente;


    ctx.beginPath();

    ctx.arc(
        centroX,
        centroY,
        radio,
        0,
        Math.PI * 2
    );

    ctx.fill();


    /*
       M&B aparece en el centro.
    */

    if (
        progresoCorazon > 0.75
    ) {

        const opacidad =
            Math.min(
                1,
                (
                    progresoCorazon -
                    0.75
                ) * 4
            );


        ctx.save();

        ctx.textAlign =
            'center';

        ctx.textBaseline =
            'middle';


        ctx.font =
            `300 ${
                Math.min(
                    58,
                    width * 0.08
                )
            }px Georgia`;


        ctx.fillStyle =
            `rgba(
                255,
                255,
                255,
                ${opacidad}
            )`;


        ctx.shadowBlur = 25;

        ctx.shadowColor =
            'rgba(255,130,200,.9)';


        ctx.fillText(
            'M&B',
            centroX,
            centroY + 8
        );


        ctx.restore();
    }
}


/* =====================================================
   ANIMACIÓN
===================================================== */

function animar(t) {

    const dt =
        Math.min(
            40,
            t - ultimaFrame
        );

    ultimaFrame = t;


    if (viajeActivo) {

        tiempoViaje += dt;
    }


    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    dibujarEstrellas(t);

    dibujarNucleo();


    /*
       Durante la historia siguen apareciendo
       las partículas de la galaxia.
    */

    if (!mostrandoCorazonFinal) {

        particulas.forEach(
            p =>
                dibujarParticula(
                    p,
                    t
                )
        );
    }


    /*
       Cuando termina la historia,
       aparece el corazón de estrellas.
    */

    dibujarCorazonFinal(t);


    requestAnimationFrame(
        animar
    );
}


/* =====================================================
   SONIDO
===================================================== */

function sonidoSuave() {

    try {

        audioContext ||=
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();


        const now =
            audioContext.currentTime;


        const osc =
            audioContext.createOscillator();


        const gain =
            audioContext.createGain();


        osc.type =
            'sine';


        osc.frequency.setValueAtTime(
            392,
            now
        );


        osc.frequency.exponentialRampToValueAtTime(
            659,
            now + 0.9
        );


        gain.gain.setValueAtTime(
            0.0001,
            now
        );


        gain.gain.exponentialRampToValueAtTime(
            0.045,
            now + 0.08
        );


        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 1.1
        );


        osc.connect(gain);

        gain.connect(
            audioContext.destination
        );


        osc.start(now);

        osc.stop(
            now + 1.15
        );

    } catch (_) {}
}


/* =====================================================
   MOSTRAR FRASE
===================================================== */

function mostrarFrase(texto) {

    frasePrincipal.classList.remove(
        'visible'
    );


    setTimeout(() => {

        frasePrincipal.textContent =
            texto;


        frasePrincipal.classList.add(
            'visible'
        );

    }, 800);
}


/* =====================================================
   ESPERAR
===================================================== */

function esperar(ms) {

    return new Promise(
        resolve =>
            setTimeout(
                resolve,
                ms
            )
    );
}


/* =====================================================
   MOSTRAR TODA LA HISTORIA
===================================================== */

async function reproducirHistoria() {

    for (
        let i = 0;
        i < frases.length;
        i++
    ) {

        if (!viajeActivo) {
            return;
        }


        const frase =
            frases[i];


        mostrarFrase(
            frase
        );


        contador.textContent =
            `NUESTRO UNIVERSO • ${i + 1} / ${frases.length}`;


        /*
           Calculamos automáticamente cuánto
           tiempo necesita cada frase.
        */

        const duracion =
            calcularTiempoFrase(
                frase
            );


        await esperar(
            duracion
        );


        if (!viajeActivo) {
            return;
        }


        /*
           La última frase termina
           y comienza el corazón.
        */

        if (
            i ===
            frases.length - 1
        ) {

            await terminarHistoria();
        }
    }
}


/* =====================================================
   FINAL DE LA HISTORIA
===================================================== */

async function terminarHistoria() {

    /*
       Desaparece lentamente la última frase.
    */

    frasePrincipal.classList.remove(
        'visible'
    );


    contador.textContent =
        'Y ESTA ES SOLO UNA PARTE DE NUESTRA HISTORIA';


    await esperar(
        1800
    );


    /*
       Preparamos el corazón.
    */

    crearCorazonDeEstrellas();


    progresoCorazon = 0;

    mostrandoCorazonFinal = true;

    tiempoFinal = 0;


    /*
       Ocultamos el corazón HTML que
       estaba en medio de la experiencia.
    */

    corazon.classList.remove(
        'visible'
    );


    /*
       El texto final ahora será M&B.
    */

    fraseFinal.textContent =
        '03/07';


    fraseFinal.classList.remove(
        'visible'
    );


    /*
       Esperamos a que el corazón
       se forme completamente.
    */

    await esperar(
        6500
    );


    if (!viajeActivo) {
        return;
    }


    /*
       Mensaje final.
    */

    fraseFinal.classList.add(
        'visible'
    );


    volver.classList.add(
        'visible'
    );


    contador.textContent =
        'NUESTRO UNIVERSO RECIÉN COMIENZA';
}


/* =====================================================
   INICIAR VIAJE
===================================================== */

function iniciarViaje() {

    if (viajeActivo) {
        return;
    }


    viajeActivo = true;

    mostrandoCorazonFinal = false;

    progresoCorazon = 0;

    tiempoViaje = 0;


    universo.classList.add(
        'explorando'
    );


    sonidoSuave();


    fraseFinal.classList.remove(
        'visible'
    );


    volver.classList.remove(
        'visible'
    );


    corazon.classList.remove(
        'visible'
    );


    reproducirHistoria();
}


/* =====================================================
   REINICIAR
===================================================== */

function reiniciar() {

    viajeActivo = false;

    mostrandoCorazonFinal = false;

    progresoCorazon = 0;

    tiempoViaje = 0;


    universo.classList.remove(
        'explorando'
    );


    frasePrincipal.classList.remove(
        'visible'
    );


    fraseFinal.classList.remove(
        'visible'
    );


    corazon.classList.remove(
        'visible'
    );


    volver.classList.remove(
        'visible'
    );


    contador.textContent =
        'ACERCÁNDONOS...';


    setTimeout(() => {

        frasePrincipal.textContent =
            '';

    }, 800);
}


/* =====================================================
   MOUSE
===================================================== */

window.addEventListener(
    'mousemove',
    e => {

        mouse.x =
            e.clientX;

        mouse.y =
            e.clientY;
    }
);


window.addEventListener(
    'mouseleave',
    () => {

        mouse.x = null;

        mouse.y = null;
    }
);


/* =====================================================
   EVENTOS
===================================================== */

window.addEventListener(
    'resize',
    () => {

        ajustarCanvas();

        /*
           Si el corazón ya está visible,
           lo reconstruimos para que se adapte
           al nuevo tamaño de pantalla.
        */

        if (
            mostrandoCorazonFinal
        ) {

            crearCorazonDeEstrellas();
        }
    }
);


explorar.addEventListener(
    'click',
    iniciarViaje
);


volver.addEventListener(
    'click',
    reiniciar
);


/* =====================================================
   INICIAR
===================================================== */

ajustarCanvas();

crearUniverso();

requestAnimationFrame(
    animar
);