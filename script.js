"use strict"

//=============================
// SCRIPT PRINCIPAL
//=============================

import { Text, Player, Inimigo, Obj} from "./classes.js";
import { gerar_fase } from "./fases.js";
import { spr_bandeira } from "./classes.js";

//=============================
// LISTAS GERAIS
//=============================
export let listaPlataformas = [];
export let listaInimigos = [];
export let objetos = [];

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

document.addEventListener("keydown", (event) => {
    if(!teclas[event.code]) keyPressed[event.code] = true;
    teclas[event.code] = true;
});

document.addEventListener("keyup", (event) => teclas[event.code] = false);

//=============================
// VERIFICAÇÃO DE TECLAS
//=============================
export const keyboard_check = (botao) => teclas[botao];

export const keyboard_check_pressed = (botao) =>{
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
const lerp = (a, b, t) => a + (b - a) * t;

export const game_restart = () => {
    player.x = 20;
    player.y = 150;
    player.vveloc = 0;

    // Destruindo inimigos e plataformas restantes
    for (const obj of [...listaInimigos, ...listaPlataformas]) obj.autoDestroy();

    // Recriando a fase
    gerar_fase(1);
}

//=============================
// CRIANDO O JOGADOR & INIMIGOS
//=============================
const player = new Player("jogador", 150, 0);
objetos.push(player);

gerar_fase(1);

let camX = Math.max(0, player.x - 360);

//=============================
// ATUALIZAÇÃO DO JOGO
//=============================

const PASSO = 1000 / 60;
let anterior = performance.now(), acumulado = 0;

let pausado = false;

const bandeira_final = new Obj("bandeira", 6028, 240);
objetos.push(bandeira_final);

function atualizar(){

    // Botão de pause, trava o código a seguir se for True
    if(keyboard_check_pressed("Escape")) pausado = !pausado;
    if(pausado) return;

    // Atualização dos Inimigos
    for (const inm of [...listaInimigos]) inm.step();

    // Atualização do Player
    player.step();
    if(keyboard_check_pressed("KeyT")){
        player.x = 5900;
        player.y = 100;
    }

    // Atualização da Bandeira
    bandeira_final.sprite_index.next_frame(bandeira_final);

    // Atalho para reiniciar o jogo
    if(keyboard_check_pressed("KeyR") || player.collision(bandeira_final)) game_restart();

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
