import * as THREE from 'three';

export function createDroneModel(): THREE.Group {
    const droneGroup = new THREE.Group();

    // Materials
    const bodyMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x222222, 
        roughness: 0.5, 
        metalness: 0.8 
    });
    const armMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x333333, 
        roughness: 0.7, 
        metalness: 0.5 
    });
    const rotorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x111111, 
        roughness: 0.3, 
        metalness: 0.9 
    });
    const lightMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 }); // Green navigation light
    const redLightMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // Red navigation light

    // 1. Central Body
    const bodyGeo = new THREE.BoxGeometry(1, 0.4, 1.5);
    const body = new THREE.Mesh(bodyGeo, bodyMaterial);
    body.castShadow = true;
    droneGroup.add(body);

    // 2. Arms (X-Configuration)
    const armLength = 2.5;
    const armThickness = 0.15;
    const armGeo = new THREE.CylinderGeometry(armThickness, armThickness, armLength, 16);
    armGeo.rotateZ(Math.PI / 2); // Lay flat
    
    // Front Left & Back Right
    const arm1 = new THREE.Mesh(armGeo, armMaterial);
    arm1.rotation.y = Math.PI / 4;
    body.add(arm1);

    // Front Right & Back Left
    const arm2 = new THREE.Mesh(armGeo, armMaterial);
    arm2.rotation.y = -Math.PI / 4;
    body.add(arm2);

    // 3. Propellers / Rotors
    const createRotor = (x: number, z: number, isCW: boolean) => {
        const motorHeight = 0.2;
        const motorGeo = new THREE.CylinderGeometry(0.15, 0.15, motorHeight, 16);
        const motor = new THREE.Mesh(motorGeo, bodyMaterial);
        motor.position.set(x, 0.1, z);
        
        const bladeGeo = new THREE.BoxGeometry(1.8, 0.02, 0.15);
        const blade = new THREE.Mesh(bladeGeo, rotorMaterial);
        blade.position.y = motorHeight / 2;
        
        // Add a simple animation helper property
        blade.userData = { rotationalSpeed: isCW ? 20 : -20 };

        motor.add(blade);
        return motor;
    };

    const attachPoint = (Math.cos(Math.PI/4) * armLength/2);
    
    // FL (Front Left)
    const rotorFL = createRotor(-attachPoint, -attachPoint, true);
    droneGroup.add(rotorFL);

    // FR (Front Right)
    const rotorFR = createRotor(attachPoint, -attachPoint, false);
    droneGroup.add(rotorFR);

    // BL (Back Left)
    const rotorBL = createRotor(-attachPoint, attachPoint, false);
    droneGroup.add(rotorBL);

    // BR (Back Right)
    const rotorBR = createRotor(attachPoint, attachPoint, true);
    droneGroup.add(rotorBR);

    // 4. Camera Gimbal (Front)
    const gimbalBaseGeo = new THREE.SphereGeometry(0.3, 16, 16);
    const gimbalBase = new THREE.Mesh(gimbalBaseGeo, new THREE.MeshStandardMaterial({ color: 0x111111 }));
    gimbalBase.position.set(0, -0.3, -0.6);
    droneGroup.add(gimbalBase);
    
    const lensGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 16);
    lensGeo.rotateX(Math.PI / 2);
    const lens = new THREE.Mesh(lensGeo, new THREE.MeshStandardMaterial({ color: 0x000000, metalness: 1.0, roughness: 0.0 }));
    lens.position.z = -0.2;
    gimbalBase.add(lens);

    // 5. Lights
    const leftLight = new THREE.Mesh(new THREE.SphereGeometry(0.05), redLightMaterial);
    leftLight.position.set(-0.6, 0, -0.6);
    droneGroup.add(leftLight);

    const rightLight = new THREE.Mesh(new THREE.SphereGeometry(0.05), lightMaterial);
    rightLight.position.set(0.6, 0, -0.6);
    droneGroup.add(rightLight);

    return droneGroup;
}
