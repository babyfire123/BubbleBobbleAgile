//Cargamos el Intellisense
/// <reference path="./types/phaser.d.ts" />

//Importamos la configuración del motor
import {buildConfig} from './core/config.js';
//Importamos las escenas
import { Stage1 } from './scenes/Stage1.js';
import { Level1 } from './scenes/Level1.js';

const game = new Phaser.Game(
    buildConfig({
        scenes:[
            //Boot, //Escena de precarga
            //Menu,
            Stage1, //Nivel 1 de Bubble Bobble (assets/Maps/Map1.json). La PRIMERA escena es la que arranca
            Level1 //Nivel del tutorial: sigue registrada pero ya no arranca (this.scene.start('Level1') para ir)
            //Hud   //lanzar en paralelo la escena de UI
        ]
    })
);
