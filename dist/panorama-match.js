// A missing observation is not evidence that a road feature is absent.
globalThis.RoadExampleMatch=Object.freeze({
 fields:Object.freeze({lanes:'Полосы по направлениям',direction:'Направление движения',crossing:'Пешеходный переход',median:'Разделительная полоса',stripe:'Осевая полоса в разметке',parking:'Размеченная парковка',buffers:'Уширения тротуара разметкой',signal:'Светофорное регулирование',stopLines:'Стоп-линии',island:'Островок',hump:'ИН',t7:'Светофоры Т.7',speedSign:'Ограничение скорости на схеме'}),
 compare(target,observed){
  const rows=Object.entries(globalThis.RoadExampleMatch.fields).map(([field,label])=>({field,label,target:target[field],observed:observed?.[field],status:observed?.[field]===null||observed?.[field]===undefined?'unknown':JSON.stringify(target[field])===JSON.stringify(observed[field])?'match':'different'}));
  return {matches:rows.every(row=>row.status==='match'),rows};
 }
});
