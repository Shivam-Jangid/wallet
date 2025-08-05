import { Mona_Sans } from "next/font/google";
import { ReactNode } from "react";

const bodyFont = Mona_Sans({
    weight:['200', '300', '400', '500'],
    subsets:['latin']
})

export default function layout({children}:{
    children:ReactNode
}){

    return <div className={`${bodyFont.className}`}>
        {children}
    </div>

}