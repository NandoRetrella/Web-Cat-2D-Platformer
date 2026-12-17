"use strict"
// Pegando os elementos HTML
let jogo = document.getElementById("jogo");

let plataformas = [];

class Sprite{
    constructor(archive_path, w, h, frames_total, img_speed){
        
        this.archive_path = archive_path;

        this.width = w;
        this.height = h;

        this.frames_total = frames_total;
        this.img_index = 0
        this.img_speed = img_speed;

        this.next_frame = (element)=>{
            this.img_index += this.img_speed;
            if(this.img_index >= this.frames_total) this.img_index = 0;

            let frame = Math.floor(this.img_index)
            
            element.style.backgroundImage = `url("${this.archive_path}")`;
            element.style.backgroundPosition = `-${frame * this.width}px 0px`;
            element.style.backgroundSize = `${this.frames_total * this.width}px ${this.height}px`;
            element.style.backgroundRepeat = "no-repeat";
        }
    }
}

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
        
        this.draw_text = (text, x, y, scale)=>{
            let myDiv = document.getElementById(this.id);

            myDiv.innerHTML = text;
            newDiv.style.left = x+"px";
            newDiv.style.top  = y+"px";
            newDiv.style.fontSize = scale+"rem";
        }
    }
}

class Obj{
    constructor(htmlClass, x, y){

        this.id = "obj" + 100000 * Math.random();

        this.x = x;
        this.y = y;
        this.xscale = 1;
        this.yscale = 1;

        this.largura = 160;
        this.altura = 40;
        this.collision_mask = [this.largura/2, this.altura/2 - this.altura/8]
        
        // Criando elemento HTML
        this.element = document.createElement("div");

        // Adicionando ele ao HTML
        jogo.appendChild(this.element);

        this.element.className = htmlClass;
        this.element.id = this.id;
        this.element.style.left = x+"px";
        this.element.style.top  = y+"px";

        this.collision = (obj, x, y)=>{

            let thisCentroX = this.x + this.largura/2;
            let objCentroX = obj.x + obj.largura/2;

            let thisCentroY = this.y + this.altura/2;
            let objCentroY = obj.y + obj.altura/2;
            
            let colX = Math.abs(objCentroX - (thisCentroX - x)) < obj.collision_mask[0] + this.collision_mask[0];
            let colY = Math.abs(objCentroY - (thisCentroY - y)) < obj.collision_mask[1] + this.collision_mask[1];

            return colX && colY;
        };

        this.set_platform_scales = (width, height) =>{
            this.largura = width;
            this.altura = height;
            this.collision_mask = [width/2, height/2 - height/8];

            let element = document.getElementById(this.id);
            element.style.width = this.largura + "px"
            element.style.height = this.altura + "px"
        }
    }
}

// Sprite do pug
const spr_pug = new Sprite("Sprites/Player/Inimigo_Pug.png", 76, 64, 2, 0.05);

class Inimigo extends Obj{
    constructor(htmlClass, x, y){
        super(htmlClass, x, y)

        this.sprite_index = spr_pug;

        this.largura = 76;
        this.altura = 64;
        this.collision_mask = [this.largura/2, this.altura/2]

        this.vveloc = 0;
        this.hveloc = 3;

        this.movimento = ()=>{

            this.sprite_index.next_frame(this.element);

            let pulo = false;
            
            if(plataformas.some(plat => plat.collision(this, this.hveloc, 0))){
                this.hveloc *= -1;
            }

            this.x += this.hveloc; 

            // Movimentação Vertical
            let noChao = plataformas.some(plat => plat.collision(this, 0, 1));
            
            if(noChao){
                this.vveloc = 0;

                if(pulo){ 
                    this.vveloc = -5;
                }
            }
            else{
                this.vveloc += 0.2;
            }

            if(plataformas.some(plat => plat.collision(this, 0, this.vveloc))){
                while(!plataformas.some(plat => plat.collision(this, 0, Math.sign(this.vveloc)))){
                    this.y += Math.sign(this.vveloc)
                }; 

                this.vveloc = 0;
                
            }
            
            this.y += this.vveloc;

            this.xscale = `scaleX(${Math.sign(-this.hveloc)})`;
            this.element.style.transform = this.xscale;

            this.element.style.left = this.x + "px";
            this.element.style.top = this.y + "px";

            this.element.style.width = this.largura + "px";
            this.element.style.height = this.altura + "px";

            // Animação do Inimigo
            this.sprite_index.next_frame(this.element);
        }
    }
}

let spr_player_correndo = new Sprite("Sprites/Player/Player_Corre.png", 64, 64, 4, 0.1);
let spr_player_parado = new Sprite("Sprites/Player/Player_Parado.png", 64, 64, 1, 0.1);
let spr_player_pulo = new Sprite("Sprites/Player/Player_Pulo.png", 64, 64, 1, 0.1);
let spr_player_caindo = new Sprite("Sprites/Player/Player_Caindo.png", 64, 64, 1, 0.1);

