
"use strict"

//=============================
// ELEMENTOS HTML E VARIÁVEIS GLOBAIS
//=============================
let jogo = document.getElementById("jogo");

//=============================
// CLASSE SPRITE
//=============================
class Sprite{
    constructor(archive_path, w, h, frames_total, img_speed){

        this.archive_path = archive_path;

        // pré-carrega a imagem assim que o sprite é criado
        this.imagem = new Image();
        this.imagem.src = archive_path;

        this.width = w;
        this.height = h;

        this.frames_total = frames_total;
        this.img_speed = img_speed;

        // Atualização dos quadros da animação
        this.next_frame = (obj)=>{
            obj.img_index = (obj.img_index + this.img_speed) % this.frames_total;
            const frame = Math.floor(obj.img_index);
            const element = obj.element;

            element.style.backgroundImage = `url("${this.archive_path}")`;
            element.style.backgroundPosition = `-${frame * this.width}px 0px`;
            element.style.backgroundSize = `${this.frames_total * this.width}px ${this.height}px`;
            element.style.backgroundRepeat = "no-repeat";
        }
    }
}


//=============================
// CLASSE TEXT
//=============================
class Text{
    constructor(text, x, y, scale){

        this.id = "txt" + 100000 * Math.random();
        this.x = x;
        this.y = y;
        this.text = text;
        this.scale = scale;

        // Criando elemento HTML
        let newDiv = document.createElement("div");

        // Adicionando ele ao HTML
        jogo.appendChild(newDiv);

        newDiv.id = this.id;
        newDiv.className = "texto";

        newDiv.innerHTML = this.text;
        newDiv.style.left = x+"px";
        newDiv.style.top  = y+"px";
        newDiv.style.fontSize = scale+"rem";

        // Atualização do texto
        this.draw_text = (text, x, y, scale)=>{
            let myDiv = document.getElementById(this.id);

            myDiv.innerHTML = text;
            newDiv.style.left = x+"px";
            newDiv.style.top  = y+"px";
            newDiv.style.fontSize = scale+"rem";
        }
    }
}

//=============================
// CLASSE OBJ
//=============================
class Obj{
    constructor(htmlClass, x, y){

        this.id = "obj" + 100000 * Math.random();

        this.x = x;
        this.y = y;
        this.vveloc = 0;
        this.hveloc = 0;
        this.xscale = 1;
        this.yscale = 1;

        this.largura = 160;
        this.altura = 40;
        this.collision_mask = [this.largura/2, this.altura/2 - this.altura/8]

        this.img_index = 0;

        // Criando elemento HTML
        this.element = document.createElement("div");

        // Adicionando ele ao HTML
        jogo.appendChild(this.element);

        this.element.className = htmlClass;
        this.element.id = this.id;
        this.element.style.left = x+"px";
        this.element.style.top  = y+"px";

        //=============================
        // SISTEMA DE COLISÃO
        //=============================
        this.collision = (obj, x, y)=>{

            let thisCentroX = this.x + this.largura/2;
            let objCentroX = obj.x + obj.largura/2;

            let thisCentroY = this.y + this.altura/2;
            let objCentroY = obj.y + obj.altura/2;

            let colX = Math.abs(objCentroX - (thisCentroX - x)) < obj.collision_mask[0] + this.collision_mask[0];
            let colY = Math.abs(objCentroY - (thisCentroY - y)) < obj.collision_mask[1] + this.collision_mask[1];

            return colX && colY;
        };

        //=============================
        // SCRIPT DE MOVIMENTAÇÃO GENERICO
        //=============================
        this.movimento = (hveloc, jump=false)=>{
            //=============================
            // MOVIMENTAÇÃO E COLISÃO LATERAL
            //=============================

            this.hveloc = hveloc;

            if(listaPlataformas.some(plat => plat.collision(this, this.hveloc, 0))){
                while(!listaPlataformas.some(plat => plat.collision(this, Math.sign(this.hveloc), 0))){
                    this.x += Math.sign(this.hveloc);
                };
                this.hveloc = (this instanceof Player)? 0 : this.hveloc * -1;
            }

            this.x += this.hveloc;

            //=============================
            // MOVIMENTAÇÃO E COLISÃO VERTICAL
            //=============================
            
            // Verifica se pode pular
            let noChao = listaPlataformas.some(plat => plat.collision(this, 0, 1));

            if(noChao){
                this.vveloc = 0;
                if(jump)this.vveloc = -6;
            }
            else this.vveloc += 0.2;

            // Colisão Vertical
            if(listaPlataformas.some(plat => plat.collision(this, 0, this.vveloc))){
                while(!listaPlataformas.some(plat => plat.collision(this, 0, Math.sign(this.vveloc)))){
                    this.y += Math.sign(this.vveloc)
                };

                this.vveloc = 0;
            }

            this.y += this.vveloc;

            // Direção para qual está virado
            if(this.hveloc != 0){
                this.xscale = `scaleX(${Math.sign(this.hveloc)})`;
                this.element.style.transform = this.xscale;
            }

            this.element.style.width = this.largura + "px";
            this.element.style.height = this.altura + "px";

            // Próximo quadro da animação
            this.sprite_index.next_frame(this);
        }

        this.posicao_camera = (camX)=>{
            // Atualizando Posição Visual de acordo com a camera
            this.element.style.left = (this.x - camX) + "px";
            this.element.style.top = this.y + "px";
        }

        this.autoDestroy  = ()=>{
            this.element.remove();

            // Remove a instância dos arrays
            listaPlataformas = listaPlataformas.filter(obj => obj !== this);
            objetos = objetos.filter(obj => obj !== this);
            listaInimigos = listaInimigos.filter(obj => obj !== this);
        }
    }
}


