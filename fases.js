"use strict"

//=============================
// SCRIPT GERADOR DE FASES
//=============================

import {Obj, Player, Inimigo} from "./classes.js";
import { listaPlataformas, listaInimigos, objetos } from "./script.js";

export const gerar_fase = (nivel) => {

    switch(nivel){
        case 1:
            fase_1();
            break;
        default:
            fase_1();
    }
}

const fase_1 = () => {
    //=============================
    // 1. INÍCIO (o que você já tinha)
    //=============================
    gerar_plataforma(-1, 10, 25, 1);
    gerar_plataforma(5, 9, 6);
    gerar_plataforma(20, 9, 19);
    gerar_plataforma(22, 8);
    gerar_plataforma(33, 8);

    gerar_inimigo(300, 200);
    gerar_inimigo(1000, 200);

    //=============================
    // 2. ESCADA
    //=============================
    gerar_plataforma(43, 10, 22, 1);
    gerar_plataforma(48, 9);
    gerar_plataforma(52, 8);
    gerar_plataforma(56, 7, 4);

    //=============================
    // 3. BURACOS
    //=============================
    gerar_plataforma(68, 10, 8, 1);
    gerar_plataforma(79, 10, 8, 1);

    //=============================
    // 4. PLATAFORMAS SOBRE O ABISMO
    //=============================
    gerar_plataforma(89, 9);
    gerar_plataforma(94, 8);
    gerar_plataforma(99, 9);

    //=============================
    // 5. ARENA DOS PUGS
    //=============================
    gerar_plataforma(103, 10, 30, 1);
    gerar_plataforma(108, 9, 1); // parede esquerda
    gerar_plataforma(128, 9, 1); // parede direita
    gerar_plataforma(116, 7, 5);

    gerar_inimigo(4400, 200);
    gerar_inimigo(4900, 200);
    gerar_inimigo(5000, 200);

    //=============================
    // 6. SUBIDA FINAL
    //=============================
    gerar_plataforma(136, 10, 40, 1);
    gerar_plataforma(142, 9, 2);
    gerar_plataforma(146, 8, 2);
    gerar_plataforma(150, 7, 2);

    // BARREIRAS INVISÍVEIS =======
    gerar_plataforma(-1.2, 0, 1, 20, false);
    gerar_plataforma(165, 0, 1, 20, false);
}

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