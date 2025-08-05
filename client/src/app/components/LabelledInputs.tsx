"use client";
import { RefObject } from "react";

type inputTypes = "password" | "text" | "email";
interface LabelledInputsProps {
    text:string;
    type:inputTypes;
    placeholder:string;
    reference:RefObject<HTMLInputElement | null>;
}

export default function LabelledInputs(props:LabelledInputsProps) {
  return (
    <div className="space-y-2">
        <div>{props.text}</div>
        <input className="w-full ring ring-inpBorder/10 focus:outline-none transition-all focus:ring focus:ring-foreground/80  focus:shadow-[0_0_4px_1px_var(--color-inpShadow)] text-foreground selection:bg-select rounded-md py-3 px-3" type={props.type} ref = {props.reference} placeholder = {props.placeholder}/>
    </div>
  )
}
