import {z} from "zod"

export const signUpSchema = z.object({
    username:z.string().min(4,"Username must be atleat 4 characters"),
    firstname:z.string().min(3),
    lastname:z.string().min(3),
    email:z.string().email("invalid email address"),
    password:z.string().min(3,"password must be atleast 3 characters")
})


export const signInSchemaEmail = z.object({
    email:z.string().email("invalid email"),
    password:z.string().min(3,"Min length of password must be 3")
})

export const signInSchemaUsername = z.object({
    username:z.string().min(3,"invalid username"),
    password:z.string().min(3,"Min length of password must be 3")
})


