import {createClient} from 'redis'

const client=  createClient({url:process.env.REDIS_URI})
client.on('error', (err) => {
  console.log('Redis Error:', err);
});


export const ConnnectRedish = async()=>{
try{
    
await client.connect()
console.log("the redish is connected...")
}catch(error){
console.log('error',error)
}
}