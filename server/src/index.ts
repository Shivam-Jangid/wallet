import express, { Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import { signInSchemaEmail, signInSchemaUsername, signUpSchema } from "./zodSchema";
import { PrismaClient } from "@prisma/client";
import  jwt from "jsonwebtoken";
import { userMiddleware } from "./middleware";

function tolower({
  firstname, lastname  
}:{
    firstname:string,
    lastname:string
}){
    return {
        firstname:firstname.toLowerCase(),
        lastname:lastname.toLowerCase()
    }
}


const app = express();
app.use(express.json());
app.use(cors());
dotenv.config();

const JWT_SECRET = process.env.JWT_PASS || "jwtSecretForShivam";
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

interface newRequest extends Request {
    userId?:number
}

app.post("/api/v1/signup", async (req,res)=>{
    try{
        const parsedData = signUpSchema.parse(req.body);
        let {username, email, firstname, lastname, password} = parsedData;
        //hash the password 
        for(let i=0; i<username.length; i++){
            if(username[i] == " ")
                return res.status(411).json({
                    message:"username should not contain ' ' char"
                })
        }
        const names = tolower({firstname, lastname});
        firstname = names.firstname; lastname = names.lastname;
        const user1 = await prisma.user.findFirst({
            where:{
                email,
            }
        })
        if(user1){
            return res.status(411).json({
                msg:"User with this email already exists"
            })
        }
        const balance = 0;
        const user = await prisma.user.create({
            data:{
                email,
                username,
                password,
                firstname,
                lastname,
                balance:{
                    create:{
                        balance
                    }
                }
            }
        })
        res.status(200).json({
            msg:"user created successfully"
        })

    }
    catch(err){
        res.status(403).json({
            err
        })
    }
})

app.post("/api/v1/signin/email",async (req,res)=>{
    try{
        const parsedData = signInSchemaEmail.parse(req.body);
        const {email, password} = parsedData;
        const user = await prisma.user.findUniqueOrThrow({
            where:{
                email:email,
                password:password
            },
            select:{
                id:true
            }
        })
        if(!user){
            return res.status(403).json({
                msg:"user does not exists"
            })
        }
        const token = jwt.sign(user, JWT_SECRET);
        return res.status(200).json({
            msg:"user signed in successfully!",
            token
        })
    }
    catch(err){
        return res.status(411).json({
            err
        })
    }
})


app.post("/api/v1/signin/username",async (req,res)=>{
    try{
        const parsedData = signInSchemaUsername.parse(req.body);
        const {username, password} = parsedData;
        const user = await prisma.user.findFirstOrThrow({
            where: {
                AND: [
                {
                    username: {
                    equals: username,
                    mode: "insensitive"
                    }
                },
                {
                    password: {
                    equals: password
                    }
                }
                ]
            },
            select: {
                id: true
            }
            });
        if(!user){
            return res.status(403).json({
                msg:"user does not exists"
            })
        }
        const token = jwt.sign(user, JWT_SECRET);
        return res.status(200).json({
            msg:"user signed in successfully!",
            token
        })
    }
    catch(err){
        return res.status(411).json({
            err
        })
    }
})

app.get('/api/v1/bulk',userMiddleware,async (req,res)=>{
    const {target} = req.body;

    target.toLowerCase();

    const users = await prisma.user.findMany({
        where:{
            OR:[
                {
                    firstname:{
                        contains:target,
                        mode:"insensitive"
                    }
                },
                {
                    lastname:{
                        contains:target,
                        mode:"insensitive"
                    }
                }
            ]
        },
        select:{
            firstname:true,
            lastname:true,
            id:true
        }
    });
        
    if(!users){
        return res.status(411).json({
            msg:"No user found with the following string"
        })
    }
    return res.status(200).json({
        users
    })
})

app.get('/api/v1/user/balance', userMiddleware, async(req:newRequest,res)=>{
    const userId = req.userId;
    try{
        const balance = await prisma.account.findFirst({
            where:{
                userId:userId
            },
            select:{
                balance:true
            }
        });
        if(!balance){
            return res.status(411).json({
                msg:"balance is null"
            })
        }
        const accountBalance = balance.balance / 100;
        return res.status(200).json({
            balance:accountBalance
        })
    }
    catch(err){
        return res.status(403).json({
            msg:"req.userId not identified",
            err
        })
    }
})

app.post('/api/v1/bankAdd',userMiddleware,async (req:newRequest,res)=>{
    const userId = req.userId;
    const {amount} = req.body;
    let amountTobestored:number = Number(amount);
    amountTobestored = amountTobestored * 100;
    try{
        const response = await prisma.account.update({
            where:{
                userId:userId
            },
            data:{
                balance:amountTobestored
            }
        });
        const balanceReturned = response.balance / 100;
        return res.status(200).json({
            balanceReturned:balanceReturned
        })
    }
    catch(err){
        console.log(err)
        return res.status(400).json({err})
    }
})

app.post('/api/v1/transferFunds',userMiddleware,async (req:newRequest,res:Response) => {
    const userId = req.userId;
    const toIdstring = req.query.toId;
    const {amount} = req.body;
    const toId = Number(toIdstring);
    let amt:number = Number(amount);
    amt = amt*100;

    const userIdbalance = await prisma.account.findFirst({
        where:{
            userId:userId
        },
        select:{
            balance:true
        }
    });
    const toBalance = await prisma.account.findFirst({
        where:{
            userId:toId
        },
        select:{
            balance:true
        }
    });
    const toAmount = toBalance?.balance;
    if((userIdbalance && userIdbalance.balance < amt) || (!userIdbalance)){
       return res.status(402).json({
        msg:"Insuffiicient balance or balance is null"
       })
    }
    let netTobalance,netUserbalance;
    netUserbalance = userIdbalance.balance - amt;
    if(toAmount){
        netTobalance= toAmount+ amt;
    }
    else{
        netTobalance = amt;
    }
    try{
        const [toUser, User] = await prisma.$transaction([
            prisma.account.update({
                where:{
                    userId:toId
                },
                data:{
                    balance:netTobalance 
                },
                select:{
                    balance:true,
                    userId:true
                }
            }),
            prisma.account.update({
                where:{
                    userId:userId
                },
                data:{
                    balance:netUserbalance
                },
                select:{
                    balance:true,
                    userId:true
                }
            })
        ]);
        return res.status(200).json({
            toUser:{
                balance:(toUser.balance)/100,
                id:toUser.userId
            },
            User:{
                balance:(User.balance)/100,
                id:User.userId
            }
        })
    }
    catch(err){
        console.log(err)
        return res.status(503).json({
            msg:"DB related error",
            err
        })
    }


})

app.listen(PORT);