//=============================
// SPRITE DO INIMIGO
//=============================
const spr_pug = new Sprite("Sprites/Player/Inimigo_Pug.png", 76, 64, 2, 0.05);


//=============================
// CLASSE INIMIGO
//=============================
class Inimigo extends Obj{
    constructor(htmlClass, x, y){
        super(htmlClass, x, y)

        this.sprite_index = spr_pug;

        this.largura = 76;
        this.altura = 64;
        this.collision_mask = [this.largura/2, this.altura/2]

        this.vveloc = 0;
        this.hveloc = 3;
    }
}


//=============================
// SPRITES DO JOGADOR
//=============================
let spr_player_correndo = new Sprite("Sprites/Player/Player_Corre.png", 64, 64, 4, 0.1);
let spr_player_parado = new Sprite("Sprites/Player/Player_Parado.png", 64, 64, 1, 0.1);
let spr_player_pulo = new Sprite("Sprites/Player/Player_Pulo.png", 64, 64, 1, 0.1);
let spr_player_caindo = new Sprite("Sprites/Player/Player_Caindo.png", 64, 64, 1, 0.1);


//=============================
// CLASSE PLAYER
//=============================
class Player extends Obj{
    constructor(htmlClass, x, y){
        super(htmlClass, x, y);

        this.element.remove()
        this.element = document.getElementById("jogador");
        this.sprite_index = spr_player_correndo;
        this.largura = 64;
        this.altura = 64;
        this.collision_mask = [16, 32];
        this.veloc = 4;

        this.visual = ()=>{
            //=============================
            // ANIMAÇÕES E TRANSFORMAÇÕES VISUAIS DO PLAYER
            //=============================
            if(this.vveloc != 0) this.sprite_index = (this.vveloc >= 0) ? spr_player_caindo : spr_player_pulo;
            else this.sprite_index = (this.hveloc == 0) ? spr_player_parado : spr_player_correndo;
        }

        this.step = ()=>{

            // Movimentação do jogador
            let left  = (keyboard_check("KeyA")) ? 1 : 0;
            let right = (keyboard_check("KeyD")) ? 1 : 0;
            let jump = keyboard_check("Space")

            const col_inimigo = (listaInimigos.some(inm => this.collision(inm, -inm.hveloc*3, 20)));
            const buraco = (this.y > 500)

            if (col_inimigo || buraco){
                this.x = 30;
                this.y = 100;
            }
            
            for (const ini of listaInimigos){
                const matar_inimigo = ini.collision(this, 0, -this.vveloc*2);

                if(matar_inimigo){
                    this.vveloc = -6;
                    ini.autoDestroy();
                }
            }
            this.movimento((right-left) * this.veloc, jump);

            this.visual();
        }
    }
}

