/* Доставка назначенных заказов с сайта в список заказов менеджера */
setInterval(function(){
  if(ADM||!SES||!U||window.__loaded!==U||!navigator.onLine||locked()||admRO())return;
  rpc("app_site_orders_inbox",{p_token:SES.token}).then(function(rows){
    var ack=[],add=[];
    (rows||[]).forEach(function(r){
      var id="site-"+r.id;
      if(O.some(function(o){return o.id===id})){if(!DIRTY.orders)ack.push(r.id);return}
      var d=r.data,types=parse(S.types).concat(parse(DEF.types)),feats=parse(S.feats).concat(parse(DEF.feats));
      function price(list,n){var x=list.filter(function(i){return i.n===n})[0];return x?x.p:0}
      var o={id:id,created:Date.parse(r.created_at),status:0,disc:0,cost:0,prepay:0,notes:"Заказ с сайта VELTRIX",
        client:d.client,contact:d.contact,site:d.site,typeName:d.typeName,typePrice:price(types,d.typeName),pages:d.pages||1,
        feats:(d.feats||[]).map(function(n){return{n:n,p:price(feats,n)}}),urgent:!!d.urgent,
        old:d.old,domain:d.domain,tech:d.tech,refs:d.refs,content:d.content,wishes:d.wishes,style:d.style,deadline:d.deadline};
      o.total=calc(o).total;add.push(o);
    });
    if(add.length){O=O.concat(add);sv("orders",O);toast("Новый заказ с сайта: "+add.length);
      if(!location.hash||location.hash==="#list")route()}
    if(ack.length)rpc("app_site_orders_ack",{p_token:SES.token,p_ids:ack}).catch(function(){});
  }).catch(function(){});
},15000);
