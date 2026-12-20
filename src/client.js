window.__ModuleLoader__.load({
  id:'dsh-praise-token',
  factory(require){
    const {createElement:h,Fragment,useEffect,useRef}=require('react')
    const preview=false
    const asset=name=>'api/dsh-praise-token.'+name+'?v=4'
    /* shared */
    function Switcher({home}) {
      const ref=useRef(null)
      useEffect(()=>controls(ref.current),[])
      return h('span',{ref,className:home?'pt-star-home':'pt-star'})
    }
    function Frame({hero,children}){
      const ref=useRef(null)
      useEffect(()=>mount(ref.current,hero),[hero])
      return h(Fragment,null,
        h('div',{ref,'aria-hidden':true,className:'pt-night '+(hero?'pt-home':'pt-working')}),
        children,hero?h(Switcher,{home:true}):null)
    }
    return {
      inject:['slots'],
      apply(ctx){
        ctx.effect(()=>{
          const style=document.createElement('style')
          style.textContent=/* css */''
          document.head.append(style)
          return ()=>style.remove()
        },'praise-token styles')
        for(const [name,component] of [['conversation.hero.frame',Frame],['conversation.session.header.utilities',Switcher]]){
          ctx.slots.inject(name,()=>ctx.slots.register({name,id:'dsh-praise-token',order:5},component))
        }
      }
    }
  }
})
