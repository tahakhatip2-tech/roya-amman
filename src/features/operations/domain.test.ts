import { describe,it,expect } from 'vitest';
import { attendanceAllowed, insideZone, netWeight } from './domain';
const zone={latitude:31.9539,longitude:35.9106,radius_m:500};
describe('Attendance rules',()=>{
 it('requires the location to be inside the assigned 500 metre zone',()=>{expect(insideZone(31.9539,35.9106,zone)).toBe(true);expect(insideZone(31.9739,35.9106,zone)).toBe(false);});
 it('rejects location accuracy greater than 100 metres',()=>{expect(attendanceAllowed(31.9539,35.9106,101,zone)).toBe(false);expect(attendanceAllowed(31.9539,35.9106,100,zone)).toBe(true);});
});
describe('Weighbridge rule',()=>{it('subtracts tare from gross weight',()=>{expect(netWeight(18000,11000)).toBe(7000);expect(()=>netWeight(5000,6000)).toThrow();});});
