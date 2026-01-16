import 'dotenv/config';
import express from 'express';
import userRoute from './routes/user.route.js';
import {auth } from './middlewares/authentication.middleware.js';
const PORT = process.env.PORT ?? 8000;
const app = express();

app.use(express.json());
app.use(auth);

app.get('/',()=>{
    console.log("URL SHORTNER");
})
app.use('/user',userRoute);

app.listen(PORT, ()=>{
    console.log(`Server is up and running on PORT ${PORT}`);
})