class Player extends Obj{
    constructor(htmlClass, x, y){
        super(htmlClass, x, y);

        this.element = document.getElementById("jogador");
        this.sprite_index = spr_player_correndo;
        this.largura = 64;
        this.altura = 64;
        this.collision_mask = [16, 32];
        this.veloc = 4;
        this.vveloc = 0;
        this.hveloc = 0;
    }

    movimento(){

        let left  = (keyboard_check("KeyA")) ? 1 : 0;
        let right = (keyboard_check("KeyD")) ? 1 : 0;
        let lado = (right-left);

        // Movimentação Lateral
        this.hveloc = lado * this.veloc;

        if(plataformas.some(plat => plat.collision(this, this.hveloc, 0))){
            while(!plataformas.some(plat => plat.collision(this, Math.sign(this.hveloc), 0))){
                this.x += Math.sign(this.hveloc);
            };
            this.hveloc = 0;
        }

        this.x += this.hveloc; 

        // Movimentação Vertical
        let noChao = plataformas.some(plat => plat.collision(this, 0, 1));

        if(noChao){
            this.vveloc = 0;

            if(keyboard_check("Space")){
                this.vveloc = -6;
            }
        }
        else{
            this.vveloc += 0.2;
        }

        if(plataformas.some(plat => plat.collision(this, 0, this.vveloc))){
            while(!plataformas.some(plat => plat.collision(this, 0, Math.sign(this.vveloc)))){
                this.y += Math.sign(this.vveloc);
            }; 

            this.vveloc = 0;
        }

        this.y += this.vveloc;

        // Animações e Transformações Visuais do Player
        if(this.vveloc != 0){
            this.sprite_index = (this.vveloc >= 0) ? spr_player_caindo : spr_player_pulo;
        }
        else{
            this.sprite_index = (lado == 0) ? spr_player_parado : spr_player_correndo;
        }
        
        if(this.hveloc != 0){
            this.xscale = `scaleX(${Math.sign(this.hveloc)})`;
            this.element.style.transform = this.xscale;
        }

        // Atualizando posição visual
        this.element.style.left = this.x + "px";
        this.element.style.top = this.y + "px";
    }
}

const player = new Player("jogador", 150, 0);

const objCam = {
    X: 0,
    Y: 0,
    elements: [
        document.getElementsByClassName("geral"),
        document.getElementsByClassName("plataforma")
    ],
    objetos: [chao, player],
    moverX: (lado)=>{
        objCam.X -= lado;
        if(objCam.X >= 210){
            for(let obj of objCam.objetos){
                obj.x += lado;
                let id = document.getElementById(obj.id)
                id.style.left = obj.x + "px";
            }
        }
        
    }
}

// Array que guardará as teclas.
let teclas = {};
let keyPressed = {};

// Ao pressionar as teclas, pega o código dela pra pegar a posição do array;
document.addEventListener("keydown", function(event) {
    if(!teclas[event.code]) keyPressed[event.code] = true;
    teclas[event.code] = true;
});

// Ao pressionar as teclas, pega o código dela pra pegar a posição do array;
document.addEventListener("keyup", function(event){teclas[event.code] = false;});

const keyboard_check = (botao) => teclas[botao];

const keyboard_check_pressed = (botao) =>{
    if(keyPressed[botao]){
        keyPressed[botao] = false;
        return true;
    }
    return false;
}

const instance_create = (x, y, obj)=>{
    let objNovo = new Obj(obj, x, y)
    plataformas.push(objNovo);
    objCam.objetos.push(objNovo);

    return objNovo;
}

// ------- INIMIGOS
const inimigo = new Inimigo("inimigo", 200, 100);
objCam.objetos.push(inimigo);

// Criando Plataformas

instance_create(200, 370, "plataforma");
instance_create(370, 350, "plataforma");
instance_create(840, 380, "plataforma");
//instance_create(780, 410, "plataforma");

let objBarreiraInicial = instance_create(-30, 320, "plataforma");
objBarreiraInicial.set_platform_scales(20, 200);
objBarreiraInicial.element.style.backgroundImage = "none";

let grama = instance_create(-20, 420, "plataforma");
grama.set_platform_scales(4000, 40);
grama - this.altura/8

// Texto no canto
//let debugTxt = new Text();

// Atualização do jogo
function atualizar(){

    inimigo.movimento();

    const scale = 2;
    player.element.style.height = 32*scale + "px";
    player.element.style.width  = 32*scale + "px";
    
    if(keyboard_check_pressed("KeyQ")) instance_create(800*Math.random(), 450*Math.random(), "plataforma");
    
    // Movimentação horizontal
    player.movimento();

    // Animação do Jogador
    player.sprite_index.next_frame(player.element);

    objCam.moverX(-player.hveloc);

    // Próximo quadro
    requestAnimationFrame(atualizar);
}

// Iniciar jogo
atualizar();