//=============================
// SISTEMA DE TECLADO
//=============================

// Array que guardará as teclas.
let teclas = {};
let keyPressed = {};

//=============================
// EVENTOS KEYDOWN & KEYUP
// Ao pressionar as teclas, pega o código dela pra pegar a posição do array;
//=============================

document.addEventListener("keydown", function(event) {
    if(!teclas[event.code]) keyPressed[event.code] = true;
    teclas[event.code] = true;
});

document.addEventListener("keyup", function(event){
    teclas[event.code] = false;
});

//=============================
// VERIFICAÇÃO DE TECLAS
//=============================
const keyboard_check = (botao) => teclas[botao];

const keyboard_check_pressed = (botao) =>{
    if(keyPressed[botao]){
        keyPressed[botao] = false;
        return true;
    }

    return false;
}

//=============================
// LERP SERVE PARA FAZER UMA TRANSIÇÃO SUAVE DO VALOR 'A' ATÉ O VALOR 'B'
// 'T' É UM VALOR EM PORCENTAGEM, TIPO 0.1, QUE É 10%
//=============================
const lerp = (a, b, t)=> a + (b - a) * t;


//=============================
// CRIAÇÃO DE INSTÂNCIAS
//=============================

const gerar_inimigo = (x, y)=>{
    const inimigo = new Inimigo("inimigo", x, y);
    listaInimigos.push(inimigo);
    objetos.push(inimigo);
}

const gerar_plataforma = (x, y, larScale=3, altScale=1, visivel=true) =>{
            
    const tile = 40;

    const plat = new Obj("plataforma", tile * x, tile * y)
    listaPlataformas.push(plat);
    objetos.push(plat);

    plat.largura = tile * larScale;
    plat.altura = tile * altScale;
    plat.collision_mask = [plat.largura/2, plat.altura/2 - plat.altura/8];

    plat.element.style.width = plat.largura + "px";
    plat.element.style.height = plat.altura + "px";

    if(!visivel) plat.element.style.backgroundImage = "none";
}


//=============================
// LISTAS GERAIS
//=============================
let listaPlataformas = [];
let listaInimigos = [];
let objetos = [];

//=============================
// CRIANDO O JOGADOR & INIMIGOS
//=============================
const player = new Player("jogador", 150, 0);
objetos.push(player);

gerar_inimigo(300, 200);
gerar_inimigo(1000, 200);

let camX = Math.max(0, player.x - 360);

//=============================
// CRIANDO PLATAFORMAS
//=============================
gerar_plataforma(5, 9, 6);
gerar_plataforma(20, 9, 19);
gerar_plataforma(22, 8);
gerar_plataforma(33, 8);

// CHÃO =============================
gerar_plataforma(-1, 10, 25, 1);
gerar_plataforma(43, 10, 75, 1);

// BARREIRAS INVISIVEIS =============
gerar_plataforma(-1.2, 0, 1, 20, false);
gerar_plataforma(100, 0, 1, 20, false);


//=============================
// ATUALIZAÇÃO DO JOGO
//=============================

const PASSO = 1000 / 60;
let anterior = performance.now(), acumulado = 0;

function atualizar(){

    // Atualização dos Inimigos
    for (const inm of listaInimigos) inm.movimento(inm.hveloc, false);

    // Atualização do Player
    player.step();

    
    // Próximo quadro
    //requestAnimationFrame(atualizar);

    // Atualização da camera
    camX = lerp(camX, Math.max(0, player.x - 360), 0.1);
    for (const obj of objetos) obj.posicao_camera(Math.round(camX));
}

function loop(agora){
    acumulado += Math.min(agora - anterior, 100);
    anterior = agora;
    while (acumulado >= PASSO){ atualizar(); acumulado -= PASSO; }
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
