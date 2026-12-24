// Store the existing snapshot format. Serialize only changed conversations at flush time.
const cache = new WeakMap()
function conversationJSON(chat) {
  if(!cache.has(chat)) {
    cache.set(chat, JSON.stringify(chat,function(key,value){ return key==='dataUrl' && this.image ? undefined : value }))
  }
  return cache.get(chat)
}
export function serializeHistory({state,version}) {
  const {conversations,...meta}=state
  return '{"state":{"conversations":['+conversations.map(conversationJSON).join(',')+'],'+
    JSON.stringify(meta).slice(1)+',"version":'+version+'}'
}
