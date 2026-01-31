import * as THREE from 'three';
import { Renderer } from './Renderer.js';
import { Camera } from './Camera.js';
import { Input } from './Input.js';
import { MapLoader } from '../map/MapLoader.js';
import { UIManager } from '../ui/UIManager.js';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

class Engine {
    constructor() {
        this.renderer = new Renderer();
        this.scene = new THREE.Scene();
        this.camera = new Camera();
        this.ui = new UIManager();
        
        // Detect canvas for OrbitControls
        const canvas = this.renderer.instance ? this.renderer.instance.domElement : this.renderer.renderer.domElement;
        this.input = new Input(this.camera.instance, canvas);

        // Interaction Properties
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredRegion = null;

        // Label Renderer Setup
        this.labelRenderer = new CSS2DRenderer();
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
        this.labelRenderer.domElement.style.position = 'absolute';
        this.labelRenderer.domElement.style.top = '0px';
        this.labelRenderer.domElement.style.pointerEvents = 'none'; 
        document.body.appendChild(this.labelRenderer.domElement);

        this.init();
    }

    async init() {
        const sun = new THREE.DirectionalLight(0xffffff, 1.2);
        sun.position.set(10, 50, 10);
        this.scene.add(sun);
        this.scene.add(new THREE.AmbientLight(0x404040, 0.8));

        this.mapLoader = new MapLoader(this.scene);
        await this.mapLoader.load();

        window.addEventListener('resize', () => {
            this.renderer.onWindowResize(this.camera.instance);
            this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        window.addEventListener('mousemove', (event) => this.onMouseMove(event));
        this.start();
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, this.camera.instance);
        const intersects = this.raycaster.intersectObjects(this.scene.children);

        if (this.hoveredRegion) {
            this.hoveredRegion.object.material.color.set(0x228822);
        }

        if (intersects.length > 0) {
            this.hoveredRegion = intersects[0];
            this.hoveredRegion.object.material.color.set(0x44aa44);
        } else {
            this.hoveredRegion = null;
        }
    }

    start() {
        const animate = () => {
            requestAnimationFrame(animate);

            if (this.input) {
                this.input.update(); // Handles WASD target panning
            }

            this.renderer.render(this.scene, this.camera.instance);
            // This is now inside the scope!
            this.labelRenderer.render(this.scene, this.camera.instance);
        };
        animate();
    }
}

new Engine();