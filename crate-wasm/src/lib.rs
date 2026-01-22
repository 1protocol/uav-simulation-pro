use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize, Clone, Copy)]
pub struct UavState {
    pub x: f64,
    pub y: f64,
    pub z: f64,
    pub roll: f64,
    pub pitch: f64,
    pub yaw: f64,
    pub vx: f64,
    pub vy: f64,
    pub vz: f64,
}

#[wasm_bindgen]
pub struct UavSimulation {
    state: UavState,
    gravity: f64,
}

#[wasm_bindgen]
impl UavSimulation {
    #[wasm_bindgen(constructor)]
    pub fn new() -> UavSimulation {
        UavSimulation {
            state: UavState {
                x: 0.0,
                y: 2.0, // Start mid-air
                z: 0.0,
                roll: 0.0,
                pitch: 0.0,
                yaw: 0.0,
                vx: 0.0,
                vy: 0.0,
                vz: 0.0,
            },
            gravity: -9.81,
        }
    }

    pub fn update(&mut self, dt: f64) {
        // Simple Physics
        // Target 5.0 meters height
        let target_height = 5.0;
        
        // PID Configuration
        let kp = 3.0; // Proportional
        let kd = 2.0; // Derivative (Damping)
        let gravity_comp = 9.81; // Feed-forward
        
        let error = target_height - self.state.y;
        let hover_force = gravity_comp + (error * kp) - (self.state.vy * kd);
        
        let mut final_force = hover_force + self.gravity; 
        
        // Simple ground collision
        if self.state.y <= 0.0 && final_force < 0.0 {
             self.state.y = 0.0;
             self.state.vy = 0.0;
             final_force = 0.0;
        }

        // F = ma (mass = 1)
        let ay = final_force;

        // Integration
        self.state.vy += ay * dt;
        self.state.y += self.state.vy * dt;
        
        // Clamp to ground
        if self.state.y < 0.0 {
            self.state.y = 0.0;
            self.state.vy = 0.0;
        }

        // Bobbing / Noise
        self.state.roll = (dt * 5.0).sin() * 0.02;
    }

    pub fn get_state(&self) -> String {
        serde_json::to_string(&self.state).unwrap()
    }
}

// Keep the old function for backward compatibility if needed, or update it
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UAVPerformance {
    pub max_altitude: u32,
    pub endurance: u32,
    pub max_speed: u32,
}

#[wasm_bindgen]
pub fn get_initial_uav_data() -> String {
    let perf = UAVPerformance {
        max_altitude: 45000,
        endurance: 24,
        max_speed: 200,
    };
    serde_json::to_string(&perf).unwrap()
}
