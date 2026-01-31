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
    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;


        this.raycaster.setFromCamera(this.mouse, this.camera.instance);
        const hit = this.raycaster
        .intersectObjects(this.scene.children, true)
        .find(i => i.object.userData?.province);


        if (this.hoveredProvince) this.hoveredProvince.hover(false);


        if (hit) {
        this.hoveredProvince = hit.object.userData.province;
        this.hoveredProvince.hover(true);
        this.ui.updateProvince(this.hoveredProvince);
        } else {
        this.hoveredProvince = null;
        this.ui.clear();
        }
    }

    onClick(event) {
        if (!this.hoveredProvince) return;
        if (this.selectedProvince) this.selectedProvince.deselect();
        this.selectedProvince = this.hoveredProvince;
        this.selectedProvince.select();
    }
}