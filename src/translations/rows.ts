import type {Lang} from '../languages.ts'

export type Additional = Exclude<Lang, 'en'|'hi'|'bn'>
export type Dictionary = Record<string,Record<string,string>>

// Each group has one key row and one parallel row per language. Reject missing
// entries at load time instead of shifting translations into adjacent columns.
export function section(target:Dictionary, source:string, rows:Record<Additional,string>) {
  const keys = source.split('|')
  for (const key of keys) {
    if (Object.hasOwn(target,key)) throw new Error('Duplicate translation key: '+key)
    target[key]={}
  }
  for (const [code,row] of Object.entries(rows)) {
    const cells=row.split('|')
    if (cells.length!==keys.length || cells.some(cell=>!cell.trim())) {
      throw new Error('Check '+code+' translations starting at '+keys[0]+' ('+cells.length+'/'+keys.length+')')
    }
    keys.forEach((key,index)=>{target[key][code]=cells[index]})
  }
}
