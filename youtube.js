// Вставь ссылки между кавычками. Пустая строка сохраняет путь из media.js.
const youtubeLinks = {
 "Cast Away": "https://rutube.ru/video/private/79d0b02b4f61564c9656cb3a5a34fc1a/?p=68MheAFsU5H3fls0MV4Bew",
 "Farewell Train": "https://rutube.ru/video/private/56c3ac99253e316f35376132efe20b20/?p=oPz7Ws98v_5UJ82OFK6cGQ",
 "Julia": "https://rutube.ru/video/private/c2f18d7f97b8d0c39ffc7bc4a69bc972/?p=sob0w6DMsdzeOw09vfC8pg",
 "Luz Del Cielo": "https://rutube.ru/video/private/01ebc788d155ff3a05cdc875b17875e0/?p=XP70v4k7A9gEP4mIKeTchQ",
 "Sing": "https://rutube.ru/video/private/e4c9409a4d3bd7ff92c3605228f26216/?p=ne61gJuZi4kIO_HDYo3wMQ",
 "Situation": "https://rutube.ru/video/private/505757a49f086a4dec8daf316c4482e9/?p=Km4X_PCNCEBC7owj2hsRhA",
 "World Made New": "https://rutube.ru/video/private/0af680e3a0ebac6d4c881b19d95be728/?p=Q4kOoH-pzk-W2yMXR81Xaw"
}
function youtubeID(value){
 try{
  const u=new URL(value)
  if(!['https:','http:'].includes(u.protocol))return ''
  const host=u.hostname.replace(/^(www|m|music)\./,'')
  const [,kind,slug]=u.pathname.split('/')
  const id=host==='youtu.be'?kind:
    ['youtube.com','youtube-nocookie.com'].includes(host)?
      (kind==='watch'?u.searchParams.get('v'):['shorts','embed','live'].includes(kind)?slug:''):''
  return /^[\w-]{11}$/.test(id||'')?id:''
 }catch{return ''}
}
