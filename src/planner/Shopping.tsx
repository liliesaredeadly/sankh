import { useState, type FormEvent } from 'react'
import { CircleCheck, House, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '../shared'
import { categories, materials, money, newId, normalize, summary, type Category, type Item, type Plan } from './model'
import type { PlanProps } from './index'

export function Checklist({plan, update}:PlanProps) {
  const {t, lang} = useApp()
  const [filter,setFilter] = useState('all')
  const [query,setQuery] = useState('')
  const [adding,setAdding] = useState(false)
  const [name,setName] = useState('')
  const [qty,setQty] = useState('1')
  const {total,done,paid,pending,estimate}=summary(plan)
  const items=materials(plan).filter(item=>
    (filter==='all' || (filter==='ready' ? !!plan.status[item.id] && plan.status[item.id]!=='skip' : !plan.status[item.id])) &&
    Object.values(item.name).some(label=>normalize(label).includes(normalize(query)))
  )
  const bought=t('Purchased','खरीदा','কেনা হয়েছে')
  const home=t('At home','घर पर है','বাড়িতে আছে')
  const custom=t('Add item','सामान जोड़ें','জিনিস যোগ করুন')
  const setStatus=(id:string,value: Plan['status'][string])=>update({status:{...plan.status,[id]:value}})
  const add=(e:FormEvent)=>{
    e.preventDefault()
    if (!name.trim()||!qty.trim()) return
    update({custom:[...plan.custom,{id:newId(),name:name.trim(),quantity:qty.trim()}]})
    setName('')
    setQty('1')
    setQuery('')
    setFilter('all')
    setAdding(false)
  }
  function remove(id:string) {
    const prices = {...plan.prices}
    const status = {...plan.status}
    delete prices[id]
    delete status[id]
    update({custom:plan.custom.filter(x=>x.id!==id),prices,status})
  }
  function row(item:Item) {
    const {id, name, quantity}=item
    const status=plan.status[id]
    const isCustom=plan.custom.some(c=>c.id===id)
    const available=status==='home', skipped=status==='skip'
    const label=name[lang]
    const price=t('Price in rupees','रुपये में कीमत','টাকায় দাম')
    const otherNames=(['en','hi','bn'] as const).filter(k=>k!==lang&&name[k]!==label)
    return <li key={id} className={'pp-item'+(skipped?' pp-skipped':status?' pp-checked':'')}>
      <label>
        <input type="checkbox" disabled={skipped} aria-label={bought+' · '+label} checked={status==='bought'}
          onChange={e=>setStatus(id,e.target.checked?'bought':undefined)}/>
        <span>
          <strong>{label}</strong>
          {!isCustom&&<small>{otherNames.map(k=><span lang={k} key={k}>{name[k]}</span>)}</small>}
        </span>
      </label>
      <span className="pp-qty">{quantity[lang]}</span>
      <button disabled={skipped} className="pp-toggle" aria-pressed={available} aria-label={home+' · '+label} onClick={()=>setStatus(id,available?undefined:'home')}>
        <House size={15}/>{home}
      </button>
      <label className="pp-price">
        ₹<input type="text" inputMode="decimal" aria-label={price+' · '+label} disabled={available||skipped}
          value={available||skipped?'0':plan.prices[id]??''} placeholder={String(item.price)}
          onChange={e=>{
            const value=e.target.value
            if (/^(?:\d{1,7}(?:\.\d{0,2})?)?$/.test(value)) update({prices:{...plan.prices,[id]:value}})
          }}/>
      </label>
      {isCustom && <button className="pp-icon" aria-label={t('Remove','हटाएँ','বাদ দিন')+' '+label} onClick={()=>remove(id)}><Trash2 size={16}/></button>}
      {!isCustom && (item.category==='optional'||item.category==='regional') &&
        <button className="pp-link pp-skip" onClick={()=>setStatus(id,skipped?undefined:'skip')}>
          {skipped?t('Restore item','फिर जोड़ें','ফিরিয়ে আনুন'):t('Skip item','छोड़ें','বাদ দিন')}
        </button>}
    </li>
  }
  return <div className="pp-cart">
    <section className="panel pp-box pp-totals" aria-live="polite">
      <div>
        <span>{t('Items ready','सामान तैयार','প্রস্তুত সামগ্রী')}</span>
        <strong>{done.toLocaleString(lang)} / {total.toLocaleString(lang)}</strong>
        <progress aria-label={t('Items ready','सामान तैयार','প্রস্তুত সামগ্রী')} value={done} max={total}/>
      </div>
      {[[t('Estimated total','अनुमानित कुल','আনুমানিক মোট'),estimate],[bought,paid],[t('Left to buy','बाकी खर्च','বাকি খরচ'),pending]].map(([label,amount])=>
        <div key={label}><span>{label}</span><strong>{money(+amount,lang)}</strong></div>)}
    </section>
    <p className="pp-muted">{t(
      'Tick purchases or choose At home for items you already own. These count as ₹0. Sample prices cover the full quantity and include optional items. Edit them to match local prices.',
      'खरीदे सामान पर टिक लगाएँ। घर पर है चुनने पर कीमत ₹0 होगी। पूरी मात्रा का दाम बदलें। अनुमान में वैकल्पिक चीज़ें शामिल हैं। ये उदाहरण हैं, स्थानीय भाव नहीं।',
      'কেনা হলে টিক দিন। বাড়িতে আছে বাছলে দাম ₹০ ধরা হবে। পুরো পরিমাণের দাম বদলান। আনুমানিক খরচে ঐচ্ছিক সামগ্রীও ধরা হয়েছে। এগুলি নমুনা দাম, স্থানীয় বাজারদর নয়।'
    )}</p>
    <div className="pp-between pp-controls">
      <label className="pp-search">
        <Search size={17}/><input type="search" placeholder={t('Search items','सामान खोजें','সামগ্রী খুঁজুন')} aria-label={t('Search items','सामान खोजें','সামগ্রী খুঁজুন')} value={query} onChange={e=>setQuery(e.target.value)}/>
      </label>
      <div className="pp-pills">
        {[['all',t('All','सभी','সব')],['pending',t('To buy','खरीदना है','কিনতে হবে')],['ready',t('Ready','तैयार','প্রস্তুত')]].map(([key,label])=>
          <button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label}</button>)}
      </div>
      <button className="pp-link" aria-expanded={adding} onClick={()=>setAdding(!adding)}><Plus size={16}/>{custom}</button>
    </div>
    {adding&&<form className="panel pp-box pp-add" onSubmit={add}>
      <label>{t('Item','सामान','সামগ্রী')}<input className="field" required maxLength={70} value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>{t('Quantity','मात्रा','পরিমাণ')}<input className="field" required maxLength={24} value={qty} onChange={e=>setQty(e.target.value)}/></label>
      <button type="submit" disabled={!name.trim()||!qty.trim()} className="btn">{custom}</button>
    </form>}
    {!items.length&&<div className="panel pp-empty">
      <CircleCheck size={26}/>
      <h2>{filter==='pending'&&total===done?t('Everything is ready','सब तैयार है','সব প্রস্তুত'):t('No matching items','कोई सामान नहीं मिला','কিছু পাওয়া যায়নি')}</h2>
      <button className="pp-link" onClick={()=>{setFilter('all');setQuery('')}}>{t('Show all items','सभी सामान देखें','সব সামগ্রী দেখুন')}</button>
    </div>}
    {(Object.keys(categories) as Category[]).map(key=>{
      const group=items.filter(i=>i.category===key)
      return group.length>0&&<section key={key} className="panel pp-category">
        <h2>{categories[key][lang]} <span>{group.length.toLocaleString(lang)}</span></h2>
        <ul>{group.map(row)}</ul>
      </section>
    })}
  </div>
}
