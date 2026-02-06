const eventEmitter = require('events')
const userEvent =new eventEmitter()

userEvent.on('userlogin',(user)=>{
    console.log(`${user.username}: logged in at ${new Date().toISOString()}`);
    
})

module.exports ={userEvent}