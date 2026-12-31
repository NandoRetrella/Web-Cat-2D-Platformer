"use strict";

//=============================
// SCRIPT DE CLASSES
//=============================

import { keyboard_check, keyboard_check_pressed } from "./script.js";
import { listaPlataformas, listaInimigos, objetos } from "./script.js";
import { game_restart } from "./script.js";

const jogo = document.getElementById("jogo");

//=============================
// CLASSE SPRITE
//=============================
export class Sprite{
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

// SPRITES DO INIMIGO
const spr_pug = new Sprite("Sprites/Player/Inimigo_Pug.png", 76, 64, 2, 0.05);

// SPRITES DO JOGADOR
const spr_player_correndo = new Sprite("Sprites/Player/Player_Corre.png", 64, 64, 4, 0.1);
const spr_player_parado = new Sprite("Sprites/Player/Player_Parado.png", 64, 64, 1, 0.1);
const spr_player_pulo = new Sprite("Sprites/Player/Player_Pulo.png", 64, 64, 1, 0.1);
const spr_player_caindo = new Sprite("Sprites/Player/Player_Caindo.png", 64, 64, 1, 0.1);

// SPRITES DE OBJETOS DO CENÁRIO
export const spr_bandeira = new Sprite("Sprites/Cenario/Bandeira.png", 32, 48, 7, 0.1);

//=============================
// CLASSE OBJ
//=============================
export class Obj{
    constructor(htmlClass, x, y){

        switch(htmlClass){
            case "bandeira":
                this.sprite_index = spr_bandeira;
                break;

            default:
                this.sprite_index = null;
        }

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
        this.collision = (obj, x=0, y=0)=>{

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
                if(jump)this.vveloc = -8;
            }
            else this.vveloc += 0.4;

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
            let index = listaPlataformas.indexOf(this);
            if(index !== -1) listaPlataformas.splice(index, 1);

            index = listaInimigos.indexOf(this);
            if(index !== -1) listaInimigos.splice(index, 1);

            index = objetos.indexOf(this);
            if(index !== -1) objetos.splice(index, 1);
        }
    }
}

//=============================
// CLASSE PLAYER
//=============================
export class Inimigo extends Obj{
    constructor(htmlClass, x, y){
        super(htmlClass, x, y)

        this.sprite_index = spr_pug;

        this.largura = 76;
        this.altura = 64;
        this.collision_mask = [this.largura/2, this.altura/2]

        this.vveloc = 0;
        this.hveloc = 3;

        this.step = ()=>{
            this.movimento(this.hveloc, false);

            if(this.y > 500) this.autoDestroy();
        }
    }
}

//=============================
// CLASSE PLAYER
//=============================
export class Player extends Obj{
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

            for (const ini of [...listaInimigos]){
                if(!this.collision(ini, 0, 0)) continue;

                // caindo e com os pés na parte de cima do pug
                const pisou = this.vveloc > 0 && (this.y + this.altura) - ini.y < 24;

                if(pisou){
                    this.vveloc = -6;
                    ini.autoDestroy();
                } else {
                    game_restart();
                    break;
                }
            }

            if(this.y > 500) game_restart();
            
            this.movimento((right-left) * this.veloc, jump);

            this.visual();
        }
    }
}

//=============================
// CLASSE TEXT
//=============================
export class Text{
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