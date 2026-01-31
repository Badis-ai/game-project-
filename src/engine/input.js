import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class Input {
    constructor(camera, canvas) {
        this.camera = camera;
        this.canvas = canvas;
        this.keys = new Set();
        
        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true; 
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false; 
        this.controls.maxPolarAngle = Math.PI / 2.1; 

        this.init();
    }

    init() {
        window.addEventListener('keydown', (e) => this.keys.add(e.code));
        window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    }

    update() {
        this.controls.update(); 

        const moveSpeed = 1.0 * (this.camera.position.y / 100);
        
        // Panning the target with WASD
        if (this.keys.has('KeyW')) this.controls.target.z -= moveSpeed;
        if (this.keys.has('KeyS')) this.controls.target.z += moveSpeed;
        if (this.keys.has('KeyA')) this.controls.target.x -= moveSpeed;
        if (this.keys.has('KeyD')) this.controls.target.x += moveSpeed;
    }
}