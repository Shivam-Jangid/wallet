"use client";
import LabelledInputs from "@/app/components/LabelledInputs";
import { Titillium_Web} from "next/font/google";
import Link from "next/link";
import { useRef } from "react";

const headingFont = Titillium_Web({
    subsets:['latin'],
    weight:['600']
});

export default function Page(){
    const inputRef = useRef<HTMLInputElement>(null);
    const passRef = useRef<HTMLInputElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    return <div className="h-screen w-screen flex items-center justify-center">
        <div className="max-w-5xl lg:min-w-xl md:min-w-md py-6 px-2 md:px-4 lg:px-6 mx-auto bg-card z-20 rounded-xl shadow-xl ring ring-gray-50/40">
            <div>
            <div className={`${headingFont.className} text-4xl font-bold mt-4 tracking-tight`}>Register your Account</div>
            <div className="space-y-3 mt-10">
                <LabelledInputs text="Email" type="email" placeholder="Enter email" reference={emailRef}/>
                <LabelledInputs text="Username" type="text" placeholder="Enter username" reference={inputRef}/>
                <LabelledInputs text="Password" type="password" placeholder="Enter password" reference={passRef}/>
            </div>
            <div className="w-full mt-6">
                <button className="w-full text-lg font-normal hover:bg-foreground/80 transition-all rounded-lg py-3 bg-foreground text-white dark:text-black cursor-pointer">Sign Up</button>
            </div>
            <div className="flex justify-center items-center mt-3 gap-2">
                <span>Already a user?</span> 
                <Link href = "/signin" className="dark:text-[#a9ef6f] text-emerald-500  hover:underline transition-all">Sign in</Link>
            </div>
            </div>
        </div>
    </div>
}