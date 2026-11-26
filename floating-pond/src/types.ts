export interface Petal { id: number; x: number; y: number; vx: number; vy: number; angle: number; size: number; tone: number; age: number }
export interface Ripple { x: number; y: number; radius: number; previous: number; max: number; power: number; hit: Set<number> }
export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number }
export interface Save { version: 1; total: number; unlocked: number[]; enabled: number[]; sound: boolean; volume: number; reduced: boolean }
export interface Point { x: number; y: number }
