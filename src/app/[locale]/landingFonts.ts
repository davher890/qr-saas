import { Archivo, Martian_Mono } from "next/font/google"

/** Display face: Archivo with its width axis, used ultra-expanded for poster headlines. */
export const archivo = Archivo({
    subsets: ["latin"],
    axes: ["wdth"],
    variable: "--font-archivo",
    display: "swap",
})

/** Data face: labels, indices and scan "tickets". */
export const martianMono = Martian_Mono({
    subsets: ["latin"],
    axes: ["wdth"],
    variable: "--font-martian",
    display: "swap",
})
