/* Вкладка «Заказы с сайта» в админ-панели */
(function(){
var F=[["client","Имя"],["contact","Контакты"],["site","Название сайта"],["typeName","Тип"],["pages","Страниц"],["feats","Функции"],["urgent","Срочный"],["deadline","Срок"],["old","Старый сайт"],["domain","Домен"],["tech","Технологии"],["refs","Примеры"],["content","Содержание"],["wishes","Пожелания"],["style","Стиль"]];
var sec,users=[];
function fail(x){alert(/already_delivered/.test(x.message)?"Менеджер уже получил этот заказ":/PGRST202|Could not find/.test(x.message)?"Выполните supabase_orders.sql в Supabase":"Ошибка: "+x.message)}
function load(){
  Promise.all([rpc("adm_users",{p_token:TK}),rpc("adm_site_orders",{p_token:TK})]).then(function(a){
    users=a[0]||[];var rows=a[1]||[];
    sec.innerHTML='<button class="btn" data-re>Обновить</button>'+(rows.map(function(r){
      var d=r.data,m=users.filter(function(u){return String(u.pub_id)===r.assigned_to})[0],who=m?(m.name||m.login):r.assigned_to;
      return '<div class="card" style="margin-top:12px" data-id="'+r.id+'"><b>'+esc(d.site)+'</b> · '+new Date(r.created_at).toLocaleString("ru-RU")+
      F.map(function(f){var v=d[f[0]];if(Array.isArray(v))v=v.join(", ");if(v===true)v="Да";return v?'<div style="white-space:pre-wrap;overflow-wrap:anywhere"><span style="color:var(--mut)">'+f[1]+':</span> '+esc(v)+'</div>':""}).join("")+
      (r.delivered_at?'<p>✓ Получил менеджер: '+esc(who)+'</p>':
      '<p>'+(who?"Отправлен: "+esc(who)+" (ещё не получен)":"Не назначен")+'</p><select><option value="">Выберите менеджера</option>'+users.filter(function(u){return u.role!=="new"}).map(function(u){return'<option value="'+esc(u.pub_id)+'">'+esc(u.name||u.login)+'</option>'}).join("")+'</select> <button class="btn" data-send>Отправить</button>')+
      ' <button class="btn" data-del>Удалить</button></div>'}).join("")||'<p>Заказов с сайта пока нет</p>');
  },fail);
}
new MutationObserver(function(){
  var tabs=document.getElementById("tab-msgs");if(!tabs||document.getElementById("tab-site"))return;
  var bar=tabs.parentNode,b=document.createElement("button");b.className="ctab";b.id="tab-site";b.type="button";b.textContent="Заказы с сайта";bar.appendChild(b);
  sec=document.createElement("section");sec.hidden=true;bar.parentNode.appendChild(sec);
  bar.addEventListener("click",function(e){
    var t=e.target.closest(".ctab");if(!t)return;var mine=t===b;sec.hidden=!mine;b.classList.toggle("on",mine);
    if(mine){["users","working","calls","logs","msgs"].forEach(function(k){document.getElementById(k+"-section").hidden=true;document.getElementById("tab-"+k).classList.remove("on")});load()}
  });
  sec.addEventListener("click",function(e){
    var t=e.target.closest("button");if(!t)return;if(t.hasAttribute("data-re"))return load();
    var c=t.closest("[data-id]"),id=+c.dataset.id;
    if(t.hasAttribute("data-send")){var v=c.querySelector("select").value;if(v)rpc("adm_site_order_assign",{p_token:TK,p_id:id,p_pub:v}).then(load,fail)}
    else if(confirm("Удалить заказ?"))rpc("adm_site_order_delete",{p_token:TK,p_id:id}).then(load,fail);
  });
}).observe(document.getElementById("app"),{childList:true});
})();
