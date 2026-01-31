export class Province {
constructor(mesh, data) {
    this.mesh = mesh;
    this.name = data.name;
    this.population = data.population;
    this.economy = data.economy;
    this.loyalty = data.loyalty;


    this.baseColor = mesh.material.color.clone();
    this.selected = false;  
}


hover(on) {
    if (this.selected) return;
        this.mesh.material.color.set(on ? 0x55bb55 : this.baseColor);
}


select() {
    this.selected = true;
    this.mesh.material.color.set(0x66ff66);
}


deselect() {
        this.selected = false;
        this.mesh.material.color.copy(this.baseColor);  
    }
}