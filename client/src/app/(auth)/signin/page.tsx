"use client";
import LabelledInputs from "@/app/components/LabelledInputs";
import axios from "axios";
import { Titillium_Web } from "next/font/google";
import { cookies } from "next/headers";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";

const headingFont = Titillium_Web({
    subsets:['latin'],
    weight:['600']
});

export default function Page(){
    const router = useRouter();
    const emailRef = useRef<HTMLInputElement>(null);
    const passRef = useRef<HTMLInputElement>(null);

    async function Signin(){
        const email = emailRef.current?.value;
        const password = passRef.current?.value;
        const allCookies = await cookies();

        const response =await axios.post("http://localhost:3000/api/v1/signin",{email, password});

        if(response.status == 200){
            console.log(response.data.token);
            allCookies.set({
                name:"token",
                value:response.data.token,
                httpOnly:true,
                path: '/'
            })
        }

    }
    return <div className="h-screen w-screen flex items-center justify-center">
        <div className="max-w-5xl lg:min-w-xl md:min-w-md py-6 px-3 min-w-5/6 md:px-4 lg:px-6 mx-auto bg-card z-20 rounded-xl shadow-xl ring ring-gray-50/40">
            <div className={`${headingFont.className} text-4xl font-bold mt-4 tracking-tight`}>Sign In</div>
            <div className="space-y-3 mt-10">
                <LabelledInputs text="Email" type="email" placeholder="Enter email" reference={emailRef}/>
                <LabelledInputs text="Password" type="password" placeholder="Enter password" reference={passRef}/>
            </div>
            <div className="w-full mt-6">
                <button onClick={Signin} className="w-full text-lg font-normal hover:bg-foreground/80 transition-all rounded-lg py-3 bg-foreground text-white dark:text-black cursor-pointer">Sign In</button>
            </div>
            <div className="flex justify-center items-center mt-3 gap-2">
                <span>New to Wallet?</span> 
                <Link href = "/signup" className="dark:text-[#a9ef6f] text-emerald-500  hover:underline transition-all">Register!</Link>
            </div>
        </div>
    </div>
}