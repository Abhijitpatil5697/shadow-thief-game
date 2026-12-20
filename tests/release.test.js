import {it,expect,vi,afterEach} from 'vitest'
import {load,persist,validate} from '../src/services/StorageService'
import {Run} from '../src/game/systems/Run'
import {levels} from '../src/game/config/levelConfig'
afterEach(()=>vi.unstubAllGlobals())
it('recovers from invalid storage and round trips saved scores',()=>{
 let value='{'
 vi.stubGlobal('localStorage',{getItem:()=>value,setItem:(_,s)=>{value=s}})
 expect(load()).toEqual(validate())
 expect(persist({...load(),coins:19,unlocked:3,records:[30,40]})).toBe(true)
 expect(load()).toMatchObject({coins:19,unlocked:3,records:[30,40,0,0,0]})
 vi.stubGlobal('localStorage',{setItem(){throw new Error('quota')}})
 expect(persist(load())).toBe(false)
})
it.each(levels.map((_,i)=>i+1))('bounds active enemies on stage %i',level=>{
 const r=new Run(level)
 for(let i=0;i<600;i++){
  r.step(.02,new Set(['punch','shield']))
  expect(r.enemies.length).toBeLessThanOrEqual(r.config.limit)
 }